import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import recordingsRoutes from './routes/recordingsRoutes.js';
import tasksRoutes from './routes/tasksRoutes.js';
import agentRoutes from './routes/agentRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/health', healthRoutes);
app.use('/api/recordings', recordingsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/agent', agentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
