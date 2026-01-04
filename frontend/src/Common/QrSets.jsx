import React, { useEffect, useState } from "react";
import axios from "axios";
import QRCode from "react-qr-code";
import jsPDF from "jspdf";
import QRCodeLib from "qrcode";
import { QrCode, X, Download, Sliders } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer"

const CM_TO_PX = 37.8;
const QR_MM = 15; // 1.5 cm

const QrSets = () => {
    const [sets, setSets] = useState([]);
    const [activeSet, setActiveSet] = useState(null);

    // Strip controls (common)
    const [rows, setRows] = useState(2);
    const [colW, setColW] = useState(1.2);
    const [colH, setColH] = useState(1.2);

    useEffect(() => {
        fetchMedicines();
    }, []);

    const fetchMedicines = async () => {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/add/all`);
        setSets(groupByCreatedAt(res.data));
    };

    const groupByCreatedAt = (data) => {
        const map = {};
        data.forEach((m) => {
            const key = new Date(m.createdAt).toISOString().slice(0, 16);
            if (!map[key]) map[key] = [];
            map[key].push(m);
        });

        return Object.entries(map).map(([time, items]) => ({
            time,
            items,
            batch_number: items[0].batch_number,
            type: items[0].type
        }));
    };

    /* ================= PDF DOWNLOAD ================= */
    const downloadPDF = async () => {
        const pdf = new jsPDF("p", "mm", "a4");
        const pageW = 210;
        const pageH = 297;
        const margin = 20;
        let y = 40;

        const header = () => {
            pdf.setFontSize(18);
            pdf.text("MEDTRUST PHARMA", pageW / 2, 20, { align: "center" });
            pdf.setFontSize(10);
            pdf.text(`Batch: ${activeSet.batch_number}`, pageW / 2, 28, {
                align: "center"
            });
            pdf.line(margin, 32, pageW - margin, 32);
            y = 40;
        };

        header();

        /* ===== TYPE: SINGLE ===== */
        if (activeSet.type === "single") {
            const gap = 5;
            let x = margin;

            for (const item of activeSet.items) {
                const qr = await QRCodeLib.toDataURL(item.textCode, {
                    width: 300,
                    margin: 2
                });

                pdf.addImage(qr, "PNG", x, y, QR_MM, QR_MM);
                x += QR_MM + gap;

                if (x + QR_MM > pageW - margin) {
                    x = margin;
                    y += QR_MM + gap;
                }

                if (y + QR_MM > pageH - margin) {
                    pdf.addPage();
                    header();
                    x = margin;
                }
            }
        }

        /* ===== TYPE: STRIP ===== */
        else {
            for (const item of activeSet.items) {
                const colWmm = colW * 10;
                const colHmm = colH * 10;

                const pillsCount = item.subTextCodes.length;
                const rowsNeeded = Math.ceil(pillsCount / rows);
                const stripHeight = rowsNeeded * colHmm;

                if (y + stripHeight + 20 > pageH - margin) {
                    pdf.addPage();
                    header();
                }

                const qr = await QRCodeLib.toDataURL(item.textCode, {
                    width: 300,
                    margin: 2
                });

                // QR LEFT
                pdf.addImage(qr, "PNG", margin, y, QR_MM, QR_MM);

                // STRIP RIGHT
                const startX = margin + QR_MM + 10;
                const startY = y + 2;

                item.subTextCodes.forEach((pill, i) => {
                    const r = Math.floor(i / rows);
                    const c = i % rows;

                    const x = startX + c * colWmm;
                    const yy = startY + r * colHmm;

                    pdf.rect(x, yy, colWmm - 1, colHmm - 1);
                    pdf.setFontSize(7);
                    pdf.text(pill.code, x + colWmm / 2, yy + colHmm / 2 + 2, {
                        align: "center"
                    });
                });

                y += stripHeight + 12;
            }
        }

        pdf.save(`Batch_${activeSet.batch_number}.pdf`);
    };

    return (
        <>
            <Header />
            <div className="min-h-screen pt-16 bg-slate-950 text-white px-10 py-10">

                <h1 className="text-3xl font-bold flex items-center gap-3 mb-10">
                    <QrCode className="text-emerald-400" />
                    Medicine QR Code Sets
                </h1>

                {/* SET LIST */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {sets.map((set, i) => (
                        <div key={i} className="bg-slate-900 p-6 rounded-xl">
                            <h2 className="font-semibold">Batch: {set.batch_number}</h2>
                            <p className="text-sm text-gray-400 mt-2">
                                {new Date(set.time).toLocaleString()}
                            </p>
                            <button
                                onClick={() => setActiveSet(set)}
                                className="mt-4 w-full bg-emerald-500 py-2 rounded-xl"
                            >
                                View QR Codes
                            </button>
                        </div>
                    ))}
                </div>

                {/* ================= POPUP ================= */}
                {activeSet && (
                    <div className="fixed inset-0 bg-black/80 z-50 flex justify-center items-center">
                        <div className="bg-slate-900 w-[95%] max-w-7xl rounded-3xl p-6 relative">

                            <button
                                onClick={() => setActiveSet(null)}
                                className="absolute top-5 right-5"
                            >
                                <X />
                            </button>

                            <h2 className="text-2xl font-bold mb-4">
                                Batch: {activeSet.batch_number}
                            </h2>

                            {/* STRIP CONTROLS */}
                            {activeSet.type === "strip" && (
                                <div className="bg-slate-100 text-black p-4 rounded-2xl mb-6 shadow">
                                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                                        <Sliders size={16} />
                                        Strip Layout Controls
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-sm font-medium">Rows</label>
                                            <input
                                                type="number"
                                                value={rows}
                                                onChange={e => setRows(+e.target.value)}
                                                className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-black"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium">
                                                Column Width (cm)
                                            </label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                value={colW}
                                                onChange={e => setColW(+e.target.value)}
                                                className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-black"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium">
                                                Column Height (cm)
                                            </label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                value={colH}
                                                onChange={e => setColH(+e.target.value)}
                                                className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-black"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* CONTENT */}
                            <div className="max-h-[65vh] overflow-y-auto space-y-6">

                                {/* SINGLE GRID */}
                                {activeSet.type === "single" && (
                                    <div className="grid grid-cols-6 gap-4">
                                        {activeSet.items.map((item, i) => (
                                            <div
                                                key={i}
                                                className="bg-slate-800 p-3 rounded-xl flex flex-col items-center"
                                            >
                                                <div className="bg-white p-2 rounded shadow">
                                                    <QRCode value={item.textCode} size={QR_MM * 3} />
                                                </div>
                                                <p className="mt-2 font-mono text-emerald-400 text-sm">
                                                    {item.textCode}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* STRIP LIST */}
                                {activeSet.type === "strip" &&
                                    activeSet.items.map((item, i) => (
                                        <div
                                            key={i}
                                            className="bg-slate-800 p-5 rounded-2xl flex gap-6 items-center shadow"
                                        >
                                            {/* QR */}
                                            <div className="bg-white p-2 rounded-xl shadow-sm">
                                                <QRCode value={item.textCode} size={QR_MM * 3} />
                                            </div>

                                            {/* STRIP BLUEPRINT */}
                                            <div
                                                className="bg-slate-200 p-3 rounded-xl grid gap-2"
                                                style={{
                                                    gridTemplateColumns: `repeat(${rows}, ${colW * CM_TO_PX}px)`
                                                }}
                                            >
                                                {item.subTextCodes.map((pill, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="bg-white border border-gray-400
                                       flex items-center justify-center
                                       font-mono font-semibold text-black"
                                                        style={{
                                                            width: colW * CM_TO_PX,
                                                            height: colH * CM_TO_PX,
                                                            fontSize: "12px"
                                                        }}
                                                    >
                                                        {pill.code}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                            </div>

                            {/* DOWNLOAD */}
                            <div className="flex justify-end mt-6">
                                <button
                                    onClick={downloadPDF}
                                    className="flex items-center gap-2 bg-emerald-500 px-5 py-2 rounded-xl"
                                >
                                    <Download size={16} />
                                    Download PDF
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </>
    );
};

export default QrSets;
