import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Layers } from 'react-feather';
import config from '../config';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${config.API_URL}/api/auth/login`, { email, password });
            localStorage.setItem('token', res.data.token);
            toast.success('Logged in successfully!');
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.msg || 'An error occurred');
        }
    };

    return (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center text-gray-900 relative overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute inset-0 opacity-40">
                <div className="absolute top-20 left-10 w-72 h-72 bg-[#D2FF00] rounded-full filter blur-[120px]"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-300 rounded-full filter blur-[120px]"></div>
            </div>

            <div className="relative z-10 bg-white rounded-3xl shadow-2xl flex w-full max-w-5xl overflow-hidden border border-gray-200">
                {/* Left Side - Features */}
                <div className="w-1/2 p-12 flex flex-col justify-between bg-gradient-to-br from-white to-gray-50">
                    {/* Logo */}
                    <div className="flex items-center gap-2 mb-8">
                        <div className="bg-[#D2FF00] p-2 rounded-xl">
                            <Layers size={24} className="text-black" />
                        </div>
                        <span className="text-xl font-bold text-gray-900">AI Presentation</span>
                    </div>

                    {/* Welcome Message */}
                    <div className="flex-grow flex flex-col justify-center">
                        <h2 className="text-4xl font-bold mb-4 leading-tight text-gray-900">
                            Welcome Back
                        </h2>
                        <p className="text-gray-600 text-lg mb-12">
                            Login to access your presentations and AI features.
                        </p>

                        {/* Feature List */}
                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <div className="bg-[#D2FF00]/20 p-3 rounded-xl flex-shrink-0">
                                    <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">AI Content Generation</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        Let our AI write and design your slides from a simple prompt. Focus on your message, not the design.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-[#D2FF00]/20 p-3 rounded-xl flex-shrink-0">
                                    <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Customizable Templates</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        Choose from a variety of professionally designed templates to give your presentation a polished look.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-[#D2FF00]/20 p-3 rounded-xl flex-shrink-0">
                                    <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Smart Slide Layouts</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        Our AI intelligently arranges your content for optimal readability and visual appeal.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Links */}
                    <div className="flex justify-between items-center text-sm text-gray-500 mt-8 pt-8 border-t border-gray-200">
                        <div className="flex gap-4">
                            <Link to="/terms" className="hover:text-gray-900 transition-colors">Terms</Link>
                            <Link to="/privacy" className="hover:text-gray-900 transition-colors">Privacy</Link>
                            <Link to="/docs" className="hover:text-gray-900 transition-colors">Docs</Link>
                            <Link to="/help" className="hover:text-gray-900 transition-colors">Help</Link>
                        </div>
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>English</span>
                        </div>
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="w-1/2 p-12 bg-gray-50 flex flex-col justify-center">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold mb-2 text-gray-900">Login</h1>
                        <p className="text-gray-600">Login to your account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                className="w-full bg-white border border-gray-300 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D2FF00] focus:ring-2 focus:ring-[#D2FF00]/20 transition-all"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                className="w-full bg-white border border-gray-300 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D2FF00] focus:ring-2 focus:ring-[#D2FF00]/20 transition-all"
                                required
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="w-full bg-[#D2FF00] hover:bg-[#c5f200] text-black font-semibold py-3 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#D2FF00]/25"
                        >
                            Login
                        </button>
                    </form>

                    <p className="text-sm text-gray-600 mt-8 text-center">
                        Don't have an account? <Link to="/signup" className="text-gray-900 font-semibold hover:underline">Sign Up</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login; 