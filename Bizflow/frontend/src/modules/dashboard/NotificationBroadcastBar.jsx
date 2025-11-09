import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../../lib/authStore.js';
import { API_BASE } from '../../lib/api.js';

export const NotificationBroadcastBar = ({ onSent }) => {
  const { token } = useAuth();
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState('Employees');
  const [loading, setLoading] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/notifications/broadcast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, message, audience })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setMessage(''); setTitle('');
      onSent && onSent(data.item);
      alert('Notification sent');
    } catch (err) {
      alert(err.message || 'Failed to send');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={send} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 flex flex-col gap-2">
      <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">Send Notification</div>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title (optional)" className="rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" />
      <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Message to broadcast" rows={3} className="rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" />
      <div className="flex items-center gap-2">
        <label className="text-xs text-slate-600 dark:text-slate-300">Audience:</label>
        <select value={audience} onChange={e => setAudience(e.target.value)} className="rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-sm">
          <option value="Employees">Employees</option>
          <option value="All">All</option>
        </select>
      </div>
      <div className="flex justify-end">
        <button disabled={loading} className="btn-primary h-9 px-3">{loading ? 'Sending...' : 'Send to All'}</button>
      </div>
    </form>
  );
};

NotificationBroadcastBar.propTypes = {
  onSent: PropTypes.func
};
