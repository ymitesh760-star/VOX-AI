# VOX AI – Scene-by-Scene Recording Plan

| Scene | Time | Screen / Route | Action to Record | Caption Overlay |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 0:00–0:50 | Title & Problem Slide | Show title card & problem statement | `VOX AI – Case Study 8` |
| 2 | 0:50–1:35 | Architecture Slide | Show React, Express, Supabase, Groq stack | `System Architecture & Stack` |
| 3 | 1:35–2:20 | `https://vox-ai-olive.vercel.app/` | Sign in, show Dashboard metrics | `Live Dashboard & Auth` |
| 4 | 2:20–3:25 | Audio Studio | Drag-drop WAV, play waveform, click Process Audio | `Audio Studio & Groq Whisper` |
| 5 | 3:25–4:25 | Transcription & AI Intelligence | Search transcript, view summary & actions | `Transcripts & AI Insights` |
| 6 | 4:25–5:20 | Task Manager, History, Voice Agent | Toggle task, export CSV, play History audio | `Tasks, History & Voice Agent` |
| 7 | 5:20–6:15 | Prompt Lab & Settings | Compare 3 prompts, export JSON, closing card | `Prompt Lab & Conclusion` |

## Recording & Assembly Instructions (1920×1080 MP4)
1. Record your screen at **1920×1080** using QuickTime Player or OBS Studio while following the 7 scenes above.
2. Record your English voice-over narration matching `VIDEO_SCRIPT_AND_NARRATION.md`.
3. Combine screen recording + narration into `deliverables/VOX_AI_Demonstration.mp4` using FFmpeg:
   ```bash
   ffmpeg -i screen_recording.mov -i narration.m4a -vf "scale=1920:1080" -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k deliverables/VOX_AI_Demonstration.mp4
   ```
