export function formatSeconds(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function exportTasksToCsv(tasks) {
  const headers = ['ID', 'Title', 'Description', 'Assigned To', 'Deadline', 'Priority', 'Status'];
  const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = tasks.map((t) =>
    [t.id, t.title, t.description, t.assignee, t.deadline, t.priority, t.status]
      .map(escapeCell)
      .join(',')
  );
  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `vox-ai-tasks-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadTranscriptTxt(recording) {
  if (!recording) return;
  const lines = [
    `VOX AI Transcript - ${recording.title}`,
    `Date: ${recording.date} | Duration: ${recording.duration}`,
    `Mode: ${recording.isDemo ? 'DEMO DATA' : 'LIVE'}`,
    '----------------------------------------',
    '',
    ...recording.transcript.map((item) => `[${item.time}] ${item.speaker}: ${item.text}`)
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${recording.id}-transcript.txt`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
