# BizFlow Backend (Scaffold)

This is a starting scaffold. Features to add:
- Auth & RBAC middleware
- KPI CRUD & computation
- Tasks & workflows
- File import/export (CSV/Excel/PDF)
- Scheduling (node-cron)
- Real-time notifications (socket.io)

Run:
1. Install deps: `npm install`
2. Copy `.env.example` to `.env` and adjust
3. Start dev: `npm run dev`

Structure (proposed):
```
src/
  server.js
  config/
  modules/
    auth/
    kpi/
    tasks/
    workflow/
    notifications/
    reports/
```
