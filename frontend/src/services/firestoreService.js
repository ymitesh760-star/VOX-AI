import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebaseConfig';

function ensureFirestore() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase Not Configured: Firestore is unavailable in Demo Mode.');
  }
}

export async function saveRecordingDoc(recording) {
  ensureFirestore();
  const ref = doc(collection(db, 'recordings'), recording.recordingId);
  await setDoc(ref, { ...recording, uploadedAt: serverTimestamp() });
  return recording;
}

export async function listRecordingDocs() {
  ensureFirestore();
  const q = query(collection(db, 'recordings'), orderBy('uploadedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveTranscriptDoc(transcript) {
  ensureFirestore();
  const ref = doc(collection(db, 'transcripts'), transcript.transcriptId);
  await setDoc(ref, { ...transcript, createdAt: serverTimestamp() });
  return transcript;
}

export async function saveSummaryDoc(summary) {
  ensureFirestore();
  const ref = doc(collection(db, 'summaries'), summary.summaryId);
  await setDoc(ref, { ...summary, createdAt: serverTimestamp() });
  return summary;
}

export async function saveTaskDoc(task) {
  ensureFirestore();
  const ref = doc(collection(db, 'tasks'), task.taskId);
  await setDoc(ref, { ...task, createdAt: serverTimestamp() });
  return task;
}

export async function updateTaskDoc(taskId, updates) {
  ensureFirestore();
  const ref = doc(db, 'tasks', taskId);
  await updateDoc(ref, updates);
}

export async function deleteTaskDoc(taskId) {
  ensureFirestore();
  await deleteDoc(doc(db, 'tasks', taskId));
}
