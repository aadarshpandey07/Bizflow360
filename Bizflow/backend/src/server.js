import 'dotenv/config';
import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import fs from 'fs';
import { authRouter } from './modules/auth/routes.js';
import { kpiRouter } from './modules/kpi/routes.js';
import { taskRouter } from './modules/tasks/routes.js';
import { chatRouter } from './modules/chat/routes.js';
import { orgRouter } from './modules/orgs/routes.js';
import { notificationsRouter } from './modules/notifications/routes.js';

const app = express();
// CORS setup using env (comma separated) or *
const corsOrigins = (process.env.CORS_ORIGINS || '*')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);
app.use(cors({
  origin: corsOrigins.includes('*') ? '*' : corsOrigins,
  credentials: true
}));
app.use(helmet());
app.use(express.json());
app.use(morgan('dev'));
// Static for uploads
const uploadDir = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
try { fs.mkdirSync(uploadDir, { recursive: true }); } catch {}
app.use('/uploads', express.static(uploadDir));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/kpis', kpiRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/chat', chatRouter);
app.use('/api/orgs', orgRouter);
app.use('/api/notifications', notificationsRouter);

// 404 handler for API
app.use('/api', (req, res, next) => {
  if (!res.headersSent) return res.status(404).json({ error: 'Not found' });
  next();
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err); // keep stack in server logs
  if (res.headersSent) return;
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Server error' });
});

let PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bizflow_dev';

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected');
  const server = createServer(app);
    const io = new SocketIOServer(server, {
      path: '/ws',
      cors: { origin: '*'}
    });

    io.on('connection', (socket) => {
      console.log('Socket connected', socket.id);
      socket.emit('welcome', { ts: Date.now() });
    });

    const startListening = (port) => server.listen(port, () => {
      const addr = server.address();
      const actualPort = typeof addr === 'string' ? addr : addr?.port;
      console.log(`API listening on :${actualPort}`);
    });
    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        console.warn(`Port ${PORT} in use, retrying on a random port...`);
        PORT = 0; // random available port
        startListening(PORT);
      } else {
        throw err;
      }
    });
    startListening(PORT);
  } catch (err) {
    console.error('Startup error', err);
    process.exit(1);
  }
}

start();
