import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/authStore.js';

export function HomePage() {
  const [isVisible, setIsVisible] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [orgName, setOrgName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();
  const { token } = useAuth();

  useEffect(() => {
    setIsVisible(true);
    
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const features = [
    {
      title: 'Real-Time KPIs',
      description: 'Revenue, utilization, leads, project status—always current.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      gradient: 'from-blue-500 to-cyan-400'
    },
    {
      title: 'Task Automation',
      description: 'Auto-assign, approvals, escalations & notifications.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      gradient: 'from-purple-500 to-pink-400'
    },
    {
      title: 'Workflow Builder',
      description: 'Visual drag & drop trigger-action orchestration.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      gradient: 'from-emerald-500 to-teal-400'
    },
    {
      title: 'Scheduled Reports',
      description: 'Deliver insights weekly, monthly, quarterly.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      gradient: 'from-orange-500 to-red-400'
    }
  ];

  // Encoded subtle pattern SVG (avoids nested quote parsing issues in classnames)
  const patternSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><g fill="none"><g fill="#9C92AC" fill-opacity="0.1"><circle cx="30" cy="30" r="4"/></g></g></svg>'
  );

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 min-h-screen">
      {/* Dynamic background elements */}
      <div 
        className="fixed inset-0 opacity-30 pointer-events-none"
        style={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(139, 92, 246, 0.1), transparent 40%)`
        }}
      />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
          <div
            className="absolute inset-0 opacity-40"
            style={{ backgroundImage: `url("data:image/svg+xml,${patternSvg}")` }}
          />
        </div>
        
        {/* Floating decorative elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-purple-400/10 rounded-full blur-2xl animate-pulse delay-500" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Content */}
            <div className={`text-center lg:text-left transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                Now Available
              </div>
              
              <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
                Track KPIs.
                <span className="block bg-gradient-to-r from-cyan-400 to-purple-300 bg-clip-text text-transparent">
                  Automate Workflows.
                </span>
                <span className="block text-4xl lg:text-6xl font-semibold">
                  Grow Faster.
                </span>
              </h1>
              
              <p className="text-xl text-white/80 leading-relaxed mb-8 max-w-2xl">
                Unified platform to visualize performance, orchestrate business processes, and eliminate manual busywork so your service team can scale with clarity and speed.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button onClick={() => setMode('create')} className="px-8 py-4 bg-white text-purple-700 font-semibold rounded-xl hover:bg-white/95 transition-all duration-300 transform hover:scale-105">
                  Create an Organization
                </button>
                <button onClick={() => setMode('join')} className="px-8 py-4 border-2 border-white/70 text-white font-semibold rounded-xl hover:bg-white/10 backdrop-blur-sm transition-all duration-300 transform hover:scale-105">
                  Join with Code
                </button>
              </div>

              {mode === 'create' && (
                <div className="bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl p-4 space-y-3">
                  <input value={orgName} onChange={e => setOrgName(e.target.value)} placeholder="Organization name" className="w-full rounded-md px-3 py-2 text-slate-900" />
          <button disabled={busy} onClick={async () => {
                    setBusy(true); setMsg('');
                    try {
            const url = token ? '/api/orgs/create' : '/api/orgs/create-public';
            const headers = token ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } : { 'Content-Type': 'application/json' };
            const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ name: orgName }) });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || 'Failed');
                      setMsg(`Organization created. Share this code: ${data.item.code}`);
            localStorage.setItem('bf_org_code', data.item.code);
                    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
                  }} className="px-4 py-2 bg-white text-purple-700 rounded-md font-semibold">Create</button>
                  {msg && <div className="text-white/90 text-sm">{msg}</div>}
                </div>
              )}

              {mode === 'join' && (
                <div className="bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl p-4 space-y-3">
                  <input value={joinCode} onChange={e => setJoinCode(e.target.value)} placeholder="Enter code (e.g., ABCD1234)" className="w-full rounded-md px-3 py-2 text-slate-900" />
                  <div className="flex items-center gap-3 flex-wrap">
                    <button disabled={busy} onClick={async () => {
                      setBusy(true); setMsg('');
                      try {
                        // Optional: lookup first
                        const r = await fetch(`/api/orgs/lookup/${encodeURIComponent(joinCode)}`);
                        const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Invalid code');
                        // Persist code for signup to use
                        localStorage.setItem('bf_org_code', joinCode);
                        if (token) {
                          const res = await fetch('/api/orgs/join', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ code: joinCode }) });
                          const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Join failed');
                          setMsg(`Joined ${data.item.name}. Choose a role to sign up:`);
                        } else {
                          setMsg(`Organization found: ${d.item.name}. Choose a role to sign up:`);
                        }
                      } catch (e) { setMsg(e.message); } finally { setBusy(false); }
                    }} className="px-4 py-2 bg-white text-purple-700 rounded-md font-semibold">Join</button>
                    <button onClick={() => navigate('/signup?role=Admin')} className="px-3 py-1.5 bg-white/20 border border-white/30 rounded text-white">Sign in as Admin</button>
                    <button onClick={() => navigate('/signup?role=Manager')} className="px-3 py-1.5 bg-white/20 border border-white/30 rounded text-white">Sign in as Manager</button>
                    <button onClick={() => navigate('/signup?role=Employee')} className="px-3 py-1.5 bg-white/20 border border-white/30 rounded text-white">Sign in as Employee</button>
                  </div>
                  {msg && <div className="text-white/90 text-sm">{msg}</div>}
                </div>
              )}
              
              <div className="flex items-center justify-center lg:justify-start gap-6 text-white/60 text-sm">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  No credit card required
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                  </svg>
                  Enterprise Secure
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                  </svg>
                  Scales with teams
                </div>
              </div>
            </div>
            
            {/* Dashboard Preview */}
            <div className={`relative transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="relative">
                {/* Glowing border effect */}
                <div className="absolute -inset-4 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 rounded-3xl blur-lg opacity-30 animate-pulse" />
                
                {/* Main dashboard container */}
                <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-2xl">
                  <div className="bg-white/95 backdrop-blur-sm rounded-xl p-6 shadow-xl">
                    {/* Dashboard header */}
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-slate-800">Business Analytics</h3>
                      <div className="flex gap-2">
                        <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                      </div>
                    </div>
                    
                    {/* Stats cards */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-gradient-to-r from-blue-500 to-cyan-400 p-4 rounded-lg text-white">
                        <div className="text-sm opacity-90">Revenue</div>
                        <div className="text-2xl font-bold">$47.2K</div>
                        <div className="text-xs opacity-75">↗ +12.5%</div>
                      </div>
                      <div className="bg-gradient-to-r from-purple-500 to-pink-400 p-4 rounded-lg text-white">
                        <div className="text-sm opacity-90">Tasks</div>
                        <div className="text-2xl font-bold">1,247</div>
                        <div className="text-xs opacity-75">↗ +5.2%</div>
                      </div>
                    </div>
                    
                    {/* Chart representation */}
                    <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-4">
                      <div className="flex items-end justify-between h-20 gap-2">
                        {[65, 45, 78, 52, 85, 38, 92, 73].map((height, i) => (
                          <div 
                            key={i}
                            className="bg-gradient-to-t from-purple-500 to-blue-400 rounded-sm opacity-80 hover:opacity-100 transition-opacity"
                            style={{ height: `${height}%`, width: '12px' }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Wave separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" className="w-full h-12 text-white dark:text-slate-900">
            <path fill="currentColor" d="M0,64L48,58.7C96,53,192,43,288,48C384,53,480,75,576,85.3C672,96,768,96,864,85.3C960,75,1056,53,1152,48C1248,43,1344,53,1392,58.7L1440,64L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"></path>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Everything you need to scale
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
              Powerful features designed to streamline your business operations and drive growth
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className={`group relative bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-slate-200 dark:border-slate-700 hover:border-transparent hover:scale-105 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                {/* Gradient border on hover */}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-sm`} />
                
                {/* Icon */}
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-r ${feature.gradient} text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                
                {/* Content */}
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-white transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed group-hover:text-white/90 transition-colors duration-300">
                  {feature.description}
                </p>
                
                {/* Hover effect arrow */}
                <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;