# VOX AI – Demonstration Video Script & Narration Transcript
**Course**: ITM Skills University — AI and Prompt Engineering (Case Study 8)
**Target Duration**: 5–7 Minutes | **Resolution**: 1920×1080 (16:9)

---

## Scene 1: Introduction & Problem Statement (0:00 – 0:50)
**On-Screen**: Title Card ("VOX AI – Voice-to-Action Productivity Assistant") → Problem Overview Slide
**Narration**:
> "Welcome to the demonstration of VOX AI, an AI-powered Voice-to-Action Productivity Assistant developed for Case Study 8. In modern teams, hours of valuable decisions, deadlines, and action items are lost inside unstructured meeting recordings and voice notes. Manually listening, transcribing, and creating tasks is slow and error-prone. VOX AI solves this by converting raw audio directly into structured transcripts, executive summaries, and persistent tasks."

## Scene 2: Proposed Solution & Technology Stack (0:50 – 1:35)
**On-Screen**: Architecture & Tech Stack Slide
**Narration**:
> "VOX AI is built on a modular full-stack architecture: a React 18, Vite, and Tailwind CSS frontend; a Node.js and Express backend with FFmpeg audio preprocessing; Supabase for Authentication, PostgreSQL with Row Level Security, and private Cloud Storage; and Groq AI—using Whisper Large V3 Turbo for speech-to-text and `openai/gpt-oss-120b` for structured meeting intelligence and tool calling."

## Scene 3: Live Demo — Authentication & Dashboard (1:35 – 2:20)
**On-Screen**: `https://vox-ai-olive.vercel.app/` → Sign In → Dashboard
**Narration**:
> "Opening the deployed application, users sign in securely via Supabase Authentication or Google OAuth. Once authenticated, the Dashboard displays real-time workspace metrics: total recordings, processed hours, tasks generated, completion progress, and recent recordings."

## Scene 4: Live Demo — Audio Studio & Processing Pipeline (2:20 – 3:25)
**On-Screen**: Audio Studio → Upload `sample.wav` → Waveform Preview → Click **Process Audio**
**Narration**:
> "In Audio Studio, we upload an audio recording. VOX AI validates the format and 50 MB size limit, renders an interactive waveform preview, and uploads the file to private Supabase Storage. Clicking Process Audio sends the audio through our stateless Express pipeline, which uses FFmpeg compression when needed, transcribes via Groq Whisper, and extracts structured insights."

## Scene 5: Live Demo — Transcription & AI Intelligence (3:25 – 4:25)
**On-Screen**: Transcription Page (Search, Copy, TXT Download) → AI Intelligence Page
**Narration**:
> "In the Transcription view, we see timestamped segments with speaker labels, keyword search, one-click copy, and TXT export. Switching to AI Intelligence, VOX AI presents the executive summary, key discussion points, important decisions, and extracted action items—explicitly marking any missing owners or deadlines rather than inventing them."

## Scene 6: Live Demo — Task Manager, History & Voice Agent (4:25 – 5:20)
**On-Screen**: Task Manager (Filter, Complete, CSV Export) → History (Signed URL Playback) → Floating Voice Assistant
**Narration**:
> "In Task Manager, extracted tasks persist in Supabase, supporting status updates, priority filters, and CSV export. History provides secure signed-URL audio playback. Finally, the floating VOX Voice Agent lets users issue natural-language commands to create, list, or complete tasks."

## Scene 7: Prompt Lab, Limitations & Conclusion (5:20 – 6:15)
**On-Screen**: Prompt Lab (Zero-Shot, Few-Shot, Structured Verification) → Closing Slide
**Narration**:
> "In Prompt Lab, we compare Zero-Shot, Few-Shot, and Structured Verification strategies across five test fixtures and export evaluation results as CSV or JSON. Current limitations include browser SpeechRecognition availability in non-Chromium browsers and Groq's 25 MB per-request limit, which we mitigate with FFmpeg preprocessing. Thank you for watching."
