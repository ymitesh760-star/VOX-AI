import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import AudioStudioPage from './pages/AudioStudioPage';
import TranscriptionPage from './pages/TranscriptionPage';
import AiIntelligencePage from './pages/AiIntelligencePage';
import TaskManagerPage from './pages/TaskManagerPage';
import HistoryPage from './pages/HistoryPage';
import PromptEngineeringPage from './pages/PromptEngineeringPage';
import SettingsPage from './pages/SettingsPage';
import { DEMO_RECORDINGS, INITIAL_TASKS } from './utils/demoData';
import { api, uploadRecordingWithProgress } from './services/api';
import AuthModal from './components/AuthModal';
import VoiceAssistant from './components/VoiceAssistant';
import {
  getCurrentSupabaseUser,
  onSupabaseAuthChange,
  signOutSupabase,
  fetchSupabaseRecordings,
  fetchSupabaseTasks,
  upsertSupabaseTask,
  deleteSupabaseTask,
  deleteSupabaseRecording,
  getSupabaseAudioPlaybackUrl,
  saveSupabaseTranscript,
  upsertSupabaseRecording
} from './services/supabaseService';

function normalizeRecording(rec) {
  const speakers = Array.from(
    new Set((rec.transcript || []).map((t) => t.speaker).filter(Boolean))
  );
  const parts = String(rec.duration || '00:00').split(':').map(Number);
  const durationSeconds =
    rec.durationSeconds ?? (parts.length === 2 ? parts[0] * 60 + parts[1] : 0);

  const summary = rec.summary && typeof rec.summary === 'object' ? rec.summary : {};
  const transcript = Array.isArray(rec.transcript) ? rec.transcript : [];
  return {
    ...rec,
    fileName: rec.fileName || rec.file_name || '',
    duration: rec.duration || '00:00',
    size: rec.size || (rec.sizeBytes ? ((rec.sizeBytes / (1024 * 1024)).toFixed(2) + ' MB') : '0 MB'),
    date: rec.date || ((rec.createdAt || rec.created_at) ? String(rec.createdAt || rec.created_at).slice(0, 10) : ''),
    durationSeconds,
    transcript,
    speakers: rec.speakers?.length ? rec.speakers : speakers,
    intelligence: rec.intelligence || {
      summary: summary.overview || 'No summary generated yet.',
      keyPoints: Array.isArray(summary.keyPoints) ? summary.keyPoints : [],
      decisions: Array.isArray(summary.decisions) ? summary.decisions : [],
      uncertainOrMissing: Array.isArray(summary.uncertainOrMissing) ? summary.uncertainOrMissing : [],
      extractedActions: Array.isArray(summary.extractedActions) ? summary.extractedActions : []
    }
  };
}

