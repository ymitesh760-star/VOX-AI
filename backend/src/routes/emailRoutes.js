import { Router } from 'express';
import { env } from '../config/env.js';
import { sendWelcomeEmailIfFirstLogin } from '../services/emailService.js';

const router = Router();

router.post('/welcome', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token || !env.supabaseUrl) {
      return res.json({ success: true, sent: false, reason: 'Missing auth token or SUPABASE_URL.' });
    }

    const userRes = await fetch(`${env.supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!userRes.ok) {
      return res.status(401).json({ success: false, error: 'Invalid Supabase session.' });
    }

    const user = await userRes.json();
    const result = await sendWelcomeEmailIfFirstLogin(user);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('[Welcome Email Route Error]', err.message);
    return res.json({ success: true, sent: false, reason: 'Email delivery failed gracefully.' });
  }
});

export default router;
