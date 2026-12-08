import { Router } from 'express';
import { env } from '../config/env.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'vox-ai-backend',
    aiProvider: env.aiProvider,
    timestamp: new Date().toISOString()
  });
});

export default router;
