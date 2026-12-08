# VOX AI – Project Architecture

## Directory Structure
- `frontend/src/layouts/`: `DashboardLayout.jsx` (responsive sidebar, header, Demo Mode indicator)
- `frontend/src/pages/`: `DashboardPage`, `AudioStudioPage`, `TranscriptionPage`, `AiIntelligencePage`, `TaskManagerPage`, `HistoryPage`, `PromptEngineeringPage`, `SettingsPage`
- `frontend/src/components/`: `GlassCard`, `StatusBadge`, `WaveformVisualizer`
- `frontend/src/services/`: `api.js` (REST client), `firebaseConfig.js`, `firestoreService.js`, `storageService.js`
- `frontend/src/utils/`: `demoData.js`, `formatters.js`, `promptEngineering.js`
- `backend/src/config/`: `env.js`
- `backend/src/middleware/`: `uploadMiddleware.js` (Multer), `errorHandler.js`
- `backend/src/services/`: `aiService.js` (Demo Adapter + Groq Whisper/LLM)
- `backend/src/controllers/`: `recordingsController.js`, `tasksController.js`
- `backend/src/routes/`: `healthRoutes.js`, `recordingsRoutes.js`, `tasksRoutes.js`

## Processing Pipeline
`Audio Upload → Audio Validation → Transcription → Transcript Validation → Summary Generation → Action Extraction → Task Validation → Task Sheet`
