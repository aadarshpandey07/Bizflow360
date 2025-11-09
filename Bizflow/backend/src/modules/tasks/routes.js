import express from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { Task } from './task.model.js';
import { User } from '../auth/user.model.js';

const router = express.Router();

function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(h.slice(7), process.env.JWT_SECRET || 'devsecret');
    next();
  } catch (e) { return res.status(401).json({ error: 'Invalid token' }); }
}

function managerOnly(req, res, next) {
  if (!['Manager', 'Admin'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  next();
}

// Upload setup
const uploadDir = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
try { fs.mkdirSync(uploadDir, { recursive: true }); } catch {}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ts = Date.now();
    const safeBase = (file.originalname || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${ts}_${safeBase}`);
  }
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image uploads are allowed'));
    }
    cb(null, true);
  }
});

router.post('/', auth, managerOnly, async (req, res) => {
  let { title, description, assignedToUserId, assignedToTeam, priority, startDate, dueDate, metricType, targetValue } = req.body;
  title = typeof title === 'string' ? title.trim() : title;
  if (!title || !metricType || targetValue == null) return res.status(400).json({ error: 'Missing required fields' });

  // Normalize numeric target value (accept numbers and numeric strings like "$1,000" or "85%")
  let tv = targetValue;
  if (typeof tv === 'string') {
    const cleaned = tv.replace(/,/g, '').replace(/[^0-9.+\-eE]/g, '');
    tv = cleaned.length ? Number(cleaned) : NaN;
  } else if (typeof tv !== 'number') {
    tv = Number(tv);
  }
  if (!Number.isFinite(tv)) return res.status(400).json({ error: 'Invalid targetValue. Provide a numeric value.' });

  const allowedMetric = ['Revenue', 'Quantity', 'Time', 'Quality'];
  if (!allowedMetric.includes(metricType)) return res.status(400).json({ error: 'Invalid metricType' });
  let assignedToUser = null;
  if (assignedToUserId) {
    const u = await User.findById(assignedToUserId);
    if (!u) return res.status(400).json({ error: 'Assigned user not found' });
    assignedToUser = u._id;
  }
  // Validate dates (optional)
  const sd = startDate ? new Date(startDate) : null;
  const dd = dueDate ? new Date(dueDate) : null;
  if (sd && dd && sd > dd) return res.status(400).json({ error: 'Start date must be before or equal to due date' });

  const task = await Task.create({
    title,
    description,
    assignedToUser,
    assignedToTeam: assignedToTeam || null,
    priority: priority || 'Medium',
    startDate: sd,
    dueDate: dd,
  metricType,
  targetValue: tv,
    createdBy: req.user.sub
  });
  res.status(201).json({ item: task });
});

router.get('/', auth, async (req, res) => {
  const q = {};
  if (['Manager', 'Admin'].includes(req.user.role)) {
    q.$or = [{ createdBy: req.user.sub }, { assignedToUser: req.user.sub }];
  } else {
    q.assignedToUser = req.user.sub;
  }
  const tasks = await Task.find(q)
    .sort({ createdAt: -1 })
    .limit(200)
  .populate('assignedToUser', 'name email')
  .populate('createdBy', 'name email')
  .populate('completedBy', 'name email');
  res.json({ items: tasks });
});

export const taskRouter = router;

// Helpers
async function loadTaskForUser(taskId, user) {
  const task = await Task.findById(taskId);
  if (!task) return { error: 'Task not found' };
  const isAssignee = task.assignedToUser?.toString() === user.sub;
  const isManager = ['Manager', 'Admin'].includes(user.role);
  if (!isAssignee && !isManager) return { error: 'Forbidden', status: 403 };
  return { task };
}

// Start a task (employee)
router.patch('/:id/start', auth, async (req, res) => {
  const { task, error, status } = await loadTaskForUser(req.params.id, req.user);
  if (error) return res.status(status || 404).json({ error });
  if (task.status !== 'Open') return res.status(400).json({ error: 'Task is not in Open state' });
  task.status = 'InProgress';
  task.startedAt = new Date();
  await task.save();
  res.json({ item: task });
});

// Complete a task (employee) with attachments
router.post('/:id/complete', auth, upload.array('files', 10), async (req, res) => {
  const { task, error, status } = await loadTaskForUser(req.params.id, req.user);
  if (error) return res.status(status || 404).json({ error });
  if (task.status === 'Done') return res.status(400).json({ error: 'Task already completed' });

  const { completionValue, remarks } = req.body || {};
  // Normalize completion numeric value similar to creation
  let av = completionValue;
  if (typeof av === 'string') {
    const cleaned = av.replace(/,/g, '').replace(/[^0-9.+\-eE]/g, '');
    av = cleaned.length ? Number(cleaned) : NaN;
  } else if (typeof av !== 'number') {
    av = Number(av);
  }
  if (!Number.isFinite(av)) return res.status(400).json({ error: 'Invalid completion value' });
  // Treat completion as percentage; only allow completion at 100%
  if (av !== 100) return res.status(400).json({ error: 'Completion percent must be 100 to mark task as completed' });

  const files = (req.files || []).map(f => ({
    filename: f.filename,
    originalname: f.originalname,
    mimetype: f.mimetype,
    size: f.size,
    url: `/uploads/${f.filename}`
  }));
  if (files.length < 1) return res.status(400).json({ error: 'At least one proof image is required to complete the task' });

  task.status = 'Done';
  task.completedAt = new Date();
  task.actualValue = av; // store completion percent
  task.completionRemarks = remarks || '';
  task.completedBy = req.user.sub;
  task.attachments = [...(task.attachments || []), ...files];
  await task.save();
  res.json({ item: task });
});

// Delete a task (manager/admin). Managers can delete only tasks they created; Admin can delete any.
router.delete('/:id', auth, managerOnly, async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const isAdmin = req.user.role === 'Admin';
  const isOwner = task.createdBy?.toString() === req.user.sub;
  if (!isAdmin && !isOwner) return res.status(403).json({ error: 'Forbidden' });

  // Best-effort cleanup of uploaded files
  try {
    (task.attachments || []).forEach(f => {
      if (f?.filename) {
        const p = path.join(uploadDir, f.filename);
        fs.existsSync(p) && fs.unlinkSync(p);
      }
    });
  } catch {}

  await task.deleteOne();
  res.json({ success: true });
});

// Error handler for this router (e.g., multer fileFilter errors)
// Ensures JSON responses instead of default HTML error pages
router.use((err, req, res, next) => {
  if (!err) return next();
  const msg = err.message || 'Request failed';
  const code = err.statusCode || 400;
  return res.status(code).json({ error: msg });
});
