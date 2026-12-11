import { useState } from 'react';
import {
  LayoutDashboard,
  Mic,
  FileText,
  Sparkles,
  CheckSquare,
  History,
  Settings,
  Terminal,
  Menu,
  X,
  AudioWaveform
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'studio', label: 'Audio Studio', icon: Mic },
  { id: 'transcription', label: 'Transcription', icon: FileText },
  { id: 'intelligence', label: 'AI Intelligence', icon: Sparkles },
  { id: 'tasks', label: 'Task Manager', icon: CheckSquare },
  { id: 'history', label: 'History', icon: History },
  { id: 'prompts', label: 'Prompt Lab', icon: Terminal },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export default function DashboardLayout({
  activeTab,
  onSelectTab,
  activeRecording,
  authUser,
  onOpenAuth,
  onSignOut,
  children
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    onSelectTab(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#090D12] text-slate-100 flex">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0D151C]/95 border-r border-slate-800/80 backdrop-blur-2xl flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-[76px] px-5 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-300 via-emerald-400 to-violet-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/15">
              <AudioWaveform className="w-5 h-5 text-[#071714]" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-white block leading-none text-[15px]">
                VOX AI
              </span>
              <span className="text-[10px] text-slate-400 tracking-[0.16em] uppercase">Voice to action</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-6 pb-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Workspace</p>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`group w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-300/[0.11] text-emerald-200 border border-emerald-300/25 shadow-[inset_3px_0_0_0_rgba(72,224,192,0.9),0_8px_24px_rgba(0,0,0,0.12)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.045] border border-transparent'
                }`}
              >
                <Icon className={`w-[17px] h-[17px] transition-colors ${isActive ? 'text-emerald-300' : 'text-slate-500 group-hover:text-slate-200'}`} />
                <span>{item.label}</span>
                {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(72,224,192,0.8)]" />}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-3 bg-black/10">
          <button
            type="button"
            onClick={() => handleNav('studio')}
            className="w-full px-3.5 py-3 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-300 to-teal-400 hover:from-emerald-200 hover:to-teal-300 text-[#071714] transition-all shadow-lg shadow-emerald-500/15"
          >
            + New Upload
          </button>

          {authUser ? (
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-xs text-slate-400 truncate">{authUser.email}</span>
              <button
                type="button"
                onClick={onSignOut}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shrink-0"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full px-3 py-2 rounded-xl text-xs font-medium bg-white/[0.045] hover:bg-white/[0.08] text-slate-200 border border-white/10 transition-colors"
            >
              Sign In
            </button>
          )}

          <div className="rounded-2xl bg-gradient-to-br from-[#14232a] to-[#111923] border border-emerald-200/10 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">Environment</span>
              <StatusBadge
                label={authUser ? 'Supabase Live' : 'Not Signed In'}
                variant={authUser ? 'Completed' : 'Pending'}
              />
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {authUser
                ? 'Synced with your authenticated Supabase workspace.'
                : 'Sign in to persist recordings and tasks to Supabase.'}
            </p>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="lg:hidden px-4 pt-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}