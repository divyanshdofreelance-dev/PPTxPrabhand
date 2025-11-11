import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { ArrowRight, Award, Zap, Layout, Target, Upload, Image, Edit3, Users, Cloud, User, LogOut } from 'react-feather';

const ModernLandingPage = () => {
  const heroRef = useRef(null);
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const [userName, setUserName] = React.useState('');
  const userMenuRef = useRef(null);

  useEffect(() => {
    // Check authentication status
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);

    // Get user name from localStorage
    const storedUserName = localStorage.getItem('userName') || 'User';
    setUserName(storedUserName);

    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    const ctx = gsap.context(() => {
      gsap.from('.hero-fade-in', {
        duration: 1,
        y: 30,
        opacity: 0,
        stagger: 0.15,
        ease: 'power3.out',
      });

      // 3D Dashboard Animation
      gsap.to('.dashboard-3d', {
        rotateX: -5,
        rotateY: 2,
        duration: 2,
        ease: 'power2.out',
      });
    }, heroRef);
    
    return () => {
      ctx.revert();
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleGetStarted = () => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/signup');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    setIsAuthenticated(false);
    setShowUserMenu(false);
    navigate('/login');
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: '#f5f5f5' }}>
      {/* Diagonal Stripe Pattern - Top */}
      <div className="absolute top-0 left-0 right-0 h-3 z-0" style={{
        backgroundImage: `repeating-linear-gradient(45deg, #000, #000 10px, transparent 10px, transparent 20px)`
      }}></div>
      
      {/* Diagonal Stripe Pattern - Bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-3 z-0" style={{
        backgroundImage: `repeating-linear-gradient(45deg, #000, #000 10px, transparent 10px, transparent 20px)`
      }}></div>
      
      {/* Diagonal Stripe Pattern - Left */}
      <div className="absolute top-0 bottom-0 left-0 w-3 z-0" style={{
        backgroundImage: `repeating-linear-gradient(45deg, #000, #000 10px, transparent 10px, transparent 20px)`
      }}></div>
      
      {/* Diagonal Stripe Pattern - Right */}
      <div className="absolute top-0 bottom-0 right-0 w-3 z-0" style={{
        backgroundImage: `repeating-linear-gradient(45deg, #000, #000 10px, transparent 10px, transparent 20px)`
      }}></div>

      {/* Navigation */}
      <nav className="px-8 py-6 relative z-50" style={{ backgroundColor: '#f5f5f5' }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-xl font-black">S</span>
            </div>
            <span className="text-xl font-black text-black">SlideWise</span>
          </div>
          
          {/* Center Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#benefits" className="text-sm font-medium text-gray-800 hover:text-black">Benefits</a>
            <a href="#features" className="text-sm font-medium text-gray-800 hover:text-black">How it works</a>
            <a href="#testimonials" className="text-sm font-medium text-gray-800 hover:text-black">Testimonials</a>
            <a href="#pricing" className="text-sm font-medium text-gray-800 hover:text-black">Pricing</a>
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                  aria-label="User Menu"
                >
                  <User className="text-black" size={20} strokeWidth={2.5} />
                </button>

                {/* Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border-4 border-black rounded-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden z-50">
                    {/* User Info */}
                    <div className="px-4 py-3 bg-yellow-400 border-b-4 border-black">
                      <p className="text-sm font-black text-black uppercase tracking-wide">
                        {userName}
                      </p>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          navigate('/dashboard');
                        }}
                        className="w-full px-4 py-3 text-left text-sm font-bold text-black hover:bg-yellow-400 transition-colors flex items-center space-x-3"
                      >
                        <Layout size={18} strokeWidth={2.5} />
                        <span>Dashboard</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-3 text-left text-sm font-bold text-black hover:bg-yellow-400 transition-colors flex items-center space-x-3 border-t-2 border-black"
                      >
                        <LogOut size={18} strokeWidth={2.5} />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="text-black px-4 py-2 text-sm font-bold hover:text-gray-700 transition-colors"
                >
                  Log in
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-yellow-400 text-black px-6 py-2.5 rounded-lg text-sm font-black border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
            {/* Hero Section */}
      <section ref={heroRef} className="pt-20 pb-12 px-6 relative">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="hero-fade-in inline-flex items-center space-x-2 bg-white border-2 border-black rounded-full px-4 py-2 mb-8 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-xs font-black uppercase tracking-wide text-black">OVER 50K PRESENTATIONS CREATED</span>
          </div>

          {/* Main Heading */}
          <h1 className="hero-fade-in text-6xl md:text-7xl font-black text-black mb-6 leading-tight tracking-tight">
            CREATE STUNNING<br />
            <span className="inline-block">PRESENTATIONS WITH EASE</span>
          </h1>
          
          {/* Subheading */}
          <p className="hero-fade-in text-lg text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed font-medium">
            Everything you need is in one place. Generate AI-powered slides, add beautiful designs, and share presentations that captivate your audience.
          </p>

          {/* CTA Buttons */}
          <div className="hero-fade-in flex items-center justify-center space-x-4 mb-4">
            <button 
              onClick={handleGetStarted}
              className="bg-yellow-400 text-black px-8 py-4 rounded-lg text-base font-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
            >
              Start for free
            </button>
            <button 
              onClick={() => navigate('/pricing')}
              className="bg-white text-black px-8 py-4 rounded-lg text-base font-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all flex items-center space-x-2"
            >
              <span>View Examples</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Money Back Guarantee */}
          <div className="hero-fade-in flex items-center justify-center space-x-2 text-sm text-gray-600">
            <Award className="w-4 h-4" />
            <span className="font-medium">No credit card required. Free forever plan available!</span>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 px-6 relative" style={{ backgroundColor: '#f5f5f5' }}>
        <div className="max-w-6xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-white border-2 border-black rounded-full px-4 py-2 mb-8 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-xs font-black uppercase tracking-wide text-black">PROBLEM</span>
          </div>

          {/* Main Heading */}
          <h2 className="text-5xl md:text-6xl font-black text-black mb-4 leading-tight tracking-tight">
            CREATING PRESENTATIONS<br />
            SHOULD NOT BE HARD
          </h2>
          
          {/* Subheading */}
          <p className="text-lg text-gray-600 mb-16 max-w-2xl mx-auto leading-relaxed font-medium">
            Many professionals waste time switching between tools, struggle with design, and lose hours formatting slides manually.
          </p>

          {/* Problem Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="bg-white border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-black mx-auto mb-6">
                <span className="text-3xl">❌</span>
              </div>
              <h3 className="text-2xl font-black text-black mb-4">
                TOO MUCH TIME<br />ON FORMATTING
              </h3>
              <p className="text-gray-600 leading-relaxed font-medium">
                Spend hours aligning text, choosing fonts, and making slides look professional instead of focusing on content.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-white border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-black mx-auto mb-6">
                <span className="text-3xl">❌</span>
              </div>
              <h3 className="text-2xl font-black text-black mb-4">
                STARTING FROM<br />BLANK IS PAINFUL
              </h3>
              <p className="text-gray-600 leading-relaxed font-medium">
                Staring at a blank slide deck wondering how to structure your ideas and make them visually appealing.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-white border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-black mx-auto mb-6">
                <span className="text-3xl">❌</span>
              </div>
              <h3 className="text-2xl font-black text-black mb-4">
                INCONSISTENT<br />DESIGN QUALITY
              </h3>
              <p className="text-gray-600 leading-relaxed font-medium">
                Your presentations look different every time lacking the professional polish that makes an impact.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-6 relative" style={{ backgroundColor: '#f5f5f5' }}>
        <div className="max-w-6xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-white border-2 border-black rounded-full px-4 py-2 mb-8 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-xs font-black uppercase tracking-wide text-black">BENEFITS</span>
          </div>

          {/* Main Heading */}
          <h2 className="text-5xl md:text-6xl font-black text-black mb-4 leading-tight tracking-tight">
            EVERYTHING IS BUILT TO<br />
            HELP YOU PRESENT BETTER
          </h2>
          
          {/* Subheading */}
          <p className="text-lg text-gray-600 mb-16 max-w-2xl mx-auto leading-relaxed font-medium">
            Real features that save you time and help you create better presentations faster.
          </p>

          {/* Bento Grid - 8 Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* Row 1: 3 cards */}
            <div className="bg-yellow-300 border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                <Zap className="text-yellow-300" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black text-black mb-3 leading-tight">
                AI CONTENT GENERATOR
              </h3>
              <p className="text-black text-sm font-medium">
                Type your topic, get complete slides with content in seconds.
              </p>
            </div>

            <div className="bg-white border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                <Layout className="text-white" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black text-black mb-3 leading-tight">
                PROFESSIONAL TEMPLATES
              </h3>
              <p className="text-gray-600 text-sm font-medium">
                Ready-made designs for business, education, and marketing.
              </p>
            </div>

            <div className="bg-purple-200 border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                <Target className="text-purple-200" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black text-black mb-3 leading-tight">
                CUSTOM THEMES
              </h3>
              <p className="text-black text-sm font-medium">
                Build your brand with custom colors, fonts, and layouts.
              </p>
            </div>

            {/* Row 2: 3 cards */}
            <div className="bg-green-200 border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                <Upload className="text-green-200" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black text-black mb-3 leading-tight">
                EXPORT OPTIONS
              </h3>
              <p className="text-black text-sm font-medium">
                Download as PDF, PowerPoint, or share a live link instantly.
              </p>
            </div>

            <div className="bg-white border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                <Image className="text-white" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black text-black mb-3 leading-tight">
                MEDIA LIBRARY
              </h3>
              <p className="text-gray-600 text-sm font-medium">
                Search and add images, icons, and graphics directly to slides.
              </p>
            </div>

            <div className="bg-blue-200 border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                <Edit3 className="text-blue-200" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black text-black mb-3 leading-tight">
                DRAG & DROP EDITOR
              </h3>
              <p className="text-black text-sm font-medium">
                Easy visual editor. No design skills required.
              </p>
            </div>

            {/* Row 3: 2 cards (one spans 2 columns) */}
            <div className="bg-orange-200 border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                <Users className="text-orange-200" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black text-black mb-3 leading-tight">
                TEAM COLLABORATION
              </h3>
              <p className="text-black text-sm font-medium">
                Work together in real-time. Share and edit with your team.
              </p>
            </div>

            <div className="bg-white border-4 border-black rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all col-span-1 md:col-span-2">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                <Cloud className="text-white" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black text-black mb-3 leading-tight">
                CLOUD STORAGE & AUTO-SAVE
              </h3>
              <p className="text-gray-600 text-sm font-medium">
                Your presentations are saved automatically and accessible anywhere. Never lose your work.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-white py-12 px-8 border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            {/* Brand Column */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                  <span className="text-xl font-black">S</span>
                </div>
                <span className="text-base font-black text-black">SlideWise</span>
              </div>
            </div>

            {/* Product Column */}
            <div>
              <h4 className="text-gray-400 font-medium mb-3 text-xs uppercase tracking-wider">Product</h4>
              <ul className="space-y-2.5 text-sm">
                <li><button onClick={() => navigate('/features')} className="text-gray-600 hover:text-gray-900 transition-colors">Features</button></li>
                <li><button onClick={() => navigate('/pricing')} className="text-gray-600 hover:text-gray-900 transition-colors">Pricing</button></li>
                <li><button onClick={() => navigate('/changelog')} className="text-gray-600 hover:text-gray-900 transition-colors">Changelog</button></li>
              </ul>
            </div>

            {/* Developers Column */}
            <div>
              <h4 className="text-gray-400 font-medium mb-3 text-xs uppercase tracking-wider">Developers</h4>
              <ul className="space-y-2.5 text-sm">
                <li><button onClick={() => navigate('/docs')} className="text-gray-600 hover:text-gray-900 transition-colors">Docs</button></li>
                <li><button onClick={() => navigate('/api')} className="text-gray-600 hover:text-gray-900 transition-colors">API</button></li>
                <li><button onClick={() => navigate('/support')} className="text-gray-600 hover:text-gray-900 transition-colors">Support</button></li>
              </ul>
            </div>

            {/* Company Column */}
            <div>
              <h4 className="text-gray-400 font-medium mb-3 text-xs uppercase tracking-wider">Company</h4>
              <ul className="space-y-2.5 text-sm">
                <li><button onClick={() => navigate('/about')} className="text-gray-600 hover:text-gray-900 transition-colors">About</button></li>
                <li><button onClick={() => navigate('/blog')} className="text-gray-600 hover:text-gray-900 transition-colors">Blog</button></li>
                <li><button onClick={() => navigate('/contact')} className="text-gray-600 hover:text-gray-900 transition-colors">Contact</button></li>
              </ul>
            </div>

            {/* Legal Column */}
            <div>
              <h4 className="text-gray-400 font-medium mb-3 text-xs uppercase tracking-wider">Legal</h4>
              <ul className="space-y-2.5 text-sm">
                <li><button onClick={() => navigate('/privacy')} className="text-gray-600 hover:text-gray-900 transition-colors">Privacy</button></li>
                <li><button onClick={() => navigate('/terms')} className="text-gray-600 hover:text-gray-900 transition-colors">Terms</button></li>
              </ul>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-500 text-xs">
              © 2025 SlideWise. All rights reserved.
            </p>
            <div className="flex items-center space-x-5">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"/></svg>
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ModernLandingPage;
