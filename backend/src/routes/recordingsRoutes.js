import { Router } from 'express';
import { uploadAudio } from '../middleware/uploadMiddleware.js';
import {
  processAudioStateless,
  uploadRecording,
  listRecordings,
  getRecordingById,
  deleteRecording,
  transcribeRecording,
  getTranscript,
  summarizeRecording,
  getSummary,
  extractTasksFromRecording
} from '../controllers/recordingsController.js';

const router = Router();

router.post('/process', uploadAudio.single('audio'), processAudioStateless);
router.post('/upload', uploadAudio.single('audio'), uploadRecording);
router.get('/', listRecordings);
router.get('/:id', getRecordingById);
router.delete('/:id', deleteRecording);

router.post('/:id/transcribe', transcribeRecording);
router.get('/:id/transcript', getTranscript);
router.post('/:id/summarize', summarizeRecording);
router.get('/:id/summary', getSummary);
router.post('/:id/extract-tasks', extractTasksFromRecording);

export default router;
