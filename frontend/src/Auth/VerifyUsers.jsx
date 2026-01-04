import React, { useEffect, useState } from "react";
import axios from "axios";
import { Check, Loader, UserX } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";

const VerifyUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUnverifiedUsers();
    }, []);

    const fetchUnverifiedUsers = async () => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/auth/unverified-users`);
            setUsers(res.data);
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (userId) => {
        try {
            const res = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/verify-user`, { userId });
            if (res.data.sts === 1) {
                // Remove verified user from list
                setUsers(users.filter(u => u._id !== userId));
            } else {
                alert("Failed to verify user");
            }
        } catch (error) {
            console.error("Error verifying user:", error);
            alert("Error verifying user");
        }
    };

    return (
        <>
            <Header />
            <div className="min-h-screen pt-20 bg-[#0B1220] px-6">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
                        <UserX className="text-red-400" />
                        Unverified Users
                    </h1>

                    {loading ? (
                        <div className="flex justify-center text-white">
                            <Loader className="animate-spin" />
                        </div>
                    ) : users.length === 0 ? (
                        <div className="text-gray-400 text-center text-lg bg-[#141E33] p-10 rounded-2xl">
                            All users are verified.
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {users.map((user) => (
                                <div key={user._id} className="bg-[#141E33] p-6 rounded-xl flex justify-between items-center shadow-lg border border-[#2A3555]">
                                    <div>
                                        <h3 className="text-xl font-semibold text-white">{user.name}</h3>
                                        <p className="text-gray-400">{user.email}</p>
                                        <p className="text-xs text-gray-500 mt-1">ID: {user._id}</p>
                                    </div>
                                    <button
                                        onClick={() => handleVerify(user._id)}
                                        className="bg-[#1EC98A] hover:bg-[#159666] text-black font-semibold px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                                    >
                                        <Check size={18} />
                                        Verify
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </>
    );
};

export default VerifyUsers;