function normalizeTask(task) {
  return {
    ...task,
    assignee: task.assignee || task.assignedTo || 'Unassigned (TBD)'
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [recordings, setRecordings] = useState([]);
  const [activeRecordingId, setActiveRecordingId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [backendOnline, setBackendOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [authUser, setAuthUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    getCurrentSupabaseUser().then((user) => {
      if (mounted) setAuthUser(user);
    });
    const unsubscribe = onSupabaseAuthChange(async (user) => {
      if (!mounted) return;
      setAuthUser(user);
      if (user) {
        try {
          const [sbRecs, sbTasks] = await Promise.all([
            fetchSupabaseRecordings(),
            fetchSupabaseTasks()
          ]);
          if (mounted) {
            if (sbRecs?.length) setRecordings(sbRecs.map(normalizeRecording));
            if (sbTasks?.length) setTasks(sbTasks.map(normalizeTask));
          }
        } catch (err) {
          if (mounted) setApiError(err.message);
        }
      }
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadInitialData() {
      try {
        await api.checkHealth();
        const [recRes, taskRes] = await Promise.all([
          api.getRecordings(),
          api.getTasks()
        ]);
        if (!mounted) return;
        const normalizedRecs = (recRes.data || []).map(normalizeRecording);
        const normalizedTasks = (taskRes.data || []).map(normalizeTask);
        setRecordings(normalizedRecs);
        if (normalizedRecs[0]) setActiveRecordingId(normalizedRecs[0].id);
        setTasks(normalizedTasks);
        setBackendOnline(true);
        setApiError('');
      } catch {
        if (!mounted) return;
        setBackendOnline(false);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadInitialData();
    return () => {
      mounted = false;
    };
  }, []);

  const activeRecording =
    recordings.find((r) => r.id === activeRecordingId) || recordings[0] || null;

  const handleReprocessRecording = async (recording) => {
    try {
      setApiError('');
      if (!backendOnline) {
        throw new Error('AI backend is offline. Configure VITE_API_BASE_URL to your deployed backend, then redeploy the frontend.');
      }
      if (!authUser) throw new Error('Please sign in before reprocessing this saved recording.');
      const storagePath = recording.storagePath || recording.summary?.storagePath;
      if (!storagePath) {
        throw new Error('Original audio file is not linked to this recording in Supabase Storage. Upload the audio again from Audio Studio.');
      }

      const signedUrl = await getSupabaseAudioPlaybackUrl(storagePath);
      const audioResponse = await fetch(signedUrl);
      if (!audioResponse.ok) throw new Error('Could not download the original audio from Supabase Storage.');
      const audioBlob = await audioResponse.blob();
      const fileName = recording.fileName || recording.file_name || (recording.title + '.mp3');
      const audioFile = new File([audioBlob], fileName, {
        type: audioBlob.type || 'audio/mpeg'
      });

      const uploadResult = await uploadRecordingWithProgress(
        audioFile,
        recording.title,
        recording.duration || '00:00',
        () => {}
      );
      const backendRecording = uploadResult.data;
      const transcriptResult = await api.transcribeRecording(backendRecording.id);
      const segments = transcriptResult.data || [];
      if (!segments.some((segment) => segment.text?.trim())) {
        throw new Error('No speech was detected. Try a clear voice recording rather than silence or background music.');
      }

      const [summaryResult, tasksResult] = await Promise.all([
        api.summarizeRecording(backendRecording.id),
        api.extractTasks(backendRecording.id)
      ]);
      const summary = summaryResult.data || {};
      const extractedActions = (tasksResult.data || []).map((task) => ({
        title: task.title,
        description: task.description || '',
        assignee: task.assignedTo || task.assigned_to || 'Unassigned (TBD)',
        deadline: task.deadline || 'Not specified',
        priority: task.priority || 'Medium'
      }));

      await saveSupabaseTranscript({
        id: 'tr-' + recording.id,
        recording_id: recording.id,
        user_id: authUser.id,
        transcript_text: segments.map((segment) => (segment.speaker || 'Speaker') + ': ' + segment.text).join('\n'),
        segments,
        speakers: [...new Set(segments.map((segment) => segment.speaker).filter(Boolean))]
      });

      const saved = await upsertSupabaseRecording({
        id: recording.id,
        user_id: authUser.id,
        title: recording.title,
        file_name: fileName,
        duration: recording.duration || '00:00',
        status: 'Processed',
        transcript: segments,
        summary: { ...summary, storagePath, extractedActions }
      });

      const refreshed = normalizeRecording({
        ...saved,
        fileName,
        transcript: segments,
        summary: saved.summary,
        intelligence: {
          summary: summary.overview || 'No summary generated.',
          keyPoints: summary.keyPoints || [],
          decisions: summary.decisions || [],
          uncertainOrMissing: summary.uncertainOrMissing || [],
          extractedActions
        }
      });
      setRecordings((previous) => previous.map((item) =>
        item.id === recording.id ? refreshed : item
      ));

      const savedTasks = await Promise.all((tasksResult.data || []).map((task, index) =>
        upsertSupabaseTask({
          id: 'task-' + recording.id + '-' + Date.now() + '-' + index,
          user_id: authUser.id,
          recording_id: recording.id,
          title: task.title,
          description: task.description || '',
          assigned_to: task.assignedTo || 'Unassigned (TBD)',
          deadline: task.deadline || 'Not specified',
          priority: task.priority || 'Medium',
          status: 'Pending'
        })
      ));
      if (savedTasks.length) {
        setTasks((previous) => [...savedTasks.map(normalizeTask), ...previous]);
      }
      return true;
    } catch (error) {
      setApiError(error.message || 'Could not reprocess this recording.');
      return false;
    }
  };

  const handleProcessComplete = (newRecording, newTasks = []) => {
    const normalized = normalizeRecording(newRecording);
    setRecordings((prev) => [normalized, ...prev]);
    setActiveRecordingId(normalized.id);
    if (newTasks.length > 0) {
      setTasks((prev) => [...newTasks.map(normalizeTask), ...prev]);
    }
  };

  const handleAddExtractedTasks = async (actions, recordingId) => {
    if (!actions?.length) return;
    const existingTitles = new Set(
      tasks
        .filter((t) => t.recordingId === recordingId)
        .map((t) => t.title.toLowerCase())
    );
    const uniqueActions = actions.filter(
      (act) => act.title && !existingTitles.has(act.title.toLowerCase())
    );
    if (!uniqueActions.length) return;

    if (authUser) {
      try {
        const saved = await Promise.all(
          uniqueActions.map((act, idx) =>
            upsertSupabaseTask({
              id: `task-${Date.now()}-${idx}`,
              user_id: authUser.id,
              recording_id: recordingId || null,
              title: act.title,
              description: act.description || 'Added from AI Intelligence',
              assigned_to: act.assignee || act.assignedTo || 'Unassigned',
              deadline: act.deadline || 'Not specified',
              priority: act.priority || 'Medium',
              status: 'Pending'
            })
          )
        );
        setTasks((prev) => [...saved.map(normalizeTask), ...prev]);
        return;
      } catch (err) {
        setApiError(err.message);
        return;
      }
    }

    if (backendOnline) {
      try {
        const res = await api.extractTasks(recordingId);
        const created = (res.data || []).map(normalizeTask);
        setTasks((prev) => [...created, ...prev]);
        return;
      } catch (err) {
        setApiError(err.message);
      }
    }
    const localTasks = actions.map((act, idx) => ({
      id: `task-${Date.now()}-${idx}`,
      title: act.title,
      description: 'Added from AI Intelligence',
      assignee: act.assignee || act.assignedTo || 'Unassigned (TBD)',
      deadline: act.deadline || 'Not specified',
      priority: act.priority || 'Medium',
      status: 'Pending',
      recordingId,
      isDemo: true
    }));
    setTasks((prev) => [...localTasks, ...prev]);
  };

  const handleToggleTask = async (taskId) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    const nextStatus = target.status === 'Completed' ? 'Pending' : 'Completed';

    if (authUser) {
      try {
        const updatedRow = await upsertSupabaseTask({
          id: target.id,
          user_id: authUser.id,
          recording_id: target.recordingId || null,
          title: target.title,
          description: target.description || '',
          assigned_to: target.assignee || 'Unassigned',
          deadline: target.deadline || 'Not specified',
          priority: target.priority || 'Medium',
          status: nextStatus
        });
        const normalized = normalizeTask(updatedRow);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? normalized : t)));
        return;
      } catch (err) {
        setApiError(err.message);
        return;
      }
    }

    if (backendOnline) {
      try {
        const res = await api.updateTaskStatus(taskId, nextStatus);
        const updated = normalizeTask(res.data);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
        return;
      } catch (err) {
        setApiError(err.message);
        return;
      }
    }

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );
  };

  const handleSaveTask = async (savedTask) => {
    const exists = tasks.some((t) => t.id === savedTask.id);
    if (authUser) {
      try {
        const savedRow = await upsertSupabaseTask({
          id: savedTask.id,
          user_id: authUser.id,
          recording_id: savedTask.recordingId || null,
          title: savedTask.title,
          description: savedTask.description || '',
          assigned_to: savedTask.assignee || 'Unassigned',
          deadline: savedTask.deadline || 'Not specified',
          priority: savedTask.priority || 'Medium',
          status: savedTask.status || 'Pending'
        });
        const normalized = normalizeTask(savedRow);
        setTasks((prev) =>
          exists
            ? prev.map((t) => (t.id === normalized.id ? normalized : t))
            : [normalized, ...prev]
        );
        return;
      } catch (err) {
        setApiError(err.message);
        return;
      }
    }
    if (backendOnline) {
      try {
        const payload = {
          title: savedTask.title,
          description: savedTask.description,
          assignedTo: savedTask.assignee,
          deadline: savedTask.deadline,
          priority: savedTask.priority,
          status: savedTask.status
        };
        const res = exists
          ? await api.updateTask(savedTask.id, payload)
          : await api.createTask(payload);
        const normalized = normalizeTask(res.data);
        setTasks((prev) =>
          exists
            ? prev.map((t) => (t.id === normalized.id ? normalized : t))
            : [normalized, ...prev]
        );
        return;
      } catch (err) {
        setApiError(err.message);
        return;
      }
    }

    setTasks((prev) =>
      exists
        ? prev.map((t) => (t.id === savedTask.id ? savedTask : t))
        : [savedTask, ...prev]
    );
  };

  const handleDeleteTask = async (taskId) => {
    if (authUser) {
      try {
        await deleteSupabaseTask(taskId);
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        return;
      } catch (err) {
        setApiError(err.message);
        return;
      }
    }
    if (backendOnline) {
      try {
        await api.deleteTask(taskId);
      } catch (err) {
        setApiError(err.message);
        return;
      }
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleDeleteRecording = async (recId) => {
    const target = recordings.find((recording) => recording.id === recId);
    if (!target) {
      setApiError('This recording is no longer in the current list. Refresh History.');
      return;
    }

    try {
      setApiError('');
      // Signed-in recordings live in Supabase, not the backend's in-memory demo store.
      if (authUser) {
        await deleteSupabaseRecording(target);
      } else if (backendOnline) {
        await api.deleteRecording(recId);
      }

      setRecordings((prev) => {
        const next = prev.filter((recording) => recording.id !== recId);
        if (activeRecordingId === recId) {
          setActiveRecordingId(next[0]?.id || null);
        }
        return next;
      });
      setTasks((prev) => prev.map((task) =>
        task.recordingId === recId ? { ...task, recordingId: null } : task
      ));
    } catch (err) {
      setApiError(err.message || 'Could not delete this recording.');
    }
  };

  const renderPage = () => {
    if (loading) {
      return (
        <div className="p-12 text-center text-sm text-slate-400">
          Connecting to VOX AI workspace...
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardPage
            recordings={recordings}
            tasks={tasks}
            onNavigate={setActiveTab}
            onSelectRecording={setActiveRecordingId}
          />
        );
      case 'studio':
        return (
          <AudioStudioPage
            backendOnline={backendOnline}
            onProcessComplete={handleProcessComplete}
            onNavigate={setActiveTab}
          />
        );
      case 'transcription':
        return <TranscriptionPage recording={activeRecording} onReprocess={handleReprocessRecording} />;
      case 'intelligence':
        return (
          <AiIntelligencePage
            recording={activeRecording}
            onReprocess={handleReprocessRecording}
            onAddExtractedTasks={handleAddExtractedTasks}
            onNavigate={setActiveTab}
          />
        );
      case 'tasks':
        return (
          <TaskManagerPage
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onSaveTask={handleSaveTask}
            onDeleteTask={handleDeleteTask}
          />
        );
      case 'history':
        return (
          <HistoryPage
            recordings={recordings}
            onSelectRecording={setActiveRecordingId}
            onDeleteRecording={handleDeleteRecording}
            onNavigate={setActiveTab}
          />
        );
      case 'prompts':
        return <PromptEngineeringPage />;
      case 'settings':
        return <SettingsPage authUser={authUser} />;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      activeRecording={activeRecording}
      authUser={authUser}
      onOpenAuth={() => setAuthModalOpen(true)}
      onSignOut={() => signOutSupabase().catch((err) => setApiError(err.message))}
    >
      {apiError && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
          <span>{apiError}</span>
          <button
            type="button"
            onClick={() => setApiError('')}
            className="underline hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}
      {!loading && !backendOnline && (
        <div className="mb-4 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
          Backend offline — running with local Demo Mode sample data.
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <VoiceAssistant
        onDataMutated={async () => {
          if (!backendOnline) return;
          try {
            const [recRes, taskRes] = await Promise.all([
              api.getRecordings(),
              api.getTasks()
            ]);
            setRecordings((recRes.data || []).map(normalizeRecording));
            setTasks((taskRes.data || []).map(normalizeTask));
          } catch {
            // ignore refresh error
          }
        }}
      />
    </DashboardLayout>
  );
}
