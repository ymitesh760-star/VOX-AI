import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execFileAsync = promisify(execFile);
const GROQ_SAFE_LIMIT_BYTES = 24 * 1024 * 1024; // 24 MB

export async function preprocessAudioForGroq(inputPath) {
  const stat = fs.statSync(inputPath);
  if (stat.size <= GROQ_SAFE_LIMIT_BYTES) {
    return [{ path: inputPath, offsetSeconds: 0, cleanup: false, mimeType: 'audio/mpeg' }];
  }

  const flacPath = `${inputPath}.16k.flac`;
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    inputPath,
    '-ar',
    '16000',
    '-ac',
    '1',
    '-c:a',
    'flac',
    flacPath
  ]);

  const flacStat = fs.statSync(flacPath);
  if (flacStat.size <= GROQ_SAFE_LIMIT_BYTES) {
    return [{ path: flacPath, offsetSeconds: 0, cleanup: true, mimeType: 'audio/flac' }];
  }

  const chunkPattern = `${inputPath}.chunk-%03d.flac`;
  const chunkSeconds = 600;
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    flacPath,
    '-f',
    'segment',
    '-segment_time',
    String(chunkSeconds),
    '-c',
    'copy',
    chunkPattern
  ]);

  fs.unlinkSync(flacPath);

  const dir = path.dirname(inputPath);
  const basePrefix = `${path.basename(inputPath)}.chunk-`;
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith(basePrefix) && f.endsWith('.flac'))
    .sort();

  return files.map((file, idx) => ({
    path: path.join(dir, file),
    offsetSeconds: idx * chunkSeconds,
    cleanup: true,
    mimeType: 'audio/flac'
  }));
}

export function cleanupChunks(chunks) {
  for (const chunk of chunks) {
    if (chunk.cleanup && fs.existsSync(chunk.path)) {
      try {
        fs.unlinkSync(chunk.path);
      } catch {
        // ignore cleanup errors
      }
    }
  }
}
