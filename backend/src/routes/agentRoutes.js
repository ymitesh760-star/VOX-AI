import { Router } from 'express';
import { processVoiceCommand } from '../services/voiceAgentService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

router.post('/command', async (req, res, next) => {
  try {
    const { command, confirmed = false, pendingTool = null } = req.body || {};
    const result = await processVoiceCommand(command, confirmed, pendingTool);
    if (!result.ok) {
      return next(new AppError(result.error || 'Voice command failed.', 400));
    }
    return res.json({ success: true, ...result });
  } catch (err) {
    return next(err);
  }
});

export default router;
