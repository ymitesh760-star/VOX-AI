import { useState } from 'react';
import { Cpu, Database, Sliders, Info, CheckCircle2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';
import { getSupabaseStatus } from '../services/supabaseClient';

export default function SettingsPage({ authUser }) {
  const [autoExtract, setAutoExtract] = useState(true);
  const [diarization, setDiarization] = useState(true);
  const [savedToast, setSavedToast] = useState(false);
  const supabaseStatus = getSupabaseStatus();

  const handleSave = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Settings</h1>
        <p className="text-sm text-slate-400">
          Configure user preferences, AI provider status, and storage architecture.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Preferences */}
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Sliders className="w-4 h-4 text-blue-400" /> User Preferences
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-200">Auto-extract action items</p>
              <p className="text-xs text-slate-400">Automatically populate Task Manager after processing</p>
            </div>
            <input
              type="checkbox"
              checked={autoExtract}
              onChange={(e) => setAutoExtract(e.target.checked)}
              className="w-4 h-4 accent-blue-500"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-200">Speaker diarization labels</p>
              <p className="text-xs text-slate-400">Identify and label distinct speakers in transcripts</p>
            </div>
            <input
              type="checkbox"
              checked={diarization}
              onChange={(e) => setDiarization(e.target.checked)}
              className="w-4 h-4 accent-blue-500"
            />
          </label>

          <div className="flex items-center justify-between pt-2">
            {savedToast ? (
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Preferences saved
              </span>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </GlassCard>

        {/* AI Provider Placeholder */}
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-semibold">
              <Cpu className="w-4 h-4 text-violet-400" /> AI Provider Configuration
            </div>
            <StatusBadge label="Demo Mode" variant="Demo" />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            External AI credentials are not required during Demo Mode. Groq Whisper &amp; Groq LLM
            integration will be configured on the backend in Phase 7.
          </p>
          <div className="space-y-2.5">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Active Provider</label>
              <input
                type="text"
                disabled
                value="Demo Provider (Local Sample Engine)"
                className="w-full px-3 py-2 rounded-xl bg-[#070B14] border border-slate-800 text-xs text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Groq API Key</label>
              <input
                type="password"
                disabled
                placeholder="Configured in backend .env (Phase 7)"
                className="w-full px-3 py-2 rounded-xl bg-[#070B14] border border-slate-800 text-xs text-slate-500"
              />
            </div>
          </div>
        </GlassCard>

        {/* Storage Status */}
        <GlassCard className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Database className="w-4 h-4 text-emerald-400" /> Storage Configuration
          </div>
          <p className="text-xs text-slate-400">
            {supabaseStatus.detail}
          </p>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-300">Supabase Database &amp; Storage</span>
            <StatusBadge
              label={supabaseStatus.label}
              variant={supabaseStatus.configured ? 'Completed' : 'Pending'}
            />
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-300">Authenticated User</span>
            <span className="text-slate-200 font-medium">
              {authUser ? authUser.email : 'Not signed in'}
            </span>
          </div>
        </GlassCard>

        {/* App Info */}
        <GlassCard className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Info className="w-4 h-4 text-blue-400" /> Application Information
          </div>
          <div className="space-y-1.5 text-xs text-slate-400">
            <p>
              <span className="text-slate-200 font-medium">Product:</span> VOX AI – Voice-to-Action Productivity Assistant
            </p>
            <p>
              <span className="text-slate-200 font-medium">Frontend:</span> React 18 + Vite 6 + Tailwind CSS v4 + Framer Motion
            </p>
            <p>
              <span className="text-slate-200 font-medium">Build Phase:</span> Phase 2 (Frontend UI)
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
