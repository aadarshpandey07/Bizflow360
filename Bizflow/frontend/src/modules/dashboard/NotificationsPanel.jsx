import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { useAuth } from '../../lib/authStore.js';
import { API_BASE } from '../../lib/api.js';

export const NotificationsPanel = () => {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetch(`${API_BASE}/notifications`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setItems(d.items || []))
      .finally(() => setLoading(false));
  }, [token, open]);

  return (
    <div className="fixed bottom-20 right-4 z-30">
      {!open && (
        <button onClick={() => setOpen(true)} className="h-10 px-3 rounded-lg bg-amber-500 text-white shadow">Notifications</button>
      )}
      {open && (
        <div className="w-[320px] max-h-[420px] overflow-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl">
          <div className="flex items-center justify-between p-3 border-b border-slate-200 dark:border-slate-700">
            <div className="font-semibold">Notifications</div>
            <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-700">✕</button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading && <div className="p-3 text-sm text-slate-500">Loading...</div>}
            {!loading && items.length === 0 && <div className="p-3 text-sm text-slate-500">No notifications</div>}
            {items.map(n => (
              <div key={n._id} className="p-3">
                {n.title && <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">{n.title}</div>}
                <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{n.message}</div>
                <div className="text-[11px] text-slate-400 mt-1">{dayjs(n.createdAt).format('DD MMM, HH:mm')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
