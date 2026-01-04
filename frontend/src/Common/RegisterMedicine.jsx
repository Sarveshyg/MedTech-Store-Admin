import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

import {
    Pill,
    Package,
    Calendar,
    Layers,
    Boxes,
    ClipboardPlus,
    Hash,
} from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";

const RegisterMedicine = () => {
    const [type, setType] = useState("single");

    const [data, setData] = useState({
        medicine_name: "",
        brand_name: "",
        batch_number: "",
        expiry_date: "",
        type: "single",
        quantity: "",
        number_of_Strips: "",
        pills_per_Strip: "",
    });

    // keep type synced
    useEffect(() => {
        setData((prev) => ({ ...prev, type }));
    }, [type]);


    const isExpiryValid = (expiryDate) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiry = new Date(expiryDate);
        expiry.setHours(0, 0, 0, 0);

        const diffInDays = (expiry - today) / (1000 * 60 * 60 * 24);

        return diffInDays >= 30;
    };

    /* ✅ DO NOT convert numbers here */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!data.expiry_date) {
            toast.error("Please select expiry date");
            return;
        }

        if (!isExpiryValid(data.expiry_date)) {
            toast.error("Expiry date must be at least 30 days from today");
            return;
        }

        // 🔐 frontend validation
        if (type === "single" && !data.quantity) {
            toast.error("Please enter quantity");
            return;
        }

        if (type === "strip") {
            if (!data.number_of_Strips || !data.pills_per_Strip) {
                toast.error("Please enter strips and pills per strip");
                return;
            }
        }

        // ✅ Convert ONLY here
        const payload = {
            ...data,
            quantity: Number(data.quantity),
            number_of_Strips: Number(data.number_of_Strips),
            pills_per_Strip: Number(data.pills_per_Strip),
        };

        try {
            const res = await axios.post(
                `${process.env.REACT_APP_API_URL}/api/add/med`,
                payload
            );

            if (res.data.sts === 1) {
                toast.success(res.data.msg);

                // reset form
                setData({
                    medicine_name: "",
                    brand_name: "",
                    batch_number: "",
                    expiry_date: "",
                    type: "single",
                    quantity: "",
                    number_of_Strips: "",
                    pills_per_Strip: "",
                });
                setType("single");
            } else {
                toast.error(res.data.msg);
            }
        } catch (err) {
            toast.error(err.response?.data?.msg || "Server error");
        }
    };



    return (
        <>
            <Header />
            <ToastContainer />

            <div className="min-h-screen w-full pt-16 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">

                {/* HEADER */}
                <header className="flex items-center justify-between px-10 py-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <ClipboardPlus className="text-emerald-400" size={28} />
                        <h1 className="text-2xl font-semibold">Medicine Registration</h1>
                    </div>
                    <p className="text-gray-400 text-sm">
                        Secure • Verified • Batch-Tracked
                    </p>
                </header>

                {/* CONTENT */}
                <form
                    className="grid grid-cols-1 lg:grid-cols-2 gap-12 px-10 py-12"
                    onSubmit={handleSubmit}
                >
                    {/* LEFT FORM */}
                    <div className="space-y-6">

                        <Input
                            icon={<Pill size={18} />}
                            label="Medicine Name"
                            name="medicine_name"
                            value={data.medicine_name}
                            onChange={handleChange}
                            placeholder="Paracetamol"
                        />

                        <Input
                            icon={<Package size={18} />}
                            label="Brand Name"
                            name="brand_name"
                            value={data.brand_name}
                            onChange={handleChange}
                            placeholder="Cipla / Sun Pharma"
                        />

                        <Input
                            icon={<Layers size={18} />}
                            label="Batch Number"
                            name="batch_number"
                            value={data.batch_number}
                            onChange={handleChange}
                            placeholder="BATCH-2025-A1"
                        />

                        <Input
                            icon={<Calendar size={18} />}
                            label="Expiry Date"
                            type="date"
                            name="expiry_date"
                            value={data.expiry_date}
                            onChange={handleChange}
                        />

                        {/* TYPE */}
                        <div>
                            <label className="text-gray-400 text-sm mb-2 block">
                                Medicine Type
                            </label>
                            <div className="flex gap-6">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        name="type"
                                        checked={type === "single"}
                                        onChange={() => setType("single")}
                                    />
                                    Single Medicine
                                </label>

                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        name="type"
                                        checked={type === "strip"}
                                        onChange={() => setType("strip")}
                                    />
                                    Strip Medicine
                                </label>
                            </div>
                        </div>

                        {/* SINGLE */}
                        {type === "single" && (
                            <Input
                                icon={<Hash size={18} />}
                                label="Total Quantity"
                                type="number"
                                name="quantity"
                                value={data.quantity}
                                onChange={handleChange}
                            />
                        )}

                        {/* STRIP */}
                        {type === "strip" && (
                            <>
                                <Input
                                    icon={<Boxes size={18} />}
                                    label="Number of Strips"
                                    type="number"
                                    name="number_of_Strips"
                                    value={data.number_of_Strips}
                                    onChange={handleChange}
                                />

                                <Input
                                    icon={<Pill size={18} />}
                                    label="Pills per Strip"
                                    type="number"
                                    name="pills_per_Strip"
                                    value={data.pills_per_Strip}
                                    onChange={handleChange}
                                />
                            </>
                        )}

                        <button
                            type="submit"
                            className="w-full mt-6 bg-emerald-500 hover:bg-emerald-600 py-3 rounded-xl font-semibold text-lg"
                        >
                            Register Medicine
                        </button>
                    </div>

                    {/* RIGHT SIDE UI (RESTORED ✅) */}
                    <div className="hidden lg:flex flex-col justify-center space-y-6">
                        <h2 className="text-4xl font-bold">
                            Digitally Secure <br />
                            <span className="text-emerald-400">
                                Every Medicine Unit
                            </span>
                        </h2>

                        <div className="grid grid-cols-2 gap-4">
                            <InfoCard title="Batch Verified" />
                            <InfoCard title="QR Enabled" />
                            <InfoCard title="Pill-Level Control" />
                            <InfoCard title="Fraud Prevention" />
                        </div>
                    </div>
                </form>
            </div>
            <Footer />
        </>
    );
};

/* UI Helpers */
const Input = ({ icon, label, ...props }) => (
    <div>
        <label className="text-gray-400 text-sm">{label}</label>
        <div className="flex items-center bg-slate-800 rounded-xl px-4 py-3 mt-1">
            {icon}
            <input
                {...props}
                required
                className="ml-3 w-full bg-transparent outline-none text-white"
            />
        </div>
    </div>
);

const InfoCard = ({ title }) => (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center text-gray-300">
        {title}
    </div>
);

export default RegisterMedicine;
