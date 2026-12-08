# VOX AI – Firebase Setup Guide

## 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** and follow the setup wizard.
3. Register a **Web App** in Project Settings to obtain your `firebaseConfig` values.

## 2. Enable Firestore & Cloud Storage
1. In the Firebase Console, open **Build → Firestore Database** and click **Create database** (choose Production mode).
2. Open **Build → Storage** and click **Get started**.

## 3. Configure Environment Variables
Copy `frontend/.env.example` to `frontend/.env` and fill in your Firebase Web SDK keys:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

> Note: Never commit `.env` files or service account JSON keys to version control.

## 4. Deploy Security Rules
Use the Firebase CLI to deploy the included rules:
```bash
firebase deploy --only firestore:rules,storage
```

## 5. Verify Connection
Start the frontend (`npm run dev`) and open **Settings → Storage Configuration**. When configured, the status badge will update from **Firebase Not Configured** to **Connected**.
