import { useState } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, PlusCircle, RefreshCw } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';

export default function AiIntelligencePage({ recording, onReprocess, onAddExtractedTasks, onNavigate }) {
  const [reprocessing, setReprocessing] = useState(false);
  if (!recording) {
    return (
      <GlassCard className="p-8 text-center text-slate-400">
        Select a recording to view AI Intelligence insights.
      </GlassCard>
    );
  }

  const { intelligence } = recording;

  const handleSendToTasks = () => {
    onAddExtractedTasks(intelligence.extractedActions, recording.id);
    onNavigate('tasks');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-white">AI Intelligence</h1>
            <StatusBadge
              label={
                recording.isDemo
                  ? 'Demo Output'
                  : intelligence.summary && intelligence.summary !== 'No summary generated yet.'
                  ? 'AI Verified'
                  : 'Pending Analysis'
              }
              variant={
                recording.isDemo
                  ? 'Demo'
                  : intelligence.summary && intelligence.summary !== 'No summary generated yet.'
                  ? 'Completed'
                  : 'Pending'
              }
            />
          </div>
          <p className="text-sm text-slate-400 mt-0.5">{recording.title}</p>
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
            className="px-4 py-2 rounded-xl text-xs font-medium bg-emerald-400/10 hover:bg-emerald-400/20 text-emerald-200 border border-emerald-300/20 flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${reprocessing ? 'animate-spin' : ''}`} />
            {reprocessing ? 'Reprocessing...' : 'Re-analyze Audio'}
          </button>
          <button
            type="button"
            onClick={handleSendToTasks}
          className="px-4 py-2 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 transition-colors"
        >
          <PlusCircle className="w-4 h-4" /> Send Actions to Task Manager
          </button>
        </div>
      </div>

      {/* Summary */}
      <GlassCard className="p-5 space-y-2">
        <div className="flex items-center gap-2 text-blue-400 text-sm font-semibold">
          <Sparkles className="w-4 h-4" /> Executive Summary
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">{intelligence.summary}</p>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Key Points */}
        <GlassCard className="p-5 space-y-3">
          <h2 className="text-base font-semibold text-white">Key Discussion Points</h2>
          <ul className="space-y-2">
            {intelligence.keyPoints.map((pt, i) => (
              <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        {/* Decisions */}
        <GlassCard className="p-5 space-y-3">
          <h2 className="text-base font-semibold text-white">Important Decisions</h2>
          <ul className="space-y-2">
            {intelligence.decisions.map((dec, i) => (
              <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span>{dec}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      {/* Uncertain / Missing */}
      {intelligence.uncertainOrMissing?.length > 0 && (
        <GlassCard className="p-5 border-amber-500/30 bg-amber-500/5 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold">
            <AlertTriangle className="w-4 h-4" /> Missing or Uncertain Information
          </div>
          <ul className="space-y-1.5">
            {intelligence.uncertainOrMissing.map((item, i) => (
              <li key={i} className="text-sm text-amber-200/90">
                • {item}
              </li>
            ))}
          </ul>
        </GlassCard>
      )}

      {/* Extracted Action Items */}
      <GlassCard className="p-5 space-y-4">
        <h2 className="text-base font-semibold text-white">Extracted Action Items</h2>
        {intelligence.extractedActions?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {intelligence.extractedActions.map((act, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-100">{act.title}</p>
                  <StatusBadge label={act.priority} />
                </div>
                {act.description && (
                  <p className="text-xs text-slate-400">{act.description}</p>
                )}
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Owner: {act.assignee || act.assignedTo || 'Unassigned'}</span>
                  <span>Deadline: {act.deadline || 'Not specified'}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400 py-4 text-center">
            No action items were extracted from this recording.
          </p>
        )}
      </GlassCard>
    </div>
  );
}
