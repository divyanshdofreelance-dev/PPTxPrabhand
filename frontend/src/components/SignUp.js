import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Layers, Eye, EyeOff } from 'react-feather';
import { Link, useNavigate } from 'react-router-dom';
import config from '../config';

const SignUp = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
    });
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { firstName, lastName, username, email, password } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post(`${config.API_URL}/api/auth/register`, formData);
            console.log(res.data);
            toast.success('Registration successful! Please login.');
            navigate('/login');
        } catch (err) {
            let errorMessage = 'Something went wrong';
            if (err.response && err.response.data) {
                errorMessage = err.response.data;
            } else if (err.request) {
                errorMessage = 'Network Error: Could not connect to the server.';
            } else {
                errorMessage = err.message;
            }
            toast.error(errorMessage);
            console.error(err);
        }
        setLoading(false);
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
                            Start your 30-day free trial
                        </h2>
                        <div className="flex items-center gap-2 text-green-600 mb-12">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm font-medium">No credit card required</span>
                        </div>

                        {/* Feature List */}
                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <div className="bg-[#D2FF00]/20 p-3 rounded-xl flex-shrink-0">
                                    <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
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
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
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
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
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
                        <h1 className="text-3xl font-bold mb-2 text-gray-900">Create Account</h1>
                        <p className="text-gray-600">Get started with your free account</p>
                    </div>

                    <form onSubmit={onSubmit} className="space-y-4">
                        <div className="flex gap-3">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                                <input 
                                    type="text" 
                                    name="firstName" 
                                    value={firstName} 
                                    onChange={onChange} 
                                    placeholder="Alaska" 
                                    className="w-full bg-white border border-gray-300 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D2FF00] focus:ring-2 focus:ring-[#D2FF00]/20 transition-all" 
                                    required 
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                                <input 
                                    type="text" 
                                    name="lastName" 
                                    value={lastName} 
                                    onChange={onChange} 
                                    placeholder="Young" 
                                    className="w-full bg-white border border-gray-300 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D2FF00] focus:ring-2 focus:ring-[#D2FF00]/20 transition-all" 
                                    required 
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                            <input 
                                type="text" 
                                name="username" 
                                value={username} 
                                onChange={onChange} 
                                placeholder="Choose a username" 
                                className="w-full bg-white border border-gray-300 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D2FF00] focus:ring-2 focus:ring-[#D2FF00]/20 transition-all" 
                                required 
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input 
                                type="email" 
                                name="email" 
                                value={email} 
                                onChange={onChange} 
                                placeholder="Enter your email" 
                                className="w-full bg-white border border-gray-300 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D2FF00] focus:ring-2 focus:ring-[#D2FF00]/20 transition-all" 
                                required 
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <div className="relative">
                                <input 
                                    type={passwordVisible ? "text" : "password"} 
                                    name="password" 
                                    value={password} 
                                    onChange={onChange} 
                                    placeholder="Create a password" 
                                    className="w-full bg-white border border-gray-300 rounded-xl py-3 px-4 pr-12 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D2FF00] focus:ring-2 focus:ring-[#D2FF00]/20 transition-all" 
                                    required 
                                />
                                <button 
                                    type="button" 
                                    onClick={togglePasswordVisibility} 
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-900 transition-colors"
                                >
                                    {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">Minimum length is 8 characters</p>
                        </div>

                        <button 
                            type="submit" 
                            className="w-full bg-[#D2FF00] hover:bg-[#c5f200] text-black font-semibold py-3 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#D2FF00]/25 disabled:opacity-50 disabled:cursor-not-allowed" 
                            disabled={loading}
                        >
                            {loading ? 'Creating Account...' : 'Sign Up'}
                        </button>
                    </form>

                    <p className="text-xs text-gray-600 mt-4 leading-relaxed">
                        By creating an account, you agree to the <Link to="/terms" className="text-gray-900 font-medium hover:underline">Terms of Service</Link>. We'll occasionally send you account-related emails.
                    </p>

                    <p className="text-sm text-gray-600 mt-6 text-center">
                        Already have an account? <Link to="/login" className="text-gray-900 font-semibold hover:underline">Login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignUp; 