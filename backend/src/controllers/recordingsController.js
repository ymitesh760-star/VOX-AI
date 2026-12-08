import fs from 'fs';
import path from 'path';
import { store } from '../utils/store.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  transcribeAudio,
  summarizeTranscript,
  extractActionItems,
  validateTranscript
} from '../services/aiService.js';

export function uploadRecording(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('No audio file uploaded. Use field name "audio".', 400);
    }

    const title =
      (req.body?.title && String(req.body.title).trim()) ||
      req.file.originalname.replace(/\.[^/.]+$/, '');

    const recording = {
      id: `rec-${Date.now()}`,
      title,
      fileName: req.file.originalname,
      storedFileName: req.file.filename,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      duration: req.body?.duration || '00:00',
      status: 'Uploaded',
      isDemo: true,
      createdAt: new Date().toISOString(),
      transcript: [],
      summary: null
    };

    store.recordings.unshift(recording);

    return res.status(201).json({
      success: true,
      message: 'Audio file uploaded successfully.',
      data: recording
    });
  } catch (err) {
    return next(err);
  }
}

export function listRecordings(_req, res) {
  return res.json({
    success: true,
    count: store.recordings.length,
    data: store.recordings
  });
}

export function getRecordingById(req, res, next) {
  const recording = store.recordings.find((r) => r.id === req.params.id);
  if (!recording) {
    return next(new AppError(`Recording not found: ${req.params.id}`, 404));
  }
  return res.json({ success: true, data: recording });
}

export function deleteRecording(req, res, next) {
  const idx = store.recordings.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    return next(new AppError(`Recording not found: ${req.params.id}`, 404));
  }

  const [removed] = store.recordings.splice(idx, 1);
  if (removed.storedFileName) {
    const filePath = path.join(env.uploadsDir, removed.storedFileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  return res.json({
    success: true,
    message: 'Recording deleted successfully.',
    data: { id: removed.id }
  });
}

export async function transcribeRecording(req, res, next) {
  try {
    const recording = store.recordings.find((r) => r.id === req.params.id);
    if (!recording) {
      throw new AppError(`Recording not found: ${req.params.id}`, 404);
    }

    const result = await transcribeAudio(recording);
    const validation = await validateTranscript(result.segments);

    recording.transcript = result.segments;
    recording.status = 'Transcribed';

    return res.json({
      success: true,
      isDemo: result.isDemo,
      provider: result.provider,
      validation,
      data: recording.transcript
    });
  } catch (err) {
    return next(err);
  }
}

export function getTranscript(req, res, next) {
  const recording = store.recordings.find((r) => r.id === req.params.id);
  if (!recording) {
    return next(new AppError(`Recording not found: ${req.params.id}`, 404));
  }
  return res.json({
    success: true,
    isDemo: recording.isDemo,
    data: recording.transcript
  });
}

export async function summarizeRecording(req, res, next) {
  try {
    const recording = store.recordings.find((r) => r.id === req.params.id);
    if (!recording) {
      throw new AppError(`Recording not found: ${req.params.id}`, 404);
    }

    const summary = await summarizeTranscript(recording);
    recording.summary = summary;
    recording.status = 'Processed';

    return res.json({
      success: true,
      isDemo: summary.isDemo,
      provider: summary.provider,
      data: summary
    });
  } catch (err) {
    return next(err);
  }
}

export function getSummary(req, res, next) {
  const recording = store.recordings.find((r) => r.id === req.params.id);
  if (!recording) {
    return next(new AppError(`Recording not found: ${req.params.id}`, 404));
  }
  return res.json({
    success: true,
    isDemo: recording.isDemo,
    data: recording.summary
  });
}

export async function extractTasksFromRecording(req, res, next) {
  try {
    const recording = store.recordings.find((r) => r.id === req.params.id);
    if (!recording) {
      throw new AppError(`Recording not found: ${req.params.id}`, 404);
    }

    const result = await extractActionItems(recording);
    const existingTitles = new Set(
      store.tasks
        .filter((t) => t.recordingId === recording.id)
        .map((t) => t.title.toLowerCase())
    );

    const createdTasks = result.actions
      .filter((act) => act.title && !existingTitles.has(String(act.title).toLowerCase()))
      .map((act, i) => ({
        id: `task-${Date.now()}-${i}`,
        title: String(act.title).trim(),
        description: act.description ? String(act.description).trim() : '',
        assignedTo: act.assignedTo || 'Unassigned',
        deadline: act.deadline || 'Not specified',
        priority: ['High', 'Medium', 'Low'].includes(act.priority) ? act.priority : 'Medium',
        status: 'Pending',
        recordingId: recording.id,
        createdAt: new Date().toISOString(),
        isDemo: result.isDemo
      }));

    if (createdTasks.length > 0) {
      store.tasks.unshift(...createdTasks);
    }

    return res.status(201).json({
      success: true,
      isDemo: result.isDemo,
      provider: result.provider,
      data: createdTasks
    });
  } catch (err) {
    return next(err);
  }
}
