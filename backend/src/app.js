import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import recordingsRoutes from './routes/recordingsRoutes.js';
import tasksRoutes from './routes/tasksRoutes.js';
import agentRoutes from './routes/agentRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

const allowedOrigins = new Set([
  'http://localhost:5173',
  'https://vox-ai-olive.vercel.app',
  ...String(env.corsOrigin || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked for origin: ${origin}`));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'VOX AI Backend is running',
    service: 'VOX AI API',
    status: 'healthy'
  });
});

app.use('/health', healthRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/recordings', recordingsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/auth', emailRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
