import express from 'express';
import jwt from 'jsonwebtoken';
import { Message } from './message.model.js';
import { User } from '../auth/user.model.js';

const router = express.Router();

function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(h.slice(7), process.env.JWT_SECRET || 'devsecret');
    next();
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
}

// List potential chat partners (same org if present)
router.get('/partners', auth, async (req, res) => {
  const me = await User.findById(req.user.sub).select('organization');
  const q = {};
  if (me?.organization) q.organization = me.organization;
  q._id = { $ne: req.user.sub };
  const users = await User.find(q).select('name email role');
  res.json({ items: users });
});

// Fetch conversation with a user
router.get('/messages/:userId', auth, async (req, res) => {
  const other = req.params.userId;
  const me = req.user.sub;
  const msgs = await Message.find({ $or: [ { from: me, to: other }, { from: other, to: me } ] })
    .sort({ createdAt: 1 })
    .limit(200);
  res.json({ items: msgs });
});

// Send a message
router.post('/messages/:userId', auth, async (req, res) => {
  const other = req.params.userId;
  const me = req.user.sub;
  const body = (req.body?.body || '').trim();
  if (!body) return res.status(400).json({ error: 'Message required' });
  const exists = await User.findById(other).select('_id');
  if (!exists) return res.status(404).json({ error: 'User not found' });
  const msg = await Message.create({ from: me, to: other, body });
  res.status(201).json({ item: msg });
});

export const chatRouter = router;
