import React, { useEffect, useRef, useState } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap,
} from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";

/* ================= LEAFLET FIX ================= */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* ================= ICONS ================= */
const normalShopIcon = new L.Icon({
    iconUrl: "/imgs/location.png",
    iconSize: [46, 46],
    iconAnchor: [23, 46],
    popupAnchor: [0, -46],
});

const nearestOpenIcon = new L.DivIcon({
    html: `<div class="pulse-marker open"></div>`,
    className: "",
    iconSize: [60, 60],
    iconAnchor: [30, 30],
});

const nearestClosedIcon = new L.DivIcon({
    html: `<div class="pulse-marker closed"></div>`,
    className: "",
    iconSize: [60, 60],
    iconAnchor: [30, 30],
});

const userIcon = new L.Icon({
    iconUrl:
        "/imgs/mylocation.png",
    iconSize: [32, 46],
    iconAnchor: [16, 46],
});

/* ================= UTILS ================= */
const toRad = (v) => (v * Math.PI) / 180;

const distanceMeters = (a, b) => {
    const R = 6371000;
    const dLat = toRad(b[0] - a[0]);
    const dLon = toRad(b[1] - a[1]);
    const x =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(a[0])) *
        Math.cos(toRad(b[0])) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

const isShopOpenNow = (open, close) => {
    if (!open || !close) return false;

    const now = new Date();
    const [oh, om] = open.split(":").map(Number);
    const [ch, cm] = close.split(":").map(Number);

    const o = new Date();
    const c = new Date();
    o.setHours(oh, om, 0);
    c.setHours(ch, cm, 0);

    if (c < o) return now >= o || now <= c;
    return now >= o && now <= c;
};

/* ================= RECENTER ================= */
function RecenterButton({ position }) {
    const map = useMap();

    useEffect(() => {
        const control = L.control({ position: "bottomright" });

        control.onAdd = () => {
            const btn = L.DomUtil.create("button");
            btn.innerHTML = "🧭";
            btn.style.cssText = `
                width:44px;height:44px;
                border-radius:50%;
                background:#020617;
                color:white;
                font-size:20px;
                border:none;
                cursor:pointer;
            `;
            btn.onclick = () => map.flyTo(position, 16);
            return btn;
        };

        control.addTo(map);
        return () => control.remove();
    }, [map, position]);

    return null;
}

