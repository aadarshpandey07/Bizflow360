import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../lib/authStore.js';
import heroImg from '../../assets/homepage.png';

export const SignUpPage = () => {
  const [search] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '', name: '', role: 'Employee', orgCode: '' });
  useEffect(() => {
    const role = search.get('role');
    if (role) setForm(s => ({ ...s, role }));
    const storedCode = localStorage.getItem('bf_org_code');
    if (storedCode) setForm(s => ({ ...s, orgCode: storedCode }));
  }, []);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { register } = useAuth();

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-stretch">
      <div className="hidden lg:flex w-1/2 relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{background:'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.25), transparent 60%)'}} />
        <div className="relative max-w-md text-white">
          <h2 className="text-4xl font-bold leading-tight mb-6">Create Your Account</h2>
          <p className="text-white/80 mb-8">Unlock performance visibility and workflow automation today.</p>
          <div className="rounded-2xl overflow-hidden ring-1 ring-white/20 shadow-2xl">
            <img src={heroImg} alt="Dashboard preview" className="object-cover" />
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center py-14 px-4 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 mb-8 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold">B</div>
            <span className="text-lg font-semibold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">BizFlow360</span>
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Create a new account</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Start tracking KPIs and automating workflows.</p>

          {error && <div className="mt-4 rounded-md bg-red-50 text-red-700 text-sm px-3 py-2">{error}</div>}

          <form onSubmit={submit} className="mt-6 space-y-5">
            <div className="space-y-1">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Organization Code (optional)</label>
              <input name="orgCode" value={form.orgCode} onChange={update} className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm px-3 py-2" placeholder="Enter code if joining an org" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Full Name</label>
              <input name="name" value={form.name} onChange={update} required className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm px-3 py-2 focus:border-primary-500 focus:ring-primary-500" placeholder="Jane Doe" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Email Address</label>
              <input name="email" type="email" value={form.email} onChange={update} required autoComplete="email" className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm px-3 py-2 focus:border-primary-500 focus:ring-primary-500" placeholder="you@company.com" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Password</label>
              <div className="relative">
                <input name="password" type={showPwd ? 'text' : 'password'} value={form.password} onChange={update} required autoComplete="new-password" className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm px-3 py-2 pr-10 focus:border-primary-500 focus:ring-primary-500" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPwd(s => !s)} className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200" aria-label={showPwd ? 'Hide password' : 'Show password'}>
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Role</label>
              <select name="role" value={form.role} onChange={update} className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm px-3 py-2 focus:border-primary-500 focus:ring-primary-500">
                <option value="Employee">Employee</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <button className="btn-primary w-full h-11 font-semibold" disabled={loading}>{loading ? 'Creating...' : 'Sign Up'}</button>
          </form>

          <p className="mt-8 text-sm text-slate-600 dark:text-slate-400">Already have an account? <Link to="/login" className="text-primary-600 font-medium hover:text-primary-500">Log In</Link></p>
        </div>
      </div>
    </div>
  );
};
