import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/authStore.js';
import heroImg from '../../assets/homepage.png';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const SocialBtn = ({ children, icon, onClick }) => (
    <button type="button" onClick={onClick} className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition">
      {icon}{children}
    </button>
  );

  SocialBtn.propTypes = {
    children: PropTypes.node,
    icon: PropTypes.node,
    onClick: PropTypes.func
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-stretch">
      {/* Side illustration (hidden on small) */}
      <div className="hidden lg:flex w-1/2 relative bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{background:'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.25), transparent 60%)'}} />
        <div className="relative max-w-md text-white">
          <h2 className="text-4xl font-bold leading-tight mb-6">Operate with Clarity & Velocity</h2>
          <p className="text-white/80 mb-8">Centralize KPIs, automate workflows, and empower every role to execute faster.</p>
          <div className="rounded-2xl overflow-hidden ring-1 ring-white/20 shadow-2xl">
            <img src={heroImg} alt="Dashboard preview" className="object-cover" />
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex-1 flex items-center justify-center py-14 px-4 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 mb-8 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold">B</div>
            <span className="text-lg font-semibold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">BizFlow360</span>
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Log in to your account</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Welcome back. Please enter your details.</p>

          {error && <div className="mt-4 rounded-md bg-red-50 text-red-700 text-sm px-3 py-2">{error}</div>}

            <form onSubmit={submit} className="mt-6 space-y-5">
              <div className="space-y-1">
                <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm px-3 py-2 focus:border-primary-500 focus:ring-primary-500" placeholder="you@company.com" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Password</label>
                  <Link to="/forgot-password" className="text-xs font-medium text-primary-600 hover:text-primary-500">Forgot password?</Link>
                </div>
                <div className="relative">
                  <input type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm px-3 py-2 pr-10 focus:border-primary-500 focus:ring-primary-500" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPwd(s => !s)} className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200" aria-label={showPwd ? 'Hide password' : 'Show password'}>
                    {showPwd ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                  <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="rounded border-slate-300 dark:border-slate-600 text-primary-600 focus:ring-primary-500 focus:ring-offset-0" />
                  Remember me
                </label>
              </div>
              <button className="btn-primary w-full h-11 font-semibold" disabled={loading}>{loading ? 'Signing in...' : 'Log In'}</button>
            </form>

            <div className="mt-8">
              <div className="relative text-center">
                <span className="px-3 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 relative z-10">or continue with</span>
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-slate-200 dark:bg-slate-700" />
              </div>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <SocialBtn icon={<span>🟢</span>}>Google</SocialBtn>
                <SocialBtn icon={<span>🪟</span>}>Microsoft</SocialBtn>
                <SocialBtn icon={<span>💼</span>}>LinkedIn</SocialBtn>
              </div>
            </div>

            <p className="mt-8 text-sm text-slate-600 dark:text-slate-400">Don’t have an account? <Link to="/signup" className="text-primary-600 font-medium hover:text-primary-500">Sign Up</Link></p>
        </div>
      </div>
    </div>
  );
};
