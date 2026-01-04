import React from "react";
import { Mail, Lock, ShieldCheck } from "lucide-react";
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useState } from "react";
import { useEffect } from "react";
import { ToastContainer, toast } from 'react-toastify';
import { auth, googleProvider } from "../firebase";
import { signInWithPopup } from "firebase/auth";

const Login = () => {

    const navigate = useNavigate()

    const [user, setUser] = useState({
        email: '',
        password: ''
    })

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            navigate('/home');
        }
    }, [navigate]);

    const HandelInputChange = async (e) => {
        const { name, value } = e.target
        setUser({
            ...user,
            [name]: value
        })
    }

    const handleGoogleLogin = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            // Send user data to backend
            const res = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/google-login`, {
                email: user.email,
                name: user.displayName,
                googleId: user.uid
            });

            if (res.data.sts === 1) {
                toast.success(res.data.msg);
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('role', 'user');
                setTimeout(() => {
                    navigate('/home');
                }, 2000);
            } else {
                toast.error(res.data.msg);
            }

        } catch (error) {
            console.error("Google Login Error:", error);
            toast.error("Google Login Failed");
        }
    };

    const HandelSubmit = async (e) => {
        e.preventDefault()
        try {
            // 1. Try User Login
            let res = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/login`, user);

            // 2. If User not found, try Medical Shop Login
            if (res.data.sts === 0 && (res.data.msg.includes("does not exist") || res.data.msg.includes("not found"))) {
                try {
                    const shopRes = await axios.post(`${process.env.REACT_APP_API_URL}/api/add/loginshop`, user);
                    if (shopRes.data.sts === 1) {
                        res = shopRes; // Use shop response if successful
                        localStorage.setItem('role', 'medical_shop'); // Mark as shop
                    }
                    // If shop login also fails, we keep the original error or maybe show the shop error? 
                    // Let's rely on the final check below. If shopRes is success, we proceed.
                    // If shopRes fails, we might want to show that error?
                    // Actually, if both fail, the user is neither.
                } catch (shopErr) {
                    console.log("Shop login failed", shopErr);
                }
            } else {
                if (res.data.sts === 1) localStorage.setItem('role', 'user');
            }

            const msg = res.data.msg
            const sts = res.data.sts

            if (sts == 0) {
                toast.error(msg)
            } else {
                toast.success(msg)

                // Store Token
                if (res.data.token) {
                    localStorage.setItem('token', res.data.token);
                }

                setTimeout(() => {
                    navigate('/home')
                }, 2000)
            }
        } catch (err) {
            console.log(`Error : ${err}`)
            toast.error("Login failed unexpectedly");
        }
    }

    return (
        <>
            <ToastContainer />
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 to-slate-900 px-4">
                <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-xl p-8">

                    {/* Logo */}
                    <div className="flex flex-col items-center mb-8">
                        <ShieldCheck size={40} className="text-emerald-400 mb-2" />
                        <h2 className="text-2xl font-semibold text-gray-100">
                            MediSecure Login
                        </h2>
                        <p className="text-gray-400 text-sm mt-1">
                            Access verified medicine platform
                        </p>
                    </div>

                    {/* Form */}
                    <form className="space-y-5">
                        <div>
                            <label className="text-sm text-gray-400">Email</label>
                            <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-1">
                                <Mail size={18} className="text-gray-400" />
                                <input
                                    type="email"
                                    onChange={HandelInputChange}
                                    name="email"
                                    placeholder="you@example.com"
                                    className="w-full bg-transparent outline-none text-gray-100 px-3 py-2"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-400">Password</label>
                            <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-1">
                                <Lock size={18} className="text-gray-400" />
                                <input
                                    name="password"
                                    type="password"
                                    onChange={HandelInputChange}
                                    placeholder="••••••••"
                                    className="w-full bg-transparent outline-none text-gray-100 px-3 py-2"
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={HandelSubmit}
                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition"
                        >
                            Login
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                        <div className="flex-1 h-px bg-slate-700" />
                        <span className="text-sm text-gray-500">OR</span>
                        <div className="flex-1 h-px bg-slate-700" />
                    </div>

                    {/* Google Login */}
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        className="w-full flex items-center justify-center gap-3 border border-slate-700 hover:border-slate-500 py-2.5 rounded-lg text-gray-200 transition"
                    >
                        <img
                            src="https://www.svgrepo.com/show/475656/google-color.svg"
                            alt="Google"
                            className="w-5 h-5"
                        />
                        Continue with Google
                    </button>

                    {/* Footer */}
                    <p className="text-center text-sm text-gray-400 mt-6">
                        Don’t have an account?{" "}
                        <a href="/signup">
                            <span className="text-emerald-400 hover:underline cursor-pointer">
                                Sign up
                            </span>
                        </a>
                    </p>
                </div>
            </div>
        </>
    );
};

export default Login;
