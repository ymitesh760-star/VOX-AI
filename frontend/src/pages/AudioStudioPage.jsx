import { useState, useRef, useEffect } from 'react';
import {
  UploadCloud,
  Play,
  Pause,
  Volume2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  FileAudio
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import WaveformVisualizer from '../components/WaveformVisualizer';
import StatusBadge from '../components/StatusBadge';
import { formatSeconds } from '../utils/formatters';
import { api, uploadRecordingWithProgress } from '../services/api';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import {
  uploadAudioToSupabaseStorage,
  upsertSupabaseRecording,
  saveSupabaseTranscript
} from '../services/supabaseService';

const ALLOWED_TYPES = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/webm'];
const ALLOWED_EXTS = ['.mp3', '.wav', '.m4a', '.ogg', '.webm'];
const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export default function AudioStudioPage({ backendOnline, onProcessComplete, onNavigate }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [error, setError] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingState, setProcessingState] = useState('idle'); // idle | uploading | processing | done

  const fileInputRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const validateAndSetFile = (file) => {
    setError('');
    setProcessingState('idle');
    setUploadProgress(0);

    if (!file) return;
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    const validType = ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTS.includes(ext);

    if (!validType) {
      setError('Unsupported format. Please upload MP3, WAV, M4A, OGG, or WEBM.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('File exceeds 50 MB limit. Please choose a smaller audio file.');
      return;
    }

    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setAudioUrl(url);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSeek = (e) => {
    const val = Number(e.target.value);
    if (audioRef.current && duration > 0) {
      audioRef.current.currentTime = (val / 100) * duration;
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleVolume = (e) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  const handleProcessDemo = async () => {
    if (!selectedFile) return;
    setError('');
    if (!backendOnline) {
      setError('AI backend is offline. Configure VITE_API_BASE_URL with your deployed backend URL and try again. The audio will not be saved as an unprocessed recording.');
      setProcessingState('idle');
      return;
    }
    setProcessingState('uploading');
    setUploadProgress(0);

    let supabaseStoragePath = null;
    let supabaseRecordingId = null;
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user) {
          setUploadProgress(25);
          const uploaded = await uploadAudioToSupabaseStorage(selectedFile);
          supabaseStoragePath = uploaded.storagePath;
          setUploadProgress(60);
          const sbRec = await upsertSupabaseRecording({
            id: `rec-${Date.now()}`,
            user_id: uploaded.userId,
            title: selectedFile.name.replace(/\.[^/.]+$/, ''),
            file_name: selectedFile.name,
            duration: duration ? formatSeconds(duration) : '00:00',
            status: 'Uploaded',
            summary: { storagePath: supabaseStoragePath }
          });
          supabaseRecordingId = sbRec.id;
        }
      } catch (sbErr) {
        setError(sbErr.message || 'Supabase Storage upload failed.');
        setProcessingState('idle');
        return;
      }
    }

    if (backendOnline) {
      try {
        const title = selectedFile.name.replace(/\.[^/.]+$/, '');
        const durStr = duration ? formatSeconds(duration) : '00:00';
        const uploadRes = await uploadRecordingWithProgress(
          selectedFile,
          title,
          durStr,
          (pct) => setUploadProgress(pct)
        );
        const rec = uploadRes.data;
        setProcessingState('processing');

        const transRes = await api.transcribeRecording(rec.id);
        const segments = transRes.data || [];
        const hasSpeech = segments.some((s) => s.text && s.text.trim().length > 0);
        if (!hasSpeech) {
          throw new Error('No spoken words were detected in this audio (silent or music-only).');
        }

        const [sumRes, taskRes] = await Promise.all([
          api.summarizeRecording(rec.id),
          api.extractTasks(rec.id)
        ]);

        const completedRec = {
          ...rec,
          status: 'Processed',
          transcript: transRes.data || [],
          summary: sumRes.data || null,
          intelligence: {
            summary: sumRes.data?.overview || '',
            keyPoints: sumRes.data?.keyPoints || [],
            decisions: sumRes.data?.decisions || [],
            uncertainOrMissing: sumRes.data?.uncertainOrMissing || [],
            extractedActions: (taskRes.data || []).map((t) => ({
              title: t.title,
              assignee: t.assignedTo,
              deadline: t.deadline,
              priority: t.priority
            }))
          }
        };

        if (isSupabaseConfigured && supabase && supabaseRecordingId) {
          const { data: authData } = await supabase.auth.getUser();
          if (authData?.user) {
            await saveSupabaseTranscript({
              id: `tr-${supabaseRecordingId}`,
              recording_id: supabaseRecordingId,
              user_id: authData.user.id,
              transcript_text: (transRes.data || []).map((s) => `${s.speaker}: ${s.text}`).join('\n'),
              segments: transRes.data || [],
              speakers: []
            });
            await upsertSupabaseRecording({
              id: supabaseRecordingId,
              user_id: authData.user.id,
              title: completedRec.title,
              file_name: completedRec.fileName,
              duration: completedRec.duration,
              status: 'Processed',
              transcript: segments,
              summary: {
                ...(sumRes.data || {}),
                storagePath: supabaseStoragePath,
                extractedActions: completedRec.intelligence.extractedActions
              }
            });
          }
        }

        onProcessComplete(completedRec, taskRes.data || []);
        setProcessingState('done');
        return;
      } catch (err) {
        setError(err.message || 'Upload or processing failed.');
        setProcessingState('idle');
        return;
      }
    }

    setError('Backend server is offline. Start the Express backend on port 5001 to process audio.');
    setProcessingState('idle');
  };

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Audio Studio</h1>
          <p className="text-sm text-slate-400">
            Upload meeting recordings or voice notes to preview and process.
          </p>
        </div>
        <StatusBadge
          label={backendOnline ? 'Live AI Pipeline' : 'Backend Offline'}
          variant={backendOnline ? 'Completed' : 'Pending'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Dropzone */}
        <GlassCard className="lg:col-span-2 p-6 space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              dragActive
                ? 'border-blue-400 bg-blue-500/10'
                : 'border-slate-700 hover:border-blue-500/60 bg-[#070B14]/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,.wav,.m4a,.ogg,.webm,audio/*"
              className="hidden"
              onChange={(e) => validateAndSetFile(e.target.files?.[0])}
            />
            <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-6 h-6 text-blue-400" />
            </div>
            <p className="text-sm font-medium text-slate-100">
              Drag and drop your audio file here, or <span className="text-blue-400">browse</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports MP3, WAV, M4A, OGG, WEBM • Max 50 MB
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Audio Preview Player */}
          {selectedFile && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
                    <FileAudio className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{selectedFile.name}</p>
                    <p className="text-xs text-slate-400">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleProcessDemo}
                  disabled={processingState === 'uploading' || processingState === 'processing'}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 text-white flex items-center gap-2 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  {processingState === 'uploading'
                    ? 'Uploading...'
                    : processingState === 'processing'
                    ? 'Processing...'
                    : 'Process Audio'}
                </button>
              </div>

              <WaveformVisualizer isPlaying={isPlaying} progress={progressPct} />

              <audio
                ref={audioRef}
                src={audioUrl}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onEnded={() => setIsPlaying(false)}
              />

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-colors"
                  aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>

                <div className="flex-1 min-w-[160px] flex items-center gap-3">
                  <span className="text-xs text-slate-400 w-10 text-right">
                    {formatSeconds(currentTime)}
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progressPct}
                    onChange={handleSeek}
                    className="flex-1 accent-blue-500 cursor-pointer"
                  />
                  <span className="text-xs text-slate-400 w-10">
                    {formatSeconds(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-slate-400" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={handleVolume}
                    className="w-20 accent-blue-500 cursor-pointer"
                  />
                </div>
              </div>

              {processingState !== 'idle' && (
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">
                      {processingState === 'uploading' && 'Uploading audio...'}
                      {processingState === 'processing' && 'Running AI transcription and analysis...'}
                      {processingState === 'done' && 'Processing complete (Demo Mode)'}
                    </span>
                    <span className="text-blue-400">{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  {processingState === 'done' && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Added to History & Active Recording
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('transcription')}
                        className="text-xs font-medium text-blue-400 hover:text-blue-300"
                      >
                        View Transcript →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </GlassCard>

        {/* Studio Guidelines */}
        <GlassCard className="p-5 space-y-4">
          <h2 className="text-base font-semibold text-white">Processing Pipeline</h2>
          <ul className="space-y-3 text-xs text-slate-400">
            <li className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <span className="text-slate-200 font-medium block mb-0.5">1. Audio Validation</span>
              Checks format (MP3, WAV, M4A, OGG, WEBM) and enforces 50 MB limit.
            </li>
            <li className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <span className="text-slate-200 font-medium block mb-0.5">2. Transcription</span>
              Generates speaker-labeled, timestamped text via Groq Whisper (`whisper-large-v3-turbo`).
            </li>
            <li className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <span className="text-slate-200 font-medium block mb-0.5">3. Action Extraction</span>
              Identifies decisions, owners, and deadlines without inventing missing data.
            </li>
          </ul>
        </GlassCard>
      </div>
    </div>
  );
}
