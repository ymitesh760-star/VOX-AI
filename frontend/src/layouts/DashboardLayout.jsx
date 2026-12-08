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
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0A101D]/95 border-r border-slate-800/80 backdrop-blur-xl flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <AudioWaveform className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-white block leading-none">
                VOX AI
              </span>
              <span className="text-[11px] text-slate-400">Voice-to-Action</span>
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

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-3">
          <button
            type="button"
            onClick={() => handleNav('studio')}
            className="w-full px-3.5 py-2 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-md shadow-blue-600/20"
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
              className="w-full px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              Sign In
            </button>
          )}

          <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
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

      {/* Main content */}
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
