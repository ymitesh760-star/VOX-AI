const rawApiUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5001/api'
).replace(/\/+$/, '');

const API_BASE_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers
    },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export function processAudioWithProgress(file, title, duration, recordingId, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE_URL}/recordings/process`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new Error(data.error || `Processing failed with status ${xhr.status}`));
        }
      } catch {
        reject(new Error('Invalid server response during processing.'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while processing audio.'));

    const formData = new FormData();
    formData.append('audio', file);
    if (title) formData.append('title', title);
    if (duration) formData.append('duration', duration);
    if (recordingId) formData.append('recordingId', recordingId);
    xhr.send(formData);
  });
}

export function uploadRecordingWithProgress(file, title, duration, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE_URL}/recordings/upload`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new Error(data.error || `Upload failed with status ${xhr.status}`));
        }
      } catch {
        reject(new Error('Invalid server response during upload.'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading audio.'));

    const formData = new FormData();
    formData.append('audio', file);
    if (title) formData.append('title', title);
    if (duration) formData.append('duration', duration);
    xhr.send(formData);
  });
}

export const api = {
  checkHealth: () => request('/health'),
  getRecordings: () => request('/recordings'),
  getRecordingById: (id) => request(`/recordings/${id}`),
  deleteRecording: (id) => request(`/recordings/${id}`, { method: 'DELETE' }),
  transcribeRecording: (id) => request(`/recordings/${id}/transcribe`, { method: 'POST' }),
  summarizeRecording: (id) => request(`/recordings/${id}/summarize`, { method: 'POST' }),
  extractTasks: (id) => request(`/recordings/${id}/extract-tasks`, { method: 'POST' }),
  getTasks: () => request('/tasks'),
  createTask: (payload) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (id, payload) =>
    request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateTaskStatus: (id, status) =>
    request(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  sendAgentCommand: (command, confirmed = false, pendingTool = null) =>
    request('/agent/command', {
      method: 'POST',
      body: JSON.stringify({ command, confirmed, pendingTool })
    }),
  triggerWelcomeEmail: (accessToken) =>
    request('/auth/welcome', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` }
    })
};
