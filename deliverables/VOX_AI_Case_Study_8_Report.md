# VOX AI – AI-Based Voice-to-Action Productivity Assistant
**ITM Skills University — AI and Prompt Engineering (Case Study 8)**

---

## 1. Abstract
VOX AI is a full-stack, AI-powered Voice-to-Action Productivity Assistant that converts unstructured meeting recordings and voice notes into timestamped transcripts, executive summaries, key decisions, and persistent action items. Built with React 18, Vite, Tailwind CSS, Node.js, Express, Supabase, and Groq AI (`whisper-large-v3-turbo` and `openai/gpt-oss-120b`), the system eliminates manual note-taking overhead while enforcing strict factual grounding so missing owners or deadlines are never fabricated.

## 2. Objectives
1. Transcribe multi-format audio (`MP3`, `WAV`, `M4A`, `OGG`, `WEBM`) with timestamps and speaker attribution.
2. Generate structured executive summaries, key discussion points, and decisions.
3. Extract actionable tasks with owners, deadlines, and priorities without inventing missing fields.
4. Persist recordings, transcripts, and tasks per authenticated user using Supabase Row Level Security (RLS).
5. Compare three prompt engineering strategies (Zero-Shot, Few-Shot, Structured Verification) across five test fixtures.

## 3. System Architecture & Technology Stack
- **Frontend**: React 18, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React (`https://vox-ai-olive.vercel.app/`).
- **Backend**: Node.js, Express, Multer, FFmpeg audio preprocessor (`audioPreprocessor.js`), Groq SDK (`https://vox-ai-backend.vercel.app/`).
- **Database & Storage**: Supabase Auth (Email/Password + Google OAuth), PostgreSQL (`recordings`, `transcripts`, `tasks`, `user_preferences`) with `auth.uid() = user_id` RLS, and private `vox-recordings` Storage bucket.
- **AI Models**: Groq `whisper-large-v3-turbo` (Speech-to-Text) and `openai/gpt-oss-120b` (Summarization, Action Extraction, Voice Agent Tool Calling).

## 4. Automation Workflow
`Audio Upload → Audio Validation (MIME/50MB) → FFmpeg 16kHz Mono FLAC Preprocessing → Groq Whisper Transcription → Transcript Validation → Groq LLM Summary & Action Extraction → Task Validation → Supabase Task Sheet`

## 5. Prompt Engineering Methodology
1. **Prompt 1 – Zero-Shot**: Direct instruction for a concise 2–3 sentence summary and basic task list.
2. **Prompt 2 – Few-Shot**: Provides an input/output JSON example to enforce structured extraction.
3. **Prompt 3 – Structured Verification**: Multi-speaker grounding that separates `confirmedFacts` from `uncertainOrMissing` and marks missing owners as `"Unassigned (TBD)"` and missing deadlines as `"Not specified"`.

## 6. Five Test Cases & Verification
1. **Clear Single-Speaker Recording**: Verified transcript, owner, and deadline extraction.
2. **Multiple Speakers & Meeting Discussion**: Verified multi-speaker attribution and task assignment.
3. **Unclear Speech & Background Noise**: Verified `[inaudible]` / uncertainty detection without inventing words.
4. **Missing Deadlines & Incomplete Instructions**: Verified `"Unassigned (TBD)"` and `"Not specified"` handling.
5. **Ambiguous Ownership & Conflicting Information**: Verified conflict flagging in `uncertainOrMissing`.

## 7. Limitations & Future Scope
- **Limitations**: Browser `SpeechRecognition` is restricted in some non-Chromium browsers (mitigated with typed command fallback); Groq's 25 MB per-request limit is mitigated via FFmpeg 16kHz mono FLAC compression and chunking.
- **Future Scope**: Calendar/Slack webhook integrations and real-time streaming diarization.

## 8. Conclusion & Demonstration Video
VOX AI successfully demonstrates an end-to-end, production-deployed Voice-to-Action pipeline.
- **Demonstration Video**: `deliverables/VOX_AI_Demonstration.mp4` (1920×1080, H.264, AAC, 72s)
- **Live Application**: `https://vox-ai-olive.vercel.app/`
