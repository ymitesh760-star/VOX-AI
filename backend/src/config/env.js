import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const env = {
  port: Number(process.env.PORT) || 5001,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  aiProvider: process.env.AI_PROVIDER || 'demo',
  groqApiKey: process.env.GROQ_API_KEY || '',
  groqWhisperModel: process.env.GROQ_WHISPER_MODEL || 'whisper-large-v3-turbo',
  groqLlmModel: process.env.GROQ_LLM_MODEL || 'openai/gpt-oss-120b',
  resendApiKey: process.env.RESEND_API_KEY || '',
  welcomeEmailFrom: process.env.WELCOME_EMAIL_FROM || 'VOX AI <onboarding@resend.dev>',
  supabaseUrl: process.env.SUPABASE_URL || '',
  maxUploadBytes: Number(process.env.MAX_UPLOAD_MB || 50) * 1024 * 1024,
  uploadsDir: path.resolve(__dirname, '../../uploads')
};
