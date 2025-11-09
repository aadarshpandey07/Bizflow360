import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../lib/authStore.js';

const links = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' }
];

export const PublicHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { authenticated, user, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Initialize theme from localStorage or system preference once
  useEffect(() => {
    const stored = localStorage?.getItem('theme');
    if (stored === 'dark') setDark(true);
    else if (stored === 'light') setDark(false);
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) setDark(true);
  }, []);

  // Apply & persist theme
  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage?.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage?.setItem('theme', 'light');
    }
  }, [dark]);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const LinkClasses = ({ isActive }) => 
    `relative px-4 py-2 rounded-xl font-medium transition-all duration-300 group ${
      isActive 
        ? 'text-white bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg shadow-purple-500/25' 
        : 'text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
    }`;

  // Removed disabled link styling after enabling all links

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled 
          ? 'bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-slate-200/20 dark:border-slate-700/20' 
          : 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo Section */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-3 group">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl opacity-20 group-hover:opacity-30 transition-opacity duration-300 blur-sm"></div>
                  <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                    <span className="text-white font-bold text-lg">B</span>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                    BizFlow
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wider">360</span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {links.map(link => (
                <NavLink key={link.to} to={link.to} className={LinkClasses}>
                  <span className="relative z-10">{link.label}</span>
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-600/10 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </NavLink>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => setDark(d => !d)}
                className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-300 group overflow-hidden"
                aria-label="Toggle theme"
              >
                <div className={`transition-transform duration-500 ${dark ? 'rotate-180' : 'rotate-0'}`}>
                  {dark ? (
                    <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" /></svg>
                  ) : (
                    <svg className="w-5 h-5 text-slate-700" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>
                  )}
                </div>
              </button>
              {/* Removed Login/Sign Up buttons for public header */}
              {authenticated && (
                <div className="relative">
                  <button onClick={() => setUserMenuOpen(o => !o)} className="group relative">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white font-semibold shadow-md group-hover:scale-105 transition-transform">
                      {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                    </div>
                    <span className="sr-only">User menu</span>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-3 w-60 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg p-3 z-50">
                      <div className="flex items-center gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white font-semibold">
                          {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{user?.name || 'Unnamed User'}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                        </div>
                      </div>
                      <div className="py-2 text-xs uppercase tracking-wide text-slate-400">Role: {user?.role}</div>
                      <div className="flex flex-col gap-1">
                        <Link to="/dashboard" onClick={() => setUserMenuOpen(false)} className="text-sm px-3 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">Dashboard</Link>
                        {user?.role === 'Employee' && (
                          <Link to="/my-tasks" onClick={() => setUserMenuOpen(false)} className="text-sm px-3 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">My Tasks</Link>
                        )}
                        <button onClick={() => { logout(); setUserMenuOpen(false); }} className="text-left text-sm px-3 py-2 rounded-md hover:bg-red-50 dark:hover:bg-red-600/20 text-red-600 dark:text-red-400 font-medium">Logout</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-300" 
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              <div className="w-6 h-6 flex flex-col justify-center items-center">
                <span className={`bg-slate-600 dark:bg-slate-400 block transition-all duration-300 h-0.5 w-6 rounded-sm ${menuOpen ? 'rotate-45 translate-y-1' : '-translate-y-0.5'}`}></span>
                <span className={`bg-slate-600 dark:bg-slate-400 block transition-all duration-300 h-0.5 w-6 rounded-sm my-0.5 ${menuOpen ? 'opacity-0' : 'opacity-100'}`}></span>
                <span className={`bg-slate-600 dark:bg-slate-400 block transition-all duration-300 h-0.5 w-6 rounded-sm ${menuOpen ? '-rotate-45 -translate-y-1' : 'translate-y-0.5'}`}></span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`md:hidden transition-all duration-300 ease-in-out overflow-hidden ${
          menuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="px-4 pb-6 pt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/20 dark:border-slate-700/20">
            <div className="flex flex-col gap-2">
              {links.map(link => (
                <NavLink 
                  key={link.to} 
                  to={link.to} 
                  className={({ isActive }) => `block px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                    isActive 
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/25' 
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}
              
              <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700 mt-2 items-center">
                {/* Removed Login button for public header (mobile) */}
                {authenticated && (
                  <div className="flex-1 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white font-semibold">
                        {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">{user?.name || 'User'}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{user?.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {user?.role === 'Employee' && (
                        <Link to="/my-tasks" onClick={() => setMenuOpen(false)} className="text-xs font-semibold px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition">My Tasks</Link>
                      )}
                      <button onClick={() => { logout(); setMenuOpen(false); }} className="text-xs font-semibold px-3 py-2 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition">Logout</button>
                    </div>
                  </div>
                )}
                <button
                  onClick={() => setDark(d => !d)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-300"
                  aria-label="Toggle theme"
                >
                  <div className={`transition-transform duration-500 ${dark ? 'rotate-180' : 'rotate-0'}`}>{dark ? '☀️' : '🌙'}</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer to prevent content from hiding behind fixed header */}
      <div className="h-16"></div>
    </>
  );
};