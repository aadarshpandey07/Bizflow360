import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../../lib/authStore.js';

export const TaskCreateForm = ({ onCreated }) => {
  const { token, user } = useAuth();
  const [form, setForm] = useState({ title: '', description: '', assignedToUserId: '', assignedToTeam: '', priority: 'Medium', startDate: '', dueDate: '', metricType: 'Quality', targetValue: '100' });
  const [employees, setEmployees] = useState([]);
  useEffect(() => {
    if (!token || !['Manager','Admin'].includes(user?.role)) return;
    fetch('/api/auth/users?role=Employee', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setEmployees(d.items || []))
      .catch(() => {});
  }, [token, user?.role]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const update = e => setForm({ ...form, [e.target.name]: e.target.value });

  if (!['Manager','Admin'].includes(user?.role)) return null;

  const submit = async e => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      // Force Completion Percent model: always send 100% target with a valid metricType
      const payload = { ...form, metricType: 'Quality', targetValue: 100 };
      const res = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      onCreated && onCreated(data.item);
  setForm({ title: '', description: '', assignedToUserId: '', assignedToTeam: '', priority: 'Medium', startDate: '', dueDate: '', metricType: 'Quality', targetValue: '100' });
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4 bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow">
      <div className="flex items-center justify-between"><h3 className="font-semibold text-slate-800 dark:text-slate-100">Assign Task</h3></div>
      {error && <div className="text-sm text-red-600">{error}</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="title" value={form.title} onChange={update} required placeholder="Title" className="px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm" />
        <select name="priority" value={form.priority} onChange={update} className="px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm">
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <textarea name="description" value={form.description} onChange={update} placeholder="Description" rows={2} className="col-span-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm" />
  <select name="assignedToUserId" value={form.assignedToUserId} onChange={update} className="px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm">
          <option value="">-- Unassigned --</option>
          {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.name || emp.email}</option>)}
        </select>
        <input name="assignedToTeam" value={form.assignedToTeam} onChange={update} placeholder="Team (optional)" className="px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm" />
        <input type="date" name="startDate" value={form.startDate} onChange={update} className="px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm" />
        <input type="date" name="dueDate" value={form.dueDate} onChange={update} className="px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm" />
        {/* Fixed Completion Percent (target 100%). Hidden inputs to keep payload consistent */}
        <input type="hidden" name="metricType" value={form.metricType} />
        <input type="hidden" name="targetValue" value={form.targetValue} />
        <div className="px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm flex items-center justify-between">
          <span className="text-slate-600 dark:text-slate-300">Completion Percent (target)</span>
          <span className="font-semibold text-slate-800 dark:text-slate-100">100%</span>
        </div>
      </div>
      <button disabled={loading} className="btn-primary h-10 px-5 font-medium">{loading ? 'Saving...' : 'Create Task'}</button>
    </form>
  );
};

TaskCreateForm.propTypes = {
  onCreated: PropTypes.func
};
