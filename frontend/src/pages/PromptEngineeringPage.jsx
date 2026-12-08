import { useState } from 'react';
import {
  Play,
  Download,
  CheckCircle2,
  GitBranch,
  ArrowRight
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';
import {
  PROMPT_STRATEGIES,
  TEST_FIXTURES,
  runDemoPrompt,
  validatePromptOutput
} from '../utils/promptEngineering';

const WORKFLOW_STEPS = [
  'Audio Upload',
  'Audio Validation',
  'Transcription',
  'Transcript Validation',
  'Summary Generation',
  'Action Extraction',
  'Task Validation',
  'Task Sheet'
];

export default function PromptEngineeringPage() {
  const [selectedPromptId, setSelectedPromptId] = useState(PROMPT_STRATEGIES[0].id);
  const [selectedFixtureId, setSelectedFixtureId] = useState(TEST_FIXTURES[0].id);
  const [promptText, setPromptText] = useState(PROMPT_STRATEGIES[0].template);
  const [comparisonResults, setComparisonResults] = useState([]);

  const activeFixture =
    TEST_FIXTURES.find((f) => f.id === selectedFixtureId) || TEST_FIXTURES[0];

  const handleSelectPrompt = (id) => {
    setSelectedPromptId(id);
    const found = PROMPT_STRATEGIES.find((p) => p.id === id);
    if (found) setPromptText(found.template);
  };

  const handleCompareAll = () => {
    const results = PROMPT_STRATEGIES.map((strategy) => {
      const output = runDemoPrompt(strategy.id, activeFixture);
      const validation = validatePromptOutput(output);
      return {
        strategy,
        output,
        validation
      };
    });
    setComparisonResults(results);
  };

  const testSuiteRows = TEST_FIXTURES.map((fixture) => {
    const output = runDemoPrompt('prompt-3', fixture);
    const validation = validatePromptOutput(output);
    return {
      id: fixture.id,
      title: fixture.title,
      audioStatus: fixture.audioStatus,
      status: validation.passed ? 'Pass (Demo)' : 'Fail',
      missingDetected: output.parsed.uncertainOrMissing.length,
      validJson: validation.checks.validJson
    };
  });

  const exportResults = (format) => {
    const payload = testSuiteRows;
    let content = '';
    let mime = 'application/json';
    let ext = 'json';

    if (format === 'csv') {
      const headers = ['ID', 'Test Case', 'Audio Status', 'Validation Status', 'Missing Info Detected', 'Valid JSON'];
      const rows = payload.map((r) =>
        [r.id, r.title, r.audioStatus, r.status, r.missingDetected, r.validJson]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      );
      content = [headers.join(','), ...rows].join('\n');
      mime = 'text/csv;charset=utf-8;';
      ext = 'csv';
    } else {
      content = JSON.stringify({ isDemo: true, generatedAt: new Date().toISOString(), results: payload }, null, 2);
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vox-ai-test-results.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Prompt Engineering &amp; Testing
            </h1>
            <StatusBadge label="Demo Evaluation" variant="Demo" />
          </div>
          <p className="text-sm text-slate-400 mt-0.5">
            Compare extraction strategies, validate JSON outputs, and inspect the 5 audio test fixtures.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportResults('csv')}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => exportResults('json')}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
        </div>
      </div>

      {/* Automation Workflow Diagram */}
      <GlassCard className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <GitBranch className="w-4 h-4 text-blue-400" /> Automation Pipeline Architecture
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {WORKFLOW_STEPS.map((step, idx) => (
            <div key={step} className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-medium text-slate-200">
                {step}
              </span>
              {idx < WORKFLOW_STEPS.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Prompt Editor & Fixture Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Prompt Strategy Editor</h2>
            <select
              value={selectedPromptId}
              onChange={(e) => handleSelectPrompt(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#070B14] border border-slate-800 text-xs text-slate-200"
            >
              {PROMPT_STRATEGIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={7}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            className="w-full p-3 rounded-xl bg-[#070B14] border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">Verified Transcript Fixture</h2>
            <select
              value={selectedFixtureId}
              onChange={(e) => setSelectedFixtureId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#070B14] border border-slate-800 text-xs text-slate-200 max-w-[240px]"
            >
              {TEST_FIXTURES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </select>
          </div>
          <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800 text-xs text-slate-300 whitespace-pre-wrap min-h-[120px]">
            {activeFixture.transcript}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-amber-300">{activeFixture.audioStatus}</span>
            <button
              type="button"
              onClick={handleCompareAll}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" /> Compare All 3 Prompts
            </button>
          </div>
        </GlassCard>
      </div>

      {/* Prompt Comparison Results */}
      {comparisonResults.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {comparisonResults.map(({ strategy, output, validation }) => (
            <GlassCard key={strategy.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">{strategy.name}</h3>
                <StatusBadge
                  label={validation.passed ? 'Valid' : 'Invalid'}
                  variant={validation.passed ? 'Completed' : 'High'}
                />
              </div>
              <pre className="p-3 rounded-xl bg-[#070B14] border border-slate-800 text-[11px] text-slate-300 overflow-x-auto max-h-56">
                {output.raw}
              </pre>
            </GlassCard>
          ))}
        </div>
      )}

      {/* 5 Test Cases Dashboard */}
      <GlassCard className="p-5 space-y-4">
        <h2 className="text-base font-semibold text-white">5 Audio Test Cases &amp; Validation</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-4">Test Case</th>
                <th className="py-2.5 pr-4">Audio Fixture Status</th>
                <th className="py-2.5 pr-4">Missing Info Detected</th>
                <th className="py-2.5 pr-4">JSON Valid</th>
                <th className="py-2.5">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {testSuiteRows.map((row) => (
                <tr key={row.id} className="text-slate-300">
                  <td className="py-3 pr-4 font-medium text-white">{row.title}</td>
                  <td className="py-3 pr-4 text-amber-300">{row.audioStatus}</td>
                  <td className="py-3 pr-4">{row.missingDetected}</td>
                  <td className="py-3 pr-4">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </td>
                  <td className="py-3">
                    <StatusBadge label={row.status} variant="Completed" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
