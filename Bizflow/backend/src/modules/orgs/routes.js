import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Organization } from './org.model.js';
import { User } from '../auth/user.model.js';

function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(h.slice(7), process.env.JWT_SECRET || 'devsecret');
    next();
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
}

export const orgRouter = express.Router();

function generateCode() {
  // 11-char code in groups (e.g., ABC-123-XYZ) derived from random bytes
  const b = crypto.randomBytes(8).toString('base64url').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const s = b.slice(0, 3) + '-' + b.slice(3, 6) + '-' + b.slice(6, 9);
  return s;
}

// Create an organization, returns unique code
orgRouter.post('/create', auth, async (req, res) => {
  let { name } = req.body || {};
  name = (name || '').trim();
  if (!name) return res.status(400).json({ error: 'Organization name required' });
  for (let i = 0; i < 10; i++) {
    try {
      const code = generateCode();
      const org = await Organization.create({ name, code, createdBy: req.user.sub });
      return res.status(201).json({ item: { id: org._id, name: org.name, code: org.code } });
    } catch (e) {
      // Duplicate key (code) - retry
      if (e && e.code === 11000) continue;
      throw e;
    }
  }
  return res.status(500).json({ error: 'Could not generate unique code. Please try again.' });
});

// Public create (no auth). createdBy left empty
orgRouter.post('/create-public', async (req, res) => {
  let { name } = req.body || {};
  name = (name || '').trim();
  if (!name) return res.status(400).json({ error: 'Organization name required' });
  for (let i = 0; i < 10; i++) {
    try {
      const code = generateCode();
      const org = await Organization.create({ name, code });
      return res.status(201).json({ item: { id: org._id, name: org.name, code: org.code } });
    } catch (e) {
      if (e && e.code === 11000) continue;
      throw e;
    }
  }
  return res.status(500).json({ error: 'Could not generate unique code. Please try again.' });
});

// Join org by code; updates user's org
orgRouter.post('/join', auth, async (req, res) => {
  const { code } = req.body || {};
  if (!code) return res.status(400).json({ error: 'Code required' });
  const org = await Organization.findOne({ code: String(code).trim().toUpperCase() });
  if (!org) return res.status(404).json({ error: 'Invalid code' });
  await User.findByIdAndUpdate(req.user.sub, { organization: org._id });
  res.json({ item: { id: org._id, name: org.name, code: org.code } });
});

// Lookup org by code (no auth, for pre-join UX)
orgRouter.get('/lookup/:code', async (req, res) => {
  const org = await Organization.findOne({ code: String(req.params.code).trim().toUpperCase() }).select('name code');
  if (!org) return res.status(404).json({ error: 'Not found' });
  res.json({ item: org });
});
