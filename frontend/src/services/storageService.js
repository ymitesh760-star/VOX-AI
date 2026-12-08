import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebaseConfig';

const ALLOWED_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/x-m4a',
  'audio/ogg',
  'audio/webm'
]);
const MAX_BYTES = 50 * 1024 * 1024;

export function uploadAudioToFirebase(file, onProgress) {
  return new Promise((resolve, reject) => {
    if (!isFirebaseConfigured || !storage) {
      reject(new Error('Firebase Not Configured: Storage upload is unavailable in Demo Mode.'));
      return;
    }
    if (!file || !ALLOWED_TYPES.has(file.type)) {
      reject(new Error('Unsupported audio format for Firebase Storage.'));
      return;
    }
    if (file.size > MAX_BYTES) {
      reject(new Error('File exceeds 50 MB Firebase Storage upload limit.'));
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `recordings/${Date.now()}-${safeName}`;
    const storageRef = ref(storage, storagePath);
    const task = uploadBytesResumable(storageRef, file);

    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      async () => {
        const downloadUrl = await getDownloadURL(task.snapshot.ref);
        resolve({ storagePath, downloadUrl });
      }
    );
  });
}
