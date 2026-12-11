import { supabase, isSupabaseConfigured } from './supabaseClient';

function ensureSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Check VITE_SUPABASE_* in frontend/.env.');
  }
}

export async function signInWithEmail(email, password) {
  ensureSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message?.toLowerCase().includes('email not confirmed')) {
      throw new Error('Please verify your email before signing in.');
    }
    throw error;
  }
  if (data?.user && !data.user.email_confirmed_at) {
    await supabase.auth.signOut();
    throw new Error('Please verify your email before signing in.');
  }
  return data;
}

export async function signUpWithEmail(email, password) {
  ensureSupabase();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin }
  });
  if (error) throw error;
  return data;
}

export async function signInWithGoogle() {
  ensureSupabase();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin
    }
  });
  if (error) throw error;
  return data;
}

export async function resendVerificationEmail(email) {
  ensureSupabase();
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: window.location.origin }
  });
  if (error) throw error;
}

export async function sendPasswordReset(email) {
  ensureSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin
  });
  if (error) throw error;
}

export async function signOutSupabase() {
  ensureSupabase();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function fetchSupabaseRecordings() {
  ensureSupabase();
  const { data, error } = await supabase
    .from('recordings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  if (!data?.length) return [];

  const ids = data.map((recording) => recording.id);
  const { data: transcriptRows, error: transcriptError } = await supabase
    .from('transcripts')
    .select('recording_id, segments, speakers')
    .in('recording_id', ids);
  if (transcriptError) throw transcriptError;

  const transcriptMap = new Map(
    (transcriptRows || []).map((row) => [row.recording_id, row])
  );

  return data.map((recording) => {
    const savedTranscript = transcriptMap.get(recording.id);
    const summary = recording.summary && typeof recording.summary === 'object'
      ? recording.summary
      : {};
    return {
      ...recording,
      fileName: recording.file_name || recording.fileName || '',
      createdAt: recording.created_at || recording.createdAt || '',
      transcript: Array.isArray(recording.transcript) && recording.transcript.length
        ? recording.transcript
        : Array.isArray(savedTranscript?.segments) ? savedTranscript.segments : [],
      speakers: Array.isArray(savedTranscript?.speakers) ? savedTranscript.speakers : [],
      summary,
      storagePath: summary.storagePath || recording.storage_path || ''
    };
  });
}

export async function upsertSupabaseRecording(recording) {
  ensureSupabase();
  const { data, error } = await supabase
    .from('recordings')
    .upsert(recording)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchSupabaseTasks() {
  ensureSupabase();
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function upsertSupabaseTask(task) {
  ensureSupabase();
  const { data, error } = await supabase
    .from('tasks')
    .upsert(task)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSupabaseTask(taskId) {
  ensureSupabase();
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  if (error) throw error;
}

export async function deleteSupabaseRecording(recording) {
  ensureSupabase();
  if (!recording?.id) throw new Error('A valid recording ID is required.');

  const storagePath =
    recording.storagePath ||
    recording.storage_path ||
    recording.summary?.storagePath ||
    '';

  // Remove the private audio object first; the database row is retained if this fails.
  if (storagePath) {
    await deleteAudioFromSupabaseStorage(storagePath);
  }

  const { data, error } = await supabase
    .from('recordings')
    .delete()
    .eq('id', recording.id)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error('Recording was not found in your Supabase account. Refresh History and try again.');
  }
  // Related transcript rows cascade; linked task recording_id values become null.
  return data;
}

const BUCKET_NAME = 'vox-recordings';

export async function uploadAudioToSupabaseStorage(file) {
  ensureSupabase();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error('Authentication required to upload to Supabase Storage.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${user.id}/${Date.now()}-${safeName}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false
    });

  if (error) throw error;
  return { storagePath: data.path, userId: user.id };
}

export async function getSupabaseAudioPlaybackUrl(storagePath, expiresInSeconds = 3600) {
  ensureSupabase();
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}

export async function deleteAudioFromSupabaseStorage(storagePath) {
  ensureSupabase();
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
  if (error) throw error;
}

export async function getCurrentSupabaseUser() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
}

export function onSupabaseAuthChange(callback) {
  if (!isSupabaseConfigured || !supabase) return () => {};
  const {
    data: { subscription }
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user || null);
  });
  return () => subscription.unsubscribe();
}

export async function saveSupabaseTranscript(transcript) {
  ensureSupabase();
  const { data, error } = await supabase
    .from('transcripts')
    .upsert(transcript)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchSupabaseUserPreferences(userId) {
  ensureSupabase();
  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertSupabaseUserPreferences(prefs) {
  ensureSupabase();
  const { data, error } = await supabase
    .from('user_preferences')
    .upsert(prefs)
    .select()
    .single();
  if (error) throw error;
  return data;
}
