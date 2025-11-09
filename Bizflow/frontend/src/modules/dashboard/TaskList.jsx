import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../../lib/authStore.js';

const StatusBadge = ({ status }) => {
  const cls = status === 'Done'
    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-600/20 dark:text-emerald-300'
    : status === 'InProgress'
    ? 'bg-amber-100 text-amber-700 dark:bg-amber-600/20 dark:text-amber-300'
    : 'bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-200';
  const label = status === 'Open' ? 'Pending' : status === 'Done' ? 'Completed' : 'In Progress';
  return <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${cls}`}>{label}</span>;
};
StatusBadge.propTypes = { status: PropTypes.string };

export const TaskList = ({ refreshKey }) => {
  const { token, user } = useAuth();
  const isManager = ['Manager', 'Admin'].includes(user?.role);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    fetch('/api/tasks', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setItems(d.items || []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    const doLoad = async () => { if (active) load(); };
    doLoad();
    return () => { active = false; };
  }, [token, refreshKey]);

  const onDelete = async (id) => {
    if (!isManager) return;
    const ok = window.confirm('Delete this task? This cannot be undone.');
    if (!ok) return;
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    if (!res.ok) return alert(data.error || 'Failed to delete');
    load();
  };

  if (loading) return <div className="text-sm text-slate-500">Loading tasks...</div>;
  if (error) return <div className="text-sm text-red-600">{error}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Tasks</h3>
        {isManager && <button onClick={load} className="text-xs px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300">Refresh</button>}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map(t => (
          <div key={t._id} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 flex flex-col gap-2 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h4 className="font-medium text-slate-800 dark:text-slate-100 leading-snug truncate">{t.title}</h4>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap gap-2">
                  {t.assignedToUser && <span>Assigned to: {t.assignedToUser.name || t.assignedToUser.email}</span>}
                  <span>Priority: {t.priority}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge status={t.status} />
                {isManager && <button onClick={() => onDelete(t._id)} className="text-[11px] text-red-600 dark:text-red-400 hover:underline">Delete</button>}
              </div>
            </div>
            {t.description && <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3">{t.description}</p>}
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {t.metricType && <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700/50">Target: 100% Completion</span>}
              {t.dueDate && <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700/50">Due {new Date(t.dueDate).toLocaleDateString()}</span>}
              {t.actualValue != null && <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700/50">Completion: {t.actualValue}%</span>}
            </div>
            {t.status === 'Done' && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex flex-col gap-1">
                <span>Completed by: {t.completedBy?.name || t.completedBy?.email || 'Employee'}</span>
                {Array.isArray(t.attachments) && t.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {t.attachments.map((f, idx) => (
                      <a key={idx} href={f.url} target="_blank" rel="noreferrer" className="underline hover:text-slate-700 dark:hover:text-slate-200">Proof {idx+1}</a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && <div className="text-sm text-slate-500">No tasks yet.</div>}
      </div>
    </div>
  );
};

TaskList.propTypes = {
  refreshKey: PropTypes.number
};
