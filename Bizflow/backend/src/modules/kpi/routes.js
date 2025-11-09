import express from 'express';
import { KPI } from './kpi.model.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

function auth(req, res, next) {
  const authH = req.headers.authorization;
  if (!authH?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(authH.slice(7), process.env.JWT_SECRET || 'devsecret');
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// List KPIs
router.get('/', auth, async (req, res) => {
  const list = await KPI.find().sort({ createdAt: -1 }).limit(200);
  res.json({ items: list });
});

// Create KPI (basic manual entry KPI)
router.post('/', auth, async (req, res) => {
  const { name, key, description, department, unit } = req.body;
  if (!name || !key) return res.status(400).json({ error: 'name and key required' });
  const existing = await KPI.findOne({ key });
  if (existing) return res.status(400).json({ error: 'key already exists' });
  const kpi = await KPI.create({ name, key, description, department, unit });
  res.status(201).json({ item: kpi });
});

export const kpiRouter = router;

