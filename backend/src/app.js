import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { getDatabaseStatus } from './config/database.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { adminRouter } from './routes/adminRoutes.js';

function parseAllowedOrigins(rawOrigin = process.env.CLIENT_ORIGIN) {
  const parsed = (rawOrigin || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : ['http://localhost:5173'];
}

export const app = express();
app.disable('x-powered-by');
app.use(
  cors({
    origin: parseAllowedOrigins(),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '20kb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again later.' },
});

app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  const db = getDatabaseStatus();
  res.status(db.isConnected ? 200 : 503).json({
    status: db.isConnected ? 'ok' : 'degraded',
    service: 'airvault-api',
    database: db.status,
  });
});

app.use('/api/auth', createAuthRouter({ authLimiter }));
app.use('/api/admin', adminRouter);
app.use((_req, res) => res.status(404).json({ message: 'Route not found.' }));

app.use((error, _req, res, _next) => {
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request payload is too large.' });
  }
  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid request data.' });
  }
  console.error(error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});
