import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  const year = new Date().getFullYear();
  return (
  <footer className="mt-20 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 lg:gap-16 md:grid-cols-3">
          {/* Brand + Description */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <span className="text-xl font-semibold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">BizFlow360</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs">
              BizFlow360 helps service-based teams track performance, automate workflows, and scale operations with clarity and speed.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">Company</h3>
              <ul className="space-y-2">
                <li><Link to="/about" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">About</Link></li>
                <li><Link to="/contact" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">Legal</h3>
              <ul className="space-y-2">
                <li><Link to="/privacy" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          {/* Newsletter / Social */}
          <div className="space-y-5">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">Stay Updated</h3>
            <form className="flex gap-2" onSubmit={e => e.preventDefault()}>
              <input type="email" placeholder="Email address" className="flex-1 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 placeholder:text-slate-400 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
              <button className="px-4 py-2 rounded-md bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-medium shadow hover:opacity-90">Subscribe</button>
            </form>
            <div className="flex gap-4 pt-2">
              {socials.map(s => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="group">
                  <s.icon className="w-5 h-5 text-slate-500 dark:text-slate-400 group-hover:text-purple-500 transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </div>

  <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-700 pt-6 text-xs text-slate-500 dark:text-slate-500">
          <p>© {year} BizFlow360. All rights reserved.</p>
          <p>Built for service performance & automation.</p>
        </div>
      </div>
    </footer>
  );
};

// Simple icon components (inline to avoid extra deps)
const IconTwitter = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M22.46 6c-.77.35-1.6.58-2.46.69a4.26 4.26 0 001.88-2.35 8.3 8.3 0 01-2.7 1.03 4.22 4.22 0 00-7.2 3.85A12 12 0 013 4.79a4.22 4.22 0 001.31 5.63 4.18 4.18 0 01-1.91-.53v.05a4.22 4.22 0 003.38 4.14 4.3 4.3 0 01-1.9.07 4.23 4.23 0 003.95 2.94A8.47 8.47 0 012 19.54 12 12 0 008.29 21c7.55 0 11.68-6.26 11.68-11.68 0-.18 0-.35-.01-.53A8.3 8.3 0 0022.46 6z" />
  </svg>
);
const IconLinkedIn = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M4.98 3.5a2.5 2.5 0 11-.02 5.001 2.5 2.5 0 01.02-5zM3 9h4v12H3zM9 9h3.8v1.71h.05c.53-1 1.82-2.06 3.75-2.06 4.01 0 4.75 2.64 4.75 6.07V21h-4v-5.2c0-1.24-.02-2.83-1.73-2.83-1.74 0-2.01 1.36-2.01 2.74V21H9z" />
  </svg>
);
const IconGithub = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path fillRule="evenodd" d="M12 2C6.475 2 2 6.588 2 12.253c0 4.521 2.865 8.352 6.839 9.713.5.095.682-.219.682-.49 0-.242-.01-1.04-.014-1.887-2.782.629-3.37-1.2-3.37-1.2-.455-1.178-1.11-1.492-1.11-1.492-.908-.638.069-.625.069-.625 1.003.072 1.531 1.06 1.531 1.06.892 1.566 2.341 1.114 2.91.852.092-.667.35-1.114.636-1.37-2.22-.258-4.555-1.135-4.555-5.047 0-1.115.39-2.026 1.029-2.74-.103-.258-.447-1.3.098-2.71 0 0 .84-.275 2.75 1.045A9.404 9.404 0 0112 6.844a9.39 9.39 0 012.504.347c1.909-1.32 2.748-1.045 2.748-1.045.546 1.41.202 2.452.1 2.71.64.714 1.028 1.625 1.028 2.74 0 3.922-2.339 4.786-4.566 5.04.359.317.678.942.678 1.902 0 1.372-.012 2.476-.012 2.812 0 .273.18.59.688.488A10.08 10.08 0 0022 12.253C22 6.588 17.523 2 12 2z" clipRule="evenodd" />
  </svg>
);

const socials = [
  { label: 'Twitter', href: 'https://twitter.com', icon: IconTwitter },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: IconLinkedIn },
  { label: 'GitHub', href: 'https://github.com', icon: IconGithub }
];
