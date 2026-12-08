import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, X, Send, RotateCcw, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../services/api';

const SpeechRecognition =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

export default function VoiceAssistant({ onDataMutated }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | listening | processing | speaking
  const [muted, setMuted] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([]);
  const [pendingConfirm, setPendingConfirm] = useState(null);
  const [error, setError] = useState('');

  const recognitionRef = useRef(null);
  const lastCommandRef = useRef('');

  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = (text) => {
    if (muted || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setStatus('speaking');
    utterance.onend = () => setStatus('idle');
    utterance.onerror = () => setStatus('idle');
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
  };

  const executeCommand = async (text, confirmed = false, pendingTool = null) => {
    const clean = String(text || '').trim();
    if (!clean && !confirmed) return;
    if (!confirmed && clean === lastCommandRef.current && status === 'processing') return;
    lastCommandRef.current = clean;

    setError('');
    setStatus('processing');
    if (!confirmed) {
      setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    }

    try {
      const res = await api.sendAgentCommand(clean, confirmed, pendingTool);
      const reply = res.message || 'Done.';
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);

      if (res.requiresConfirmation && res.pendingTool) {
        setPendingConfirm(res.pendingTool);
      } else {
        setPendingConfirm(null);
      }

      if (res.mutated && onDataMutated) {
        onDataMutated();
      }

      speak(reply);
      if (muted || !window.speechSynthesis) setStatus('idle');
    } catch (err) {
      const msg = err.message || 'Failed to process voice command.';
      setError(msg);
      setStatus('idle');
    }
  };

  const startListening = async () => {
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser. Use the typed command input below.');
      return;
    }
    setError('');
    stopSpeaking();

    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      } catch (micErr) {
        if (micErr.name === 'NotAllowedError') {
          setError('Microphone permission denied. Allow microphone access or use typed commands below.');
        } else {
          setError('No microphone available. Please connect a microphone or use typed commands below.');
        }
        return;
      }
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setStatus('listening');
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        executeCommand(transcript);
      } else {
        setStatus('idle');
      }
    };
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setError('Microphone permission denied. Allow microphone access or use typed commands below.');
      } else if (event.error === 'service-not-allowed') {
        setError('Browser speech service is blocked in this browser. Please use the typed command input below or try Chrome/Edge.');
      } else if (event.error === 'audio-capture') {
        setError('No microphone detected. Please check your audio input device.');
      } else {
        setError(`Speech recognition error: ${event.error}. You can type your command below.`);
      }
      setStatus('idle');
    };
    recognition.onend = () => {
      setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setStatus('idle');
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const cmd = inputText.trim();
    setInputText('');
    executeCommand(cmd);
  };

  return (
    <>
      {/* Floating Microphone Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle VOX Voice Assistant"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-xl shadow-blue-600/30 flex items-center justify-center transition-transform hover:scale-105"
      >
        <Mic className="w-6 h-6" />
      </button>

      {/* Expandable Assistant Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-24 right-6 z-50 w-[92vw] max-w-sm rounded-2xl border border-slate-800 bg-[#0D1322]/95 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">VOX Voice Agent</h3>
                <p className="text-[11px] text-blue-400 capitalize">{status}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label={muted ? 'Unmute voice' : 'Mute voice'}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                {status === 'speaking' && (
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="p-1.5 rounded-lg text-amber-400 hover:bg-slate-800"
                    aria-label="Stop speaking"
                  >
                    <Square className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setPendingConfirm(null);
                    setError('');
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Reset conversation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Close voice assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="p-4 space-y-2.5 max-h-64 overflow-y-auto text-xs">
              {messages.length === 0 && (
                <p className="text-slate-400 text-center py-4">
                  Try: &ldquo;Show all my pending tasks&rdquo; or &ldquo;Create a task to finish my assignment tomorrow&rdquo;.
                </p>
              )}
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-2.5 rounded-xl max-w-[85%] ${
                    m.role === 'user'
                      ? 'ml-auto bg-blue-600/20 border border-blue-500/30 text-blue-100'
                      : 'bg-slate-900 border border-slate-800 text-slate-200'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {pendingConfirm && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2">
                  <span className="text-amber-200">Confirm action?</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => executeCommand('', true, pendingConfirm)}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-medium"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingConfirm(null)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              {error && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
                  {error}
                </div>
              )}
            </div>

            {/* Controls */}
            <form
              onSubmit={handleTextSubmit}
              className="p-3 border-t border-slate-800 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={status === 'listening' ? stopListening : startListening}
                className={`p-2.5 rounded-xl transition-colors ${
                  status === 'listening'
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-blue-600 hover:bg-blue-500 text-white'
                }`}
                aria-label={status === 'listening' ? 'Stop listening' : 'Start listening'}
              >
                {status === 'listening' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Speak or type a command..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#070B14] border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={status === 'processing'}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-50"
                aria-label="Send command"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
