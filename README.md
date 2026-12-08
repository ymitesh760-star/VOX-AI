# VOX AI – Voice-to-Action Productivity Assistant

VOX AI converts meeting recordings and voice notes into structured transcripts, executive summaries, key decisions, and actionable task sheets.

## Tech Stack
- **Frontend**: React 18, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend**: Node.js, Express.js, Multer, CORS, dotenv, Groq SDK
- **Database & Storage**: Firebase Firestore & Cloud Storage (optional; runs in Demo Mode without credentials)
- **AI**: Provider-independent adapter supporting Demo Mode and Groq (`whisper-large-v3-turbo` + `openai/gpt-oss-120b`)

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Runs on `http://localhost:5001`.

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Runs on `http://localhost:5173`.

## Documentation
- [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md)
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- [ENV_SETUP_GUIDE.md](./ENV_SETUP_GUIDE.md)
- [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)
- [TESTING_REPORT.md](./TESTING_REPORT.md)
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
