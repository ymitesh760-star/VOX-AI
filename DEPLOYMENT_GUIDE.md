# VOX AI – Deployment Guide

## 1. Backend Deployment (Render / Railway / Fly.io / Node Host)
1. Set root directory to `backend/`.
2. Build/Install command: `npm install`
3. Start command: `npm start`
4. Configure environment variables: `PORT`, `NODE_ENV=production`, `CORS_ORIGIN`, `AI_PROVIDER=groq`, `GROQ_API_KEY`.

## 2. Frontend Deployment (Vercel / Netlify / Firebase Hosting)
1. Set root directory to `frontend/`.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Configure `VITE_API_BASE_URL` to point to your deployed backend URL, plus `VITE_FIREBASE_*` if using Firebase.

## 3. Firebase Rules
```bash
firebase deploy --only firestore:rules,storage
```
