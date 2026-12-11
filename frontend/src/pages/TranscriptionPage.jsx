import { useState } from 'react';
import { Copy, Download, Search, Check, User, RefreshCw } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';
import { downloadTranscriptTxt } from '../utils/formatters';

export default function TranscriptionPage({ recording, onReprocess }) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [reprocessing, setReprocessing] = useState(false);

  if (!recording) {
    return (
      <GlassCard className="p-8 text-center text-slate-400">
        Select a recording from History or upload one in Audio Studio to view its transcript.
      </GlassCard>
    );
  }

  const filtered = recording.transcript.filter(
    (item) =>
      item.text.toLowerCase().includes(query.toLowerCase()) ||
      item.speaker.toLowerCase().includes(query.toLowerCase())
  );

  const handleCopy = async () => {
    const text = recording.transcript
      .map((t) => `[${t.time}] ${t.speaker}: ${t.text}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-white">Transcription</h1>
            {recording.isDemo && <StatusBadge label="Demo Data" variant="Demo" />}
          </div>
          <p className="text-sm text-slate-400 mt-0.5">
            {recording.title} • {recording.duration}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            disabled={reprocessing}
            onClick={async () => {
              if (!onReprocess) return;
              setReprocessing(true);
              await onReprocess(recording);
              setReprocessing(false);
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-emerald-400/10 hover:bg-emerald-400/20 text-emerald-200 border border-emerald-300/20 flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${reprocessing ? 'animate-spin' : ''}`} />
            {reprocessing ? 'Reprocessing...' : 'Reprocess Audio'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Text'}
          </button>
          <button
            type="button"
            onClick={() => downloadTranscriptTxt(recording)}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Download TXT
          </button>
        </div>
      </div>

      <GlassCard className="p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transcript by keyword or speaker..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070B14] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">
              No transcript segments match "{query}".
            </p>
          ) : (
            filtered.map((seg) => (
              <div
                key={seg.id}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-300 font-mono">
                    {seg.time}
                  </span>
                  <span className="font-medium text-slate-200 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-violet-400" />
                    {seg.speaker}
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{seg.text}</p>
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  );
}
