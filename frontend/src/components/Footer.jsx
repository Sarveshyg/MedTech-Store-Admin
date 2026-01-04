import React from "react";
import {
    ShieldCheck,
    Mail,
    MapPin,
    Github,
    Linkedin
} from "lucide-react";

const Footer = () => {
    return (
        <footer className="bg-slate-950 text-gray-400 border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">

                {/* Brand */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-emerald-400">
                        <ShieldCheck size={28} />
                        <span className="text-xl font-semibold text-gray-100">
                            MediSecure
                        </span>
                    </div>
                    <p className="text-sm leading-relaxed">
                        Ensuring medicine authenticity through secure QR-based tracking,
                        verified supply chains, and transparent healthcare systems.
                    </p>
                </div>

                {/* Product */}
                <div>
                    <h4 className="text-gray-100 font-semibold mb-4">Product</h4>
                    <ul className="space-y-2 text-sm">
                        <li className="hover:text-emerald-400 transition cursor-pointer">
                            Medicine Verification
                        </li>
                        <li className="hover:text-emerald-400 transition cursor-pointer">
                            QR Tracking System
                        </li>
                        <li className="hover:text-emerald-400 transition cursor-pointer">
                            Medical Shop Portal
                        </li>
                        <li className="hover:text-emerald-400 transition cursor-pointer">
                            Customer Mobile App
                        </li>
                    </ul>
                </div>

                {/* Use Cases */}
                <div>
                    <h4 className="text-gray-100 font-semibold mb-4">Use Cases</h4>
                    <ul className="space-y-2 text-sm">
                        <li>Pharmacies & Medical Stores</li>
                        <li>Hospitals & Clinics</li>
                        <li>Healthcare Authorities</li>
                        <li>Patients & Consumers</li>
                    </ul>
                </div>

                {/* Contact */}
                <div>
                    <h4 className="text-gray-100 font-semibold mb-4">Contact</h4>
                    <ul className="space-y-3 text-sm">
                        <li className="flex items-center gap-2">
                            <Mail size={16} />
                            support@medisecure.com
                        </li>
                        <li className="flex items-center gap-2">
                            <MapPin size={16} />
                            India
                        </li>
                    </ul>

                    {/* Socials */}
                    <div className="flex gap-4 mt-4">
                        <Github className="hover:text-emerald-400 cursor-pointer transition" />
                        <Linkedin className="hover:text-emerald-400 cursor-pointer transition" />
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-slate-800 py-4 text-center text-sm text-gray-500">
                © {new Date().getFullYear()} MediSecure. All rights reserved.
            </div>
        </footer>
    );
};

export default Footer;
