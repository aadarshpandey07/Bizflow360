import React, { useState } from 'react';
import { TaskCreateForm } from './TaskCreateForm.jsx';
import { TaskList } from './TaskList.jsx';
import { ChatBar } from './ChatBar.jsx';
import { NotificationBroadcastBar } from './NotificationBroadcastBar.jsx';

export const DashboardPage = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Tasks</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Create and track tasks. KPI widgets removed per request.</p>
      </header>
  <NotificationBroadcastBar />
      <TaskCreateForm onCreated={() => setRefreshKey(k => k + 1)} />
      <TaskList refreshKey={refreshKey} />
  <ChatBar />
    </div>
  );
};
