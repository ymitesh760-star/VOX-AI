# VOX AI – REST API Documentation

Base URL: `http://localhost:5001/api`

## Health
- `GET /` — Returns `{ success: true, message: "VOX AI Backend is running", service: "VOX AI API", status: "healthy" }`.
- `GET /health` & `GET /api/health` — Returns service status and active `aiProvider` (`demo` or `groq`).

## Recordings
- `POST /recordings/upload` — Multipart form-data (`audio` file: MP3, WAV, M4A, OGG, WEBM; max 50 MB).
- `GET /recordings` — List all recordings.
- `GET /recordings/:id` — Get recording metadata, transcript, and summary.
- `DELETE /recordings/:id` — Delete recording and uploaded file.
- `POST /recordings/:id/transcribe` — Run transcription (Demo or Groq Whisper).
- `GET /recordings/:id/transcript` — Retrieve transcript segments.
- `POST /recordings/:id/summarize` — Generate summary (Demo or Groq LLM).
- `GET /recordings/:id/summary` — Retrieve summary.
- `POST /recordings/:id/extract-tasks` — Extract action items into Task Manager.

## Tasks
- `GET /tasks` — List tasks (supports `?status=`, `?priority=`, `?recordingId=`).
- `POST /tasks` — Create a task (`title` required).
- `GET /tasks/:id` — Get task by ID.
- `PUT /tasks/:id` — Update task fields.
- `PATCH /tasks/:id/status` — Update task status (`Pending`, `In Progress`, `Completed`).
- `DELETE /tasks/:id` — Delete task.
