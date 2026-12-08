import fs from 'fs';
import path from 'path';
import Groq, { toFile } from 'groq-sdk';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { preprocessAudioForGroq, cleanupChunks } from '../utils/audioPreprocessor.js';

function getGroqClient() {
  if (!env.groqApiKey) {
    throw new AppError(
      'GROQ_API_KEY is missing in backend/.env. Set GROQ_API_KEY or use AI_PROVIDER=demo.',
      503
    );
  }
  return new Groq({ apiKey: env.groqApiKey, timeout: 60000, maxRetries: 2 });
}

function handleGroqError(err) {
  if (err instanceof AppError) throw err;
  console.error('[Groq API Error]', err?.status || err?.name, err?.message);
  if (err?.status === 429) {
    throw new AppError('Groq API rate limit exceeded. Please retry shortly.', 429);
  }
  if (err?.status === 401 || err?.status === 403) {
    throw new AppError('Groq API authentication failed. Check GROQ_API_KEY in backend/.env.', err.status);
  }
  if (err?.message === 'Connection error.' || err?.name === 'APIConnectionError') {
    throw new AppError(
      'Unable to reach Groq AI API from the backend. Check your internet connection and GROQ_API_KEY.',
      502
    );
  }
  throw new AppError(err?.message || 'Groq AI processing failed.', err?.status || 502);
}

export async function transcribeAudio(recording) {
  if (env.aiProvider !== 'groq') {
    return {
      provider: 'demo-adapter',
      isDemo: true,
      note: 'Demo transcript generated locally. Set AI_PROVIDER=groq and GROQ_API_KEY in backend/.env for live Whisper transcription.',
      segments: [
        {
          id: 't1',
          time: '00:00',
          speaker: 'Speaker 1',
          text: `Demo transcription for "${recording.title}" (${recording.fileName}).`
        },
        {
          id: 't2',
          time: '00:25',
          speaker: 'Speaker 2',
          text: 'Please review the action items and confirm any missing deadlines or owners.'
        }
      ]
    };
  }

  let chunks = [];
  try {
    const groq = getGroqClient();
    const filePath = recording.storedFileName
      ? path.join(env.uploadsDir, recording.storedFileName)
      : null;

    if (!filePath || !fs.existsSync(filePath)) {
      throw new AppError('Uploaded audio file not found on server for transcription.', 404);
    }

    chunks = await preprocessAudioForGroq(filePath);
    const allSegments = [];
    let detectedLanguage = 'auto';

    for (const chunk of chunks) {
      const audioFile = await toFile(
        fs.createReadStream(chunk.path),
        path.basename(chunk.path),
        { type: chunk.mimeType || recording.mimeType || 'audio/mpeg' }
      );

      const transcription = await groq.audio.transcriptions.create({
        file: audioFile,
        model: env.groqWhisperModel,
        response_format: 'verbose_json'
      });

      if (transcription.language) detectedLanguage = transcription.language;

      const chunkSegs = (transcription.segments || []).map((seg) => {
        const totalSec = (seg.start || 0) + chunk.offsetSeconds;
        return {
          id: `t-${allSegments.length + 1}`,
          time: new Date(totalSec * 1000).toISOString().slice(14, 19),
          speaker: 'Speaker',
          text: (seg.text || '').trim()
        };
      });

      if (chunkSegs.length) {
        allSegments.push(...chunkSegs);
      } else if (transcription.text) {
        allSegments.push({
          id: `t-${allSegments.length + 1}`,
          time: new Date(chunk.offsetSeconds * 1000).toISOString().slice(14, 19),
          speaker: 'Speaker',
          text: transcription.text.trim()
        });
      }
    }

    return {
      provider: 'groq-whisper',
      model: env.groqWhisperModel,
      language: detectedLanguage,
      isDemo: false,
      segments: allSegments
    };
  } catch (err) {
    return handleGroqError(err);
  } finally {
    cleanupChunks(chunks);
  }
}

export async function summarizeTranscript(recording) {
  if (env.aiProvider !== 'groq') {
    return {
      provider: 'demo-adapter',
      isDemo: true,
      overview: `Demo summary for "${recording.title}". No external AI API was called.`,
      keyPoints: [
        'Audio file received and validated by Express backend.',
        'Demo transcript processed through provider-independent AI interface.'
      ],
      decisions: ['Proceed with Demo Mode verification.'],
      uncertainOrMissing: [
        'Speaker identities and exact deadlines are not inferred in Demo Mode.'
      ]
    };
  }

  try {
    const groq = getGroqClient();
    const transcriptText = (recording.transcript || [])
      .map((s) => `[${s.time}] ${s.speaker}: ${s.text}`)
      .join('\n');

    if (!transcriptText.trim()) {
      throw new AppError('Transcript is empty. Transcribe the recording first.', 400);
    }

    const completion = await groq.chat.completions.create({
      model: env.groqLlmModel,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a precise meeting analyst. Never invent names, dates, or decisions. Return ONLY valid JSON with keys: overview (string), keyPoints (string[]), decisions (string[]), outcomes (string[]), unresolvedQuestions (string[]), uncertainOrMissing (string[]).'
        },
        { role: 'user', content: transcriptText }
      ]
    });

    const parsed = JSON.parse(completion.choices[0]?.message?.content || '{}');
    return {
      provider: 'groq-llm',
      model: env.groqLlmModel,
      isDemo: false,
      overview: parsed.overview || '',
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
      decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
      outcomes: Array.isArray(parsed.outcomes) ? parsed.outcomes : [],
      unresolvedQuestions: Array.isArray(parsed.unresolvedQuestions)
        ? parsed.unresolvedQuestions
        : [],
      uncertainOrMissing: Array.isArray(parsed.uncertainOrMissing) ? parsed.uncertainOrMissing : []
    };
  } catch (err) {
    return handleGroqError(err);
  }
}

export async function extractActionItems(recording) {
  if (env.aiProvider !== 'groq') {
    return {
      provider: 'demo-adapter',
      isDemo: true,
      actions: [
        {
          title: `Review demo transcript for ${recording.title}`,
          description: 'Verify extracted fields and assign an owner.',
          assignedTo: 'Unassigned (TBD)',
          deadline: 'Not specified',
          priority: 'Medium'
        }
      ]
    };
  }

  try {
    const groq = getGroqClient();
    const transcriptText = (recording.transcript || [])
      .map((s) => `[${s.time}] ${s.speaker}: ${s.text}`)
      .join('\n');

    const completion = await groq.chat.completions.create({
      model: env.groqLlmModel,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'Extract action items from the transcript. Never invent owners or deadlines; use "Unassigned (TBD)" and "Not specified" when missing. Return ONLY valid JSON: { "actions": [{ "title": string, "description": string, "assignedTo": string, "deadline": string, "priority": "High"|"Medium"|"Low" }] }.'
        },
        { role: 'user', content: transcriptText }
      ]
    });

    const parsed = JSON.parse(completion.choices[0]?.message?.content || '{}');
    return {
      provider: 'groq-llm',
      model: env.groqLlmModel,
      isDemo: false,
      actions: Array.isArray(parsed.actions) ? parsed.actions : []
    };
  } catch (err) {
    return handleGroqError(err);
  }
}

export async function validateTranscript(segments) {
  const valid = Array.isArray(segments) && segments.length > 0;
  return {
    provider: env.aiProvider === 'groq' ? 'groq-validator' : 'demo-adapter',
    isDemo: env.aiProvider !== 'groq',
    isValid: valid,
    issues: valid ? [] : ['Transcript contains no segments.']
  };
}
