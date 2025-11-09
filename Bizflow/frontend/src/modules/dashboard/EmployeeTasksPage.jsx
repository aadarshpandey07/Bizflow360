import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../../lib/authStore.js';
import dayjs from 'dayjs';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ChatBar } from './ChatBar.jsx';
import { API_BASE } from '../../lib/api.js';
import jsPDF from 'jspdf';
import { NotificationsPanel } from './NotificationsPanel.jsx';

const StatusBadge = ({ status }) => {
  const style = {
    Open: 'bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-200',
    InProgress: 'bg-amber-100 text-amber-700 dark:bg-amber-600/20 dark:text-amber-300',
    Done: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-600/20 dark:text-emerald-300'
  };
  const label = status === 'Open' ? 'Pending' : status === 'Done' ? 'Completed' : 'In Progress';
  return <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${style[status] || style.Open}`}>{label}</span>;
};
StatusBadge.propTypes = { status: PropTypes.string };

export const EmployeeTasksPage = () => {
  const { token, user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completeFor, setCompleteFor] = useState(null); // task id
  const [form, setForm] = useState({ completionValue: '', remarks: '', files: [] });
  const [tab, setTab] = useState('active'); // 'active' | 'history'
  const MANAGER_NOTE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_MANAGER_NOTE) ||
    'Manager Note: Great job completing your assignment. This report summarizes the key details of the task you accomplished. Keep up the good work and continue to follow the same standards for future tasks.';

  const load = () => {
    setLoading(true); setError(null);
  fetch(`${API_BASE}/tasks`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setItems(d.items || []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (token && user) load(); }, [token, user?.id]);

  // Build weekly completion data (Mon-Sun of current week)
  const weeklyData = useMemo(() => {
    const today = dayjs().startOf('day');
    const startOfWeek = today.subtract((today.day() + 6) % 7, 'day'); // Monday as start
    const days = Array.from({ length: 7 }, (_, i) => startOfWeek.add(i, 'day'));
    const done = (items || []).filter(t => t.status === 'Done' && t.completedAt);
    const counts = days.map(d => {
      const key = d.format('YYYY-MM-DD');
      const total = done.reduce((acc, t) => acc + (dayjs(t.completedAt).format('YYYY-MM-DD') === key ? 1 : 0), 0);
      return { day: d.format('ddd'), count: total };
    });
    return counts;
  }, [items]);

  const activeItems = useMemo(() => (items || []).filter(t => t.status !== 'Done'), [items]);
  const historyItems = useMemo(() => (items || []).filter(t => t.status === 'Done'), [items]);

  const downloadReport = (t) => {
    const doc = new jsPDF({ unit: 'pt' });
    let y = 40;
    doc.setFontSize(16);
    doc.text('Task Completion Report', 40, y); y += 24;
    doc.setFontSize(11);
    const lines = [
      `Employee: ${user?.name || user?.email || ''}`,
      `Task Title: ${t.title || ''}`,
      `Assigned By: ${t.createdBy?.name || t.createdBy?.email || 'Manager'}`,
      `Priority: ${t.priority || ''}`,
      t.startDate ? `Start Date: ${dayjs(t.startDate).format('DD MMM YYYY')}` : null,
      t.dueDate ? `Due Date: ${dayjs(t.dueDate).format('DD MMM YYYY')}` : null,
      t.completedAt ? `Completed At: ${dayjs(t.completedAt).format('DD MMM YYYY, HH:mm')}` : null,
      `Completion: ${t.actualValue != null ? t.actualValue : 100}%`,
      t.description ? `Description: ${t.description}` : null,
      t.completionRemarks ? `Employee Remarks: ${t.completionRemarks}` : null,
    ].filter(Boolean);
    lines.forEach(l => { doc.text(l, 40, y); y += 18; });
    y += 8;
    doc.setFont(undefined, 'bold');
    doc.text('Manager Message', 40, y); y += 16;
    doc.setFont(undefined, 'normal');
    const wrapped = doc.splitTextToSize(MANAGER_NOTE, 515);
    wrapped.forEach(w => { doc.text(w, 40, y); y += 16; });
    const safeTitle = (t.title || 'task').replace(/[^a-z0-9\-_]+/gi, '_');
    doc.save(`${safeTitle}_report.pdf`);
  };

  const startTask = async (id) => {
  const res = await fetch(`${API_BASE}/tasks/${id}/start`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    if (!res.ok) return alert(data.error || 'Failed to start');
    load();
  };

  const openComplete = (id) => { setCompleteFor(id); setForm({ completionValue: '', remarks: '', files: [] }); };
  const onFile = (e) => setForm({ ...form, files: Array.from(e.target.files || []) });

  const submitComplete = async (e) => {
    e.preventDefault();
    const id = completeFor; if (!id) return;
    const fd = new FormData();
    fd.append('completionValue', form.completionValue);
    fd.append('remarks', form.remarks);
    (form.files || []).forEach(f => fd.append('files', f));
  const res = await fetch(`${API_BASE}/tasks/${id}/complete`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
    const data = await res.json();
    if (!res.ok) return alert(data.error || 'Failed to complete');
    setCompleteFor(null);
    load();
  };

  if (!user || user.role !== 'Employee') return (
    <div className="max-w-4xl mx-auto p-6 text-slate-600 dark:text-slate-300">This page is for Employees.</div>
  );

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">My Tasks</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">View your assigned tasks and update status.</p>
        <div className="mt-4 inline-flex rounded-lg border border-slate-300 dark:border-slate-600 overflow-hidden">
          <button className={`px-4 py-1.5 text-sm ${tab==='active' ? 'bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'}`} onClick={() => setTab('active')}>Active</button>
          <button className={`px-4 py-1.5 text-sm ${tab==='history' ? 'bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'}`} onClick={() => setTab('history')}>My History</button>
        </div>
      </div>
      {loading && <div className="text-slate-500">Loading...</div>}
      {error && <div className="text-red-600 text-sm">{error}</div>}

      {tab === 'active' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeItems.map(t => (
          <div key={t._id} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 flex flex-col gap-3 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 truncate">{t.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Assigned by: {t.createdBy?.name || t.createdBy?.email || 'Manager'}</p>
              </div>
              <StatusBadge status={t.status} />
            </div>
            {t.description && <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{t.description}</p>}
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-2">
              <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700/50">Target: 100% Completion</span>
              {t.dueDate && <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700/50">Due {new Date(t.dueDate).toLocaleDateString()}</span>}
            </div>
            <div className="space-y-2">
              {t.status === 'Open' && (
                <button className="btn-primary h-9 px-3 w-full" onClick={() => startTask(t._id)}>Start Task</button>
              )}
              {t.status === 'InProgress' && (
                <div className="space-y-2">
                  <input type="text" placeholder="Completion percent (must be 100%)" value={form.completionValue && completeFor===t._id ? form.completionValue : ''}
                         onChange={e => { setCompleteFor(t._id); setForm({ ...form, completionValue: e.target.value }); }}
                         className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm" />
                  <textarea placeholder="Remarks/Notes" value={form.remarks && completeFor===t._id ? form.remarks : ''}
                            onChange={e => { setCompleteFor(t._id); setForm({ ...form, remarks: e.target.value }); }}
                            rows={2} className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm" />
                  <input type="file" accept="image/*" multiple onChange={e => { setCompleteFor(t._id); setForm({ ...form, files: Array.from(e.target.files || []) }); }} className="block w-full text-sm text-slate-600 dark:text-slate-300" />
                  <button className="btn-secondary h-9 px-3 w-full" onClick={(e) => { e.preventDefault(); openComplete(t._id); }}>
                    Mark as Completed
                  </button>
                </div>
              )}
            </div>
          </div>
          ))}
          {activeItems.length === 0 && !loading && <div className="text-sm text-slate-500">No active tasks.</div>}
        </div>
      )}

      {tab === 'history' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {historyItems.map(t => (
            <div key={t._id} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 flex flex-col gap-3 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 truncate">{t.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Assigned by: {t.createdBy?.name || t.createdBy?.email || 'Manager'}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              {t.description && <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{t.description}</p>}
              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-2">
                <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700/50">Completed: {t.completedAt ? dayjs(t.completedAt).format('DD MMM') : '-'}</span>
                <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700/50">Completion: {t.actualValue != null ? t.actualValue : 100}%</span>
              </div>
              <div className="flex justify-end">
                <button className="btn-secondary h-9 px-3" onClick={() => downloadReport(t)}>Download Report</button>
              </div>
            </div>
          ))}
          {historyItems.length === 0 && !loading && <div className="text-sm text-slate-500">No completed tasks yet.</div>}
        </div>
      )}

  {completeFor && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-4">
            <h3 className="text-lg font-semibold">Submit Completion</h3>
            <form onSubmit={submitComplete} className="space-y-3">
  <input type="text" required placeholder="Completion percent (enter 100%)" value={form.completionValue} onChange={e => setForm({ ...form, completionValue: e.target.value })} className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm" />
      <textarea placeholder="Remarks/Notes" value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} rows={3} className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm" />
  <input type="file" accept="image/*" multiple onChange={onFile} className="block w-full text-sm text-slate-600 dark:text-slate-300" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="h-9 px-4 rounded-md border border-slate-300 dark:border-slate-600" onClick={() => setCompleteFor(null)}>Cancel</button>
                <button type="submit" className="btn-primary h-9 px-4">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
  {/* Weekly completions chart */}
      <div className="mt-8">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Tasks completed this week</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">Mon–Sun</span>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={weeklyData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'currentColor' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} width={24} tick={{ fontSize: 12, fill: 'currentColor' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(148,163,184,0.15)' }} contentStyle={{ fontSize: 12 }} />
                <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
  <ChatBar />
  <NotificationsPanel />
  </div>
  );
};
