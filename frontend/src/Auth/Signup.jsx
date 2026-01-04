import React, { useEffect } from "react";
import { Mail, Lock, User, ShieldCheck } from "lucide-react";
import axios from 'axios'
import { useState } from "react";
import { useNavigate } from 'react-router-dom'
import { ToastContainer, toast } from 'react-toastify';


import { auth, googleProvider } from "../firebase";
import { signInWithPopup } from "firebase/auth";

const Signup = () => {

    const navigate = useNavigate()

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            navigate('/home');
        }
    }, [navigate]);

    const [user, setUser] = useState({
        name: "",
        email: "",
        password: ""
    })

    const HandelInputChange = async (e) => {
        const { name, value } = e.target
        setUser({
            ...user,
            [name]: value
        })
    }

    const handleGoogleSignup = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            // Send user data to backend - using the same google-login endpoint as it handles creation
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
                // If account created but not verified (sts=0), treat as success for Signup page
                if (res.data.msg.includes("Account created")) {
                    toast.success(res.data.msg);
                    setTimeout(() => {
                        navigate('/');
                    }, 2000);
                } else {
                    toast.error(res.data.msg);
                }
            }

        } catch (error) {
            console.error("Google Signup Error:", error);
            toast.error("Google Signup Failed");
        }
    };

    const HandelSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/adduser`, user)
            const msg = res.data.msg
            const sts = res.data.sts

            if (sts == 1) {
                toast.success(msg)
                setTimeout(() => {
                    navigate('/')
                }, 2000)

            } else {
                toast.error(msg)
            }
        } catch (error) {
            console.log(`error : ${error}`)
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
                            Create Account
                        </h2>
                        <p className="text-gray-400 text-sm mt-1">
                            Join the genuine medicine network
                        </p>
                    </div>

                    {/* Form */}
                    <form className="space-y-5">
                        <div>
                            <label className="text-sm text-gray-400">Full Name</label>
                            <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-1">
                                <User size={18} className="text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Your name"
                                    name="name"
                                    onChange={HandelInputChange}
                                    className="w-full bg-transparent outline-none text-gray-100 px-3 py-2"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-400">Email</label>
                            <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-1">
                                <Mail size={18} className="text-gray-400" />
                                <input
                                    type="email"
                                    name="email"
                                    onChange={HandelInputChange}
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
                                    type="password"
                                    placeholder="••••••••"
                                    name="password"
                                    onChange={HandelInputChange}
                                    className="w-full bg-transparent outline-none text-gray-100 px-3 py-2"
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={HandelSubmit}
                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition"
                        >
                            Sign Up
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                        <div className="flex-1 h-px bg-slate-700" />
                        <span className="text-sm text-gray-500">OR</span>
                        <div className="flex-1 h-px bg-slate-700" />
                    </div>

                    {/* Google Signup */}
                    <button
                        type="button"
                        onClick={handleGoogleSignup}
                        className="w-full flex items-center justify-center gap-3 border border-slate-700 hover:border-slate-500 py-2.5 rounded-lg text-gray-200 transition"
                    >
                        <img
                            src="https://www.svgrepo.com/show/475656/google-color.svg"
                            alt="Google"
                            className="w-5 h-5"
                        />
                        Sign up with Google
                    </button>

                    {/* Footer */}
                    <p className="text-center text-sm text-gray-400 mt-6">
                        Already have an account?{" "}
                        <a href="/">
                            <span className="text-emerald-400 hover:underline cursor-pointer">
                                Login
                            </span>
                        </a>
                    </p>
                </div>
            </div>
        </>
    );
};

export default Signup;
