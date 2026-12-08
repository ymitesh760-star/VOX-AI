import {
  Mic,
  Clock,
  CheckCircle2,
  ListTodo,
  ArrowUpRight,
  Sparkles,
  FileText
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage({
  recordings,
  tasks,
  onNavigate,
  onSelectRecording
}) {
  const totalSeconds = recordings.reduce((acc, r) => acc + (r.durationSeconds || 0), 0);
  const totalHours = (totalSeconds / 3600).toFixed(1);
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const pendingTasks = tasks.filter((t) => t.status !== 'Completed').length;

  const stats = [
    {
      label: 'Total Recordings',
      value: recordings.length,
      icon: Mic,
      accent: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
    },
    {
      label: 'Processed Hours',
      value: `${totalHours}h`,
      icon: Clock,
      accent: 'text-violet-400 bg-violet-500/10 border-violet-500/20'
    },
    {
      label: 'Tasks Generated',
      value: tasks.length,
      icon: ListTodo,
      accent: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
    },
    {
      label: 'Completed / Pending',
      value: `${completedTasks} / ${pendingTasks}`,
      icon: CheckCircle2,
      accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    }
  ];

  const completionRate = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Productivity Overview
          </h1>
          <p className="text-sm text-slate-400">
            Convert voice recordings into structured summaries and actionable tasks.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            Upload Audio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            View Tasks
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={stat.label} hover className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </span>
                <div className={`p-2 rounded-lg border ${stat.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-semibold text-white">{stat.value}</p>
            </GlassCard>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Recordings */}
        <GlassCard className="lg:col-span-2 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Recent Recordings</h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recordings.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center space-y-2">
                <p className="text-sm text-slate-400">No recordings available yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  Upload your first recording
                </button>
              </div>
            ) : (
              recordings.slice(0, 4).map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-slate-100 truncate">{rec.title}</p>
                    {rec.isDemo && <StatusBadge label="Demo" variant="Demo" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {rec.date} • {rec.duration} • {rec.speakers.length} speakers
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRecording(rec.id);
                      onNavigate('transcription');
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" /> Transcript
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRecording(rec.id);
                      onNavigate('intelligence');
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Insights
                  </button>
                </div>
              </div>
              ))
            )}
          </div>
        </GlassCard>

        {/* Task Completion & Quick Actions */}
        <GlassCard className="p-5 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-white">Task Completion</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {completedTasks} of {tasks.length} extracted tasks completed
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Progress</span>
              <span className="font-semibold text-blue-400">{completionRate}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Quick Actions
            </p>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-sm text-slate-200 transition-colors"
            >
              Process new meeting audio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('intelligence')}
              className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-sm text-slate-200 transition-colors"
            >
              Review AI action items
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-sm text-slate-200 transition-colors"
            >
              Export task sheet (CSV)
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
