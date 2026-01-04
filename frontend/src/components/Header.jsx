import React from "react";
import {
    ShieldCheck,
    LayoutDashboard,
    Package,
    Store,
    QrCode
} from "lucide-react";

const Header = () => {
    return (
        <header className="w-full h-16 bg-gradient-to-r from-slate-900 to-slate-950 fixed shadow-lg flex items-center justify-between px-8">

            {/* Logo Section */}
            <div className="flex items-center gap-3">
                <ShieldCheck className="text-emerald-400" size={30} />
                <a href="/home">
                    <h1 className="text-xl font-semibold tracking-wide text-gray-100">
                        MediSecure Admin
                    </h1>
                </a>
            </div>

            {/* Navigation Section */}
            <nav className="flex items-center gap-8 text-gray-300">

                {/* <div className="flex items-center gap-2 cursor-pointer hover:text-emerald-400 transition">
                    <LayoutDashboard size={18} />
                    <span className="text-sm font-medium">Dashboard</span>
                </div> */}

                <div className="flex items-center gap-2 cursor-pointer hover:text-emerald-400 transition">
                    <Package size={18} />
                    <a href="/addmed">
                        <span className="text-sm font-medium">Medicines</span>
                    </a>
                </div>

                <div className="flex items-center gap-2 cursor-pointer hover:text-emerald-400 transition">
                    <Store size={18} />
                    <a href="/addshop">
                        <span className="text-sm font-medium">Medical Shops</span>
                    </a>
                </div>

                <div className="flex items-center gap-2 cursor-pointer hover:text-emerald-400 transition">
                    <QrCode size={18} />
                    <a href="/qrpage">
                        <span className="text-sm font-medium">QR Codes</span>
                    </a>
                </div>

                {/* Verify Users Link (Admin) */}
                <div className="flex items-center gap-2 cursor-pointer hover:text-emerald-400 transition">
                    <ShieldCheck size={18} />
                    <a href="/verify-users">
                        <span className="text-sm font-medium">Verify Users</span>
                    </a>
                </div>

                {/* Logout Button */}
                <button
                    onClick={async () => {
                        try {
                            const token = localStorage.getItem('token');
                            if (token) {
                                await fetch(`${process.env.REACT_APP_API_URL}/api/auth/logout`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ token })
                                });
                            }
                        } catch (e) {
                            console.error("Logout failed", e);
                        } finally {
                            localStorage.removeItem('token');
                            localStorage.removeItem('role');
                            window.location.href = '/';
                        }
                    }}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition"
                >
                    Logout
                </button>

            </nav>
        </header>
    );
};

export default Header;