/* ================= MAIN ================= */
const MedicalShopMap = () => {
    const [shops, setShops] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [nearestShop, setNearestShop] = useState(null);
    const [speed, setSpeed] = useState(0);

    const lastLocRef = useRef(null);
    const lastTimeRef = useRef(Date.now());
    const closeTimeout = useRef(null);
    const markerRefs = useRef({});

    /* ---------- FETCH SHOPS ---------- */
    useEffect(() => {
        axios
            .get(`${process.env.REACT_APP_API_URL}/api/add/allshops`)
            .then((res) => {
                const valid = (res.data.data || []).filter(
                    (s) =>
                        s.location &&
                        typeof s.location.latitude === "number" &&
                        typeof s.location.longitude === "number"
                );
                setShops(valid);
            })
            .catch(console.error);
    }, []);

    /* ---------- USER LOCATION (AUTO SWITCH) ---------- */
    useEffect(() => {
        if (!navigator.geolocation) return;

        const id = navigator.geolocation.watchPosition(
            (pos) => {
                const loc = [
                    pos.coords.latitude,
                    pos.coords.longitude,
                ];
                const now = Date.now();

                // 1. Prefer GPS Speed if available (m/s)
                if (pos.coords.speed !== null && pos.coords.speed >= 0) {
                    setSpeed(pos.coords.speed);
                }
                // 2. Fallback: Calculate manually
                else if (lastLocRef.current) {
                    const dist = distanceMeters(lastLocRef.current, loc);
                    const timeDiff = (now - lastTimeRef.current) / 1000; // seconds

                    if (timeDiff > 0) {
                        const calculatedSpeed = dist / timeDiff; // m/s
                        // Simple noise filter: ignore minimal movement or crazy jumps
                        if (dist > 2 && calculatedSpeed < 100) {
                            setSpeed(calculatedSpeed);
                        } else if (dist <= 2) {
                            setSpeed(0);
                        }
                    }
                }

                if (
                    !lastLocRef.current ||
                    distanceMeters(lastLocRef.current, loc) >
                    10
                ) {
                    lastLocRef.current = loc;
                    lastTimeRef.current = now;
                    setUserLocation(loc);
                }
            },
            console.error,
            { enableHighAccuracy: true }
        );

        return () => navigator.geolocation.clearWatch(id);
    }, []);

    /* ---------- SORT + AUTO NEAREST ---------- */
    const sorted = userLocation
        ? shops
            .map((s) => ({
                ...s,
                distance: distanceMeters(userLocation, [
                    s.location.latitude,
                    s.location.longitude,
                ]),
            }))
            .sort((a, b) => a.distance - b.distance)
        : [];

    useEffect(() => {
        if (sorted.length > 0) setNearestShop(sorted[0]);
    }, [sorted]);

    if (!userLocation) {
        return (
            <div className="h-[520px] flex items-center justify-center bg-slate-950 text-white">
                Fetching live location…
            </div>
        );
    }

    return (
        <section className="px-6 py-16 bg-slate-950 text-white">
            <h2 className="text-3xl font-bold text-center mb-6">
                Nearby Medical Shops
            </h2>

            <div
                className="relative rounded-3xl overflow-hidden border border-slate-800"
                style={{ height: "520px" }}
            >
                <MapContainer
                    center={userLocation}
                    zoom={15}
                    style={{ height: "100%", width: "100%" }}
                >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                    <RecenterButton position={userLocation} />

                    <Marker position={userLocation} icon={userIcon}>
                        <Popup autoClose={false}>You</Popup>
                    </Marker>

                    {sorted.map((shop) => {
                        const openNow = isShopOpenNow(
                            shop.openingTime,
                            shop.closingTime
                        );
                        const isNearest =
                            shop._id === nearestShop?._id;

                        const icon = isNearest
                            ? openNow
                                ? nearestOpenIcon
                                : nearestClosedIcon
                            : normalShopIcon;

                        return (
                            <Marker
                                key={shop._id}
                                ref={(el) => (markerRefs.current[shop._id] = el)}
                                position={[
                                    shop.location.latitude,
                                    shop.location.longitude,
                                ]}
                                icon={icon}
                                eventHandlers={
                                    isNearest
                                        ? {}
                                        : {
                                            mouseover: (e) => {
                                                clearTimeout(
                                                    closeTimeout.current
                                                );
                                                e.target.openPopup();
                                            },
                                            mouseout: (e) => {
                                                closeTimeout.current =
                                                    setTimeout(
                                                        () =>
                                                            e.target.closePopup(),
                                                        1500
                                                    );
                                            },
                                        }
                                }
                            >
                                <Popup
                                    interactive={true}
                                    eventHandlers={
                                        isNearest
                                            ? {}
                                            : {
                                                mouseenter: () =>
                                                    clearTimeout(
                                                        closeTimeout.current
                                                    ),
                                                mouseleave: (e) =>
                                                    closeTimeout.current =
                                                    setTimeout(
                                                        () =>
                                                            e.target._source.closePopup(),
                                                        300
                                                    ),
                                            }
                                    }
                                >
                                    <div
                                        onMouseEnter={() => clearTimeout(closeTimeout.current)}
                                        onMouseLeave={() => {
                                            closeTimeout.current = setTimeout(() => {
                                                if (markerRefs.current[shop._id]) {
                                                    markerRefs.current[shop._id].closePopup();
                                                }
                                            }, 300);
                                        }}
                                    >
                                        <strong>
                                            {shop.shopName}
                                            {isNearest &&
                                                " (Nearest)"}
                                        </strong>
                                        <br />
                                        <span
                                            style={{
                                                color: openNow
                                                    ? "#22c55e"
                                                    : "#ef4444",
                                                fontWeight: "bold",
                                            }}
                                        >
                                            {openNow
                                                ? "OPEN NOW"
                                                : "CLOSED"}
                                        </span>
                                        <br />
                                        {/* Mobile Number */}
                                        <a
                                            href={`tel:${shop.mobile}`}
                                            style={{
                                                display: 'block',
                                                margin: '4px 0',
                                                color: '#3b82f6',
                                                textDecoration: 'none',
                                                fontWeight: '500'
                                            }}
                                        >
                                            📞 {shop.mobile}
                                        </a>

                                        {/* Distance */}
                                        {(shop.distance / 1000).toFixed(2)} km away
                                        <br />

                                        <a
                                            href={`https://www.google.com/maps/dir/?api=1&origin=${userLocation[0]},${userLocation[1]}&destination=${shop.location.latitude},${shop.location.longitude}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{
                                                color: "#22c55e",
                                                marginTop: '8px',
                                                display: 'inline-block'
                                            }}
                                        >
                                            🚗 Get Directions
                                        </a>
                                    </div>
                                </Popup>
                            </Marker>
                        );
                    })}
                </MapContainer>

                {/* Speedometer Overlay - Compact UI */}
                <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-700/50 shadow-2xl z-[1000] flex items-center gap-3">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase leading-none mb-1">Speed</span>
                        <div className="flex items-baseline gap-1 leading-none">
                            <span className="text-xl font-mono font-bold text-emerald-400">
                                {speed ? (speed * 3.6).toFixed(1) : "0.0"}
                            </span>
                            <span className="text-[10px] text-gray-500 font-semibold">km/h</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= PULSE STYLE ================= */}
            <style>{`
                .pulse-marker {
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    position: relative;
                }
                .pulse-marker::after {
                    content: "";
                    position: absolute;
                    inset: -12px;
                    border-radius: 50%;
                    animation: pulse 1.6s infinite;
                }
                .pulse-marker.open {
                    background: #22c55e;
                }
                .pulse-marker.open::after {
                    background: rgba(34,197,94,0.4);
                }
                .pulse-marker.closed {
                    background: #ef4444;
                }
                .pulse-marker.closed::after {
                    background: rgba(239,68,68,0.4);
                }
                @keyframes pulse {
                    0% { transform: scale(0.6); opacity:1; }
                    100% { transform: scale(1.8); opacity:0; }
                }
            `}</style>
        </section>
    );
};

export default MedicalShopMap;
