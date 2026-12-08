import { useState } from 'react';
import { FileText, Sparkles, CheckSquare, Trash2, Play } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';
import { getSupabaseAudioPlaybackUrl } from '../services/supabaseService';

export default function HistoryPage({
  recordings,
  onSelectRecording,
  onDeleteRecording,
  onNavigate
}) {
  const [confirmId, setConfirmId] = useState(null);
  const [playbackUrls, setPlaybackUrls] = useState({});
  const [playbackError, setPlaybackError] = useState('');

  const handlePlayPrivateAudio = async (rec) => {
    const path = rec.storagePath || rec.summary?.storagePath;
    if (!path) return;
    setPlaybackError('');
    try {
      const signedUrl = await getSupabaseAudioPlaybackUrl(path);
      setPlaybackUrls((prev) => ({ ...prev, [rec.id]: signedUrl }));
    } catch (err) {
      setPlaybackError(err.message || 'Failed to generate signed playback URL.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Recording History</h1>
        <p className="text-sm text-slate-400">
          Access past recordings, transcripts, AI summaries, and generated tasks.
        </p>
      </div>

      {playbackError && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {playbackError}
        </div>
      )}

      <div className="space-y-3">
        {recordings.length === 0 ? (
          <GlassCard className="p-8 text-center text-slate-400">
            No recordings in history yet. Upload one in Audio Studio.
          </GlassCard>
        ) : (
          recordings.map((rec) => (
            <GlassCard key={rec.id} hover className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-white">{rec.title}</h2>
                    <StatusBadge label={rec.status} />
                    {rec.isDemo && <StatusBadge label="Demo" variant="Demo" />}
                  </div>
                  <p className="text-xs text-slate-400">
                    {rec.date} • {rec.duration} • {rec.size} • {rec.fileName}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(rec.storagePath || rec.summary?.storagePath) && (
                    <button
                      type="button"
                      onClick={() => handlePlayPrivateAudio(rec)}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" /> Play
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRecording(rec.id);
                      onNavigate('transcription');
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" /> Transcript
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRecording(rec.id);
                      onNavigate('intelligence');
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('tasks')}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5"
                  >
                    <CheckSquare className="w-3.5 h-3.5" /> Tasks
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(rec.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                    aria-label="Delete recording"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {playbackUrls[rec.id] && (
                <div className="mt-3 pt-3 border-t border-slate-800/80">
                  <audio controls src={playbackUrls[rec.id]} className="w-full h-9" />
                </div>
              )}
            </GlassCard>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-sm p-6 space-y-4 bg-[#0D1322]">
            <h3 className="text-lg font-semibold text-white">Delete Recording?</h3>
            <p className="text-sm text-slate-400">
              This will remove the recording from your session history. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteRecording(confirmId);
                  setConfirmId(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-rose-600 text-white hover:bg-rose-500"
              >
                Delete
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
