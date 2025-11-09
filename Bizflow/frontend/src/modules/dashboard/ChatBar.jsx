import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../lib/authStore.js';
import { API_BASE } from '../../lib/api.js';

export const ChatBar = () => {
  const { token, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [partners, setPartners] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const scroller = useRef(null);

  useEffect(() => {
    if (!open || !token) return;
    fetch(`${API_BASE}/chat/partners`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => setPartners(d.items || []))
      .catch(() => {});
  }, [open, token]);

  useEffect(() => {
    if (!open || !token || !active) return;
    const load = () => fetch(`${API_BASE}/chat/messages/${active}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => setMessages(d.items || [])).catch(()=>{});
    load();
    const id = setInterval(load, 2500);
    return () => clearInterval(id);
  }, [open, token, active]);

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [messages]);

  const activeUser = useMemo(() => partners.find(p => p._id === active), [partners, active]);

  const send = async (e) => {
    e.preventDefault(); if (!text.trim() || !active) return;
    const res = await fetch(`${API_BASE}/chat/messages/${active}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ body: text }) });
    const data = await res.json(); if (!res.ok) return alert(data.error || 'Failed');
    setText(''); setMessages(m => [...m, data.item]);
  };

  if (!user) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!open && (
        <button onClick={() => setOpen(true)} className="rounded-full h-12 w-12 bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg">💬</button>
      )}
      {open && (
        <div className="w-[320px] h-[420px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between p-3 border-b border-slate-200 dark:border-slate-700">
            <div className="font-semibold text-slate-800 dark:text-slate-100">Chat</div>
            <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-700">✕</button>
          </div>
          <div className="flex-1 flex">
            <aside className="w-28 border-r border-slate-200 dark:border-slate-700 overflow-auto">
              {partners.map(p => (
                <button key={p._id} onClick={() => setActive(p._id)} className={`block w-full text-left px-2 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 ${active===p._id?'bg-slate-100 dark:bg-slate-800':''}`}>
                  <div className="font-semibold truncate">{p.name || p.email}</div>
                  <div className="text-[10px] text-slate-500 truncate">{p.role}</div>
                </button>
              ))}
              {partners.length===0 && <div className="p-2 text-[11px] text-slate-400">No users</div>}
            </aside>
            <section className="flex-1 flex flex-col">
              <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">{activeUser ? (activeUser.name || activeUser.email) : 'Select a user'}</div>
              <div ref={scroller} className="flex-1 overflow-auto px-3 py-2 space-y-1">
                {messages.map(m => {
                  const mine = m.from === user.id || m.from?._id === user.id;
                  return (
                    <div key={m._id} className={`max-w-[80%] ${mine?'ml-auto':''}`}>
                      <div className={`px-2 py-1 rounded-md text-sm ${mine?'bg-blue-600 text-white':'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'}`}>{m.body}</div>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={send} className="p-2 flex items-center gap-2 border-t border-slate-200 dark:border-slate-700">
                <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message" className="flex-1 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm" />
                <button className="px-3 py-2 rounded-md bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm">Send</button>
              </form>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
