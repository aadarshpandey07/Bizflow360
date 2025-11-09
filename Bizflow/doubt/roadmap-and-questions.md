# BizFlow360 Roadmap & Questions

## Current Auth Status
- Backend: /api/auth/register issues JWT + user (email, role, name). /api/auth/login returns token. /api/auth/me protected.
- Frontend: Login & SignUp pages call API. Token stored in localStorage (key: bf_token). ProtectedRoute guards /dashboard.
- Error you saw (500 on /api/auth/register) likely due to: missing JWT_SECRET in real .env (not .env.example), invalid JSON body, or duplicate email.

## Immediate Debug Checklist
1. Ensure backend has a real `.env` file (NOT just .env.example) with:
   - PORT=5000
   - MONGO_URI=your_connection_string
   - JWT_SECRET=strong_secret
   - JWT_EXPIRES=8h
   - CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:5176
2. Restart backend after creating `.env`.
3. In browser Network tab inspect /api/auth/register response JSON (copy error message) – paste back if still failing.
4. Confirm Mongo saved user: open MongoDB Compass, check selected database users collection.

## Planned Next Features (Proposed Order)
1. Auth Enhancements: logout UI, user menu, password reset (forgot + reset), email uniqueness validation UX.
2. Layout: Authenticated shell (sidebar + top bar) separate from public header.
3. KPI Module UI: KPI list, create form, basic charts (using Recharts) pulling mock data.
4. Task Management: CRUD tasks, assign to users, due dates, status.
5. Workflow Builder (phase 1): Define simple linear workflow steps with status transitions.
6. Notifications: In-app notification center (polling first, then socket.io real-time).
7. Reporting & Export: Basic KPI export to CSV/XLSX, PDF generation for a single KPI report.
8. Scheduling: node-cron jobs for daily summary emails (placeholder log first).
9. Settings / Profile: Change name, password, theme preference persisted to DB.
10. Admin Panel: User management (list, promote/demote roles), audit logs.

## Data Model Extensions (Planned)
- Task: { title, description, assignee, status, dueDate, createdBy }
- Workflow: { name, steps[], status, createdBy }
- Notification: { userId, type, message, read, createdAt }
- KPI Record: { kpiId, value, period, tags }
- AuditLog: { actorId, action, entity, entityId, meta, createdAt }

## Questions for You
1. Priority: Which module do you want immediately after auth (KPI UI vs Tasks)?
KPI
2. Roles: Should non-admins be able to self-select Manager/Admin during signup or restrict to Employee always? (Currently selectable.)
no,only admin
3. Password Reset: Should we implement email sending now or just a token endpoint returning link in console? (Need mail provider to send emails.)
email sending
4. KPI Types: Do you need different calculation formulas (sum, average, ratio) or just manual entry for now?
normal entry
5. Workflow Complexity: Start with linear steps or need branching/conditions early?
i dont know
6. Notifications: Email + in-app or only in-app first?
only in app 
7. Theming: Persist theme in DB on toggle or keep local only for now?
local only for now
8. Multi-Tenancy: Will multiple companies/organizations use same deployment? (Would need org/companyId field.)
9. File Imports: Priority format first (CSV, Excel) for KPI bulk upload?
yes
10. Deployment Target: Planning to host on Render, Railway, Vercel + Atlas, or something else? (Impacts env + build steps.)

## Technical Todo (Short-Term)
- [ ] Extract auth middleware to separate file.
- [ ] Add rate limiting to auth routes.
- [ ] Add index on createdAt for users.
- [ ] Add unified response helper.
- [ ] Implement logout button & user dropdown.
- [ ] Replace custom auth hook with Zustand store for scalability.
- [ ] Add favicon to remove 404.

## How You Can Respond
Please answer the questions in the Questions for You section so I can align the next implementation steps accurately.

---
Update this file anytime to adjust priorities.
