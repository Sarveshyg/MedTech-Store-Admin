import React from "react";
import Header from "../components/Header";
import MedicineScene from "./MedicineScene";
import { ShieldCheck, QrCode, MapPin } from "lucide-react";
import Footer from "../components/Footer";
import MedicalShopMap from "./MedicalShopMap";

const Home = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-gray-100">
            <Header />

            <section className="grid grid-cols-1 md:grid-cols-2 items-center px-10 py-24 gap-12">
                <div className="space-y-6">
                    <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                        Secure & <span className="text-emerald-400">Genuine Medicines</span><br />
                        — Verified End-to-End
                    </h1>
                    <p className="text-gray-400 text-lg max-w-md">
                        Our platform ensures medicine authenticity from manufacturing to purchase. Scan QR, track supply chain, and stay safe.
                    </p>
                    <div className="flex gap-5">
                        <button className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 rounded-lg font-medium shadow-lg transition">
                            Get Started
                        </button>
                        <button className="px-6 py-3 border border-gray-600 rounded-lg hover:border-emerald-400 transition">
                            Learn More
                        </button>
                    </div>
                </div>

                <div className="h-[450px] w-full">
                    <MedicineScene />
                </div>
            </section>

            <section className="px-10 py-20 bg-slate-900">
                <h2 className="text-3xl font-semibold text-center mb-12">Why MediSecure</h2>
                <div className="grid md:grid-cols-3 gap-10">
                    <div className="bg-slate-800 p-6 rounded-xl shadow-lg hover:scale-105 transition">
                        <ShieldCheck size={32} className="text-emerald-400 mb-4" />
                        <h3 className="text-xl font-semibold mb-2">Verified Authenticity</h3>
                        <p className="text-gray-400">
                            Each medicine passes strict quality checks and gets a unique QR-based identity.
                        </p>
                    </div>
                    <div className="bg-slate-800 p-6 rounded-xl shadow-lg hover:scale-105 transition">
                        <QrCode size={32} className="text-emerald-400 mb-4" />
                        <h3 className="text-xl font-semibold mb-2">Supply-Chain Transparency</h3>
                        <p className="text-gray-400">
                            From manufacturer → shop → patient — every step recorded with timestamp & shop identity.
                        </p>
                    </div>
                    <div className="bg-slate-800 p-6 rounded-xl shadow-lg hover:scale-105 transition">
                        <MapPin size={32} class="text-emerald-400 mb-4" />
                        <h3 className="text-xl font-semibold mb-2">Live Availability Map</h3>
                        <p className="text-gray-400">
                            Customers can locate nearby shops that have genuine medicines in stock.
                        </p>
                    </div>
                </div>
            </section>
            <MedicalShopMap/>
            <Footer/>
        </div>
    );
};

export default Home;
