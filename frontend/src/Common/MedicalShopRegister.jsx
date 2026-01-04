import React, { useEffect, useRef, useState } from "react";
import { registerMedicalShop } from "./addapi";
import { toast, ToastContainer } from 'react-toastify';
import Header from '../components/Header';
import Footer from '../components/Footer';

import {
    Store,
    User,
    Phone,
    MapPin,
    Clock,
    Calendar,
    Navigation,
    Link,
    Mail,
} from "lucide-react";

const DAYS = [
    "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday", "Sunday"
];

export default function MedicalShopRegister() {
    const mapRef = useRef(null);
    const map = useRef(null);
    const marker = useRef(null);

    const [form, setForm] = useState({
        shopName: "",
        ownerName: "",
        email: "",
        mobile: "",
        address: "",
        openingTime: "",
        closingTime: "",
        openDays: [],
        latitude: "",
        longitude: "",
    });

    const [googleUrl, setGoogleUrl] = useState("");
    const [infoMsg, setInfoMsg] = useState("");

    /* ---------- MAP INIT ---------- */
    useEffect(() => {
        if (!window.google) return;

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                initMap(pos.coords.latitude, pos.coords.longitude);
                setInfoMsg("Using current location");
            },
            () => {
                initMap(18.5204, 73.8567);
                setInfoMsg("Location access denied. Using default location.");
            }
        );
    }, []);

    const initMap = (lat, lng) => {
        map.current = new window.google.maps.Map(mapRef.current, {
            center: { lat, lng },
            zoom: 16,
            streetViewControl: false,
            mapTypeControl: false,
        });

        marker.current = new window.google.maps.Marker({
            map: map.current,
            position: { lat, lng },
            draggable: true,
        });

        updateLatLng(lat, lng, false);

        map.current.addListener("click", (e) =>
            updateLatLng(e.latLng.lat(), e.latLng.lng(), true)
        );

        marker.current.addListener("dragend", (e) =>
            updateLatLng(e.latLng.lat(), e.latLng.lng(), true)
        );
    };

    /* ---------- CORE SYNC FUNCTION ---------- */
    const updateLatLng = (lat, lng, panMap = true) => {
        const latitude = Number(lat).toFixed(6);
        const longitude = Number(lng).toFixed(6);

        setForm((prev) => ({
            ...prev,
            latitude,
            longitude,
        }));

        if (marker.current && map.current && panMap) {
            const pos = { lat: +latitude, lng: +longitude };
            marker.current.setPosition(pos);
            map.current.panTo(pos);
        }
    };

    /* ---------- MANUAL INPUT ---------- */
    const handleLatLngInputChange = (e) => {
        const { name, value } = e.target;

        const updated = { ...form, [name]: value };
        setForm(updated);

        const lat = parseFloat(updated.latitude);
        const lng = parseFloat(updated.longitude);

        if (!isNaN(lat) && !isNaN(lng) && map.current && marker.current) {
            marker.current.setPosition({ lat, lng });
            map.current.panTo({ lat, lng });
        }
    };

    /* ---------- GOOGLE SHORT URL ---------- */
    const fetchFromGoogleMaps = async () => {
        setInfoMsg("");

        try {
            const res = await fetch(`${process.env.REACT_APP_API_URL}/resolve-google-map`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: googleUrl }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error();

            updateLatLng(data.latitude, data.longitude, true);
            setInfoMsg("Location fetched from Google Maps");
        } catch {
            setInfoMsg(
                "Unable to fetch location from Google Maps. You can enter latitude and longitude manually."
            );
        }
    };



    /* ---------- FORM ---------- */
    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const toggleDay = (day) => {
        setForm((prev) => ({
            ...prev,
            openDays: prev.openDays.includes(day)
                ? prev.openDays.filter((d) => d !== day)
                : [...prev.openDays, day],
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic frontend validation
        if (
            !form.shopName ||
            !form.ownerName ||
            !form.email ||
            !form.mobile ||
            !form.address ||
            !form.openingTime ||
            !form.closingTime ||
            form.openDays.length === 0 ||
            !form.latitude ||
            !form.longitude
        ) {
            toast.error("Please fill all required fields");
            return;
        }

        try {
            const response = await registerMedicalShop({
                shopName: form.shopName,
                ownerName: form.ownerName,
                email: form.email,
                mobile: form.mobile,
                address: form.address,
                openingTime: form.openingTime,
                closingTime: form.closingTime,
                openDays: form.openDays,
                latitude: Number(form.latitude),
                longitude: Number(form.longitude),
            });

            if (response.sts === 1) {
                toast.success(
                    `Medical shop registered successfully (ID: ${response.shopId})`
                );

                // Save token if provided (auto-login)
                if (response.token) {
                    localStorage.setItem('token', response.token);
                    localStorage.setItem('role', 'medical_shop');
                }

                // OPTIONAL: reset form
                setForm({
                    shopName: "",
                    ownerName: "",
                    email: "",
                    mobile: "",
                    address: "",
                    openingTime: "",
                    closingTime: "",
                    openDays: [],
                    latitude: "",
                    longitude: "",
                });
            } else {
                toast.error(response.msg || "Registration failed");
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to register medical shop");
        }
    };


    return (
        <>
            <ToastContainer />
            <Header />
            <div className="min-h-screen pt-16 bg-[#0B1220] p-8">
                <div className="max-w-5xl mx-auto bg-[#141E33] p-8 rounded-2xl shadow-xl">
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Medical Shop Registration
                    </h1>

                    {infoMsg && (
                        <div className="mb-4 text-sm text-[#1EC98A]">ℹ️ {infoMsg}</div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input icon={Store} name="shopName" placeholder="Medical Shop Name" onChange={handleChange} />
                        <Input icon={User} name="ownerName" placeholder="Owner Name" onChange={handleChange} />
                        <Input icon={Mail} name="email" placeholder="Email Address" onChange={handleChange} />
                        <Input icon={Phone} name="mobile" placeholder="Mobile Number" onChange={handleChange} />
                        <Input icon={MapPin} name="address" placeholder="Full Address" onChange={handleChange} />

                        <div className="grid grid-cols-2 gap-4">
                            <Input icon={Clock} type="time" name="openingTime" onChange={handleChange} />
                            <Input icon={Clock} type="time" name="closingTime" onChange={handleChange} />
                        </div>

                        <div>
                            <label className="text-gray-300 text-sm mb-2 flex items-center gap-2">
                                <Calendar size={16} /> Days Open
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {DAYS.map((d) => (
                                    <button
                                        key={d}
                                        type="button"
                                        onClick={() => toggleDay(d)}
                                        className={`px-3 py-1 rounded-full text-sm border ${form.openDays.includes(d)
                                            ? "bg-[#1EC98A] text-black"
                                            : "border-gray-600 text-gray-300"
                                            }`}
                                    >
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Editable coordinates */}
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                icon={Navigation}
                                name="latitude"
                                value={form.latitude}
                                onChange={handleLatLngInputChange}
                                placeholder="Latitude"
                            />
                            <Input
                                icon={Navigation}
                                name="longitude"
                                value={form.longitude}
                                onChange={handleLatLngInputChange}
                                placeholder="Longitude"
                            />
                        </div>

                        {/* Google URL */}
                        <div className="flex gap-3">
                            <Input
                                icon={Link}
                                value={googleUrl}
                                onChange={(e) => setGoogleUrl(e.target.value)}
                                placeholder="Paste Google Maps URL"
                            />
                            <button
                                type="button"
                                onClick={fetchFromGoogleMaps}
                                className="bg-[#1EC98A] px-5 rounded-xl font-semibold text-black"
                            >
                                Fetch
                            </button>
                        </div>

                        <div
                            ref={mapRef}
                            className="h-[400px] rounded-xl border border-gray-600"
                        />

                        <button
                            type="submit"
                            className="w-full bg-[#1EC98A] py-3 rounded-xl font-semibold text-black"
                        >
                            Register Medical Shop
                        </button>
                    </form>
                </div>
            </div>
            <Footer />
        </>
    );
}

/* ---------- INPUT ---------- */
function Input({ icon: Icon, ...props }) {
    return (
        <div className="relative">
            <Icon className="absolute left-3 top-3 text-[#1EC98A]" size={18} />
            <input
                {...props}
                className="w-full pl-10 pr-4 py-3 bg-[#0E1628] border border-[#2A3555] rounded-xl text-white outline-none focus:border-[#1EC98A]"
            />
        </div>
    );
}
