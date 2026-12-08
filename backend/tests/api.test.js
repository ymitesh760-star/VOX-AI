import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';

let server;
let baseUrl;
let uploadedRecordingId;
let createdTaskId;

before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('VOX AI Backend API Tests', () => {
  it('1-2. Health endpoint responds with ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(body.aiProvider, 'demo');
  });

  it('3. Valid audio upload succeeds', async () => {
    const form = new FormData();
    const blob = new Blob([Buffer.from('ID3demo-mp3-content')], { type: 'audio/mpeg' });
    form.append('audio', blob, 'test-meeting.mp3');
    form.append('title', 'Test Meeting');

    const res = await fetch(`${baseUrl}/api/recordings/upload`, {
      method: 'POST',
      body: form
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.title, 'Test Meeting');
    assert.equal(body.data.isDemo, true);
    uploadedRecordingId = body.data.id;
  });

  it('4. Invalid file upload is rejected', async () => {
    const form = new FormData();
    const blob = new Blob(['plain text'], { type: 'text/plain' });
    form.append('audio', blob, 'notes.txt');

    const res = await fetch(`${baseUrl}/api/recordings/upload`, {
      method: 'POST',
      body: form
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('5. Recording retrieval works', async () => {
    const listRes = await fetch(`${baseUrl}/api/recordings`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.ok(listBody.data.some((r) => r.id === uploadedRecordingId));

    const singleRes = await fetch(`${baseUrl}/api/recordings/${uploadedRecordingId}`);
    assert.equal(singleRes.status, 200);
    const singleBody = await singleRes.json();
    assert.equal(singleBody.data.id, uploadedRecordingId);
  });

  it('6. Demo transcription works', async () => {
    const res = await fetch(`${baseUrl}/api/recordings/${uploadedRecordingId}/transcribe`, {
      method: 'POST'
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.isDemo, true);
    assert.ok(Array.isArray(body.data) && body.data.length > 0);

    const getRes = await fetch(`${baseUrl}/api/recordings/${uploadedRecordingId}/transcript`);
    assert.equal(getRes.status, 200);
  });

  it('7. Summary generation and action extraction work', async () => {
    const sumRes = await fetch(`${baseUrl}/api/recordings/${uploadedRecordingId}/summarize`, {
      method: 'POST'
    });
    assert.equal(sumRes.status, 200);
    const sumBody = await sumRes.json();
    assert.equal(sumBody.isDemo, true);
    assert.ok(sumBody.data.overview);

    const actRes = await fetch(`${baseUrl}/api/recordings/${uploadedRecordingId}/extract-tasks`, {
      method: 'POST'
    });
    assert.equal(actRes.status, 201);
  });

  it('8. Task creation and update work', async () => {
    const createRes = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Verify API endpoints',
        assignedTo: 'Marcus Vance',
        priority: 'High'
      })
    });
    assert.equal(createRes.status, 201);
    const createBody = await createRes.json();
    createdTaskId = createBody.data.id;

    const patchRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Completed' })
    });
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.data.status, 'Completed');
  });

  it('9. Task and recording deletion work', async () => {
    const delTaskRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}`, {
      method: 'DELETE'
    });
    assert.equal(delTaskRes.status, 200);

    const delRecRes = await fetch(`${baseUrl}/api/recordings/${uploadedRecordingId}`, {
      method: 'DELETE'
    });
    assert.equal(delRecRes.status, 200);
  });

  it('10. Error handling returns 404 and 400 appropriately', async () => {
    const notFoundRes = await fetch(`${baseUrl}/api/recordings/non-existent-id`);
    assert.equal(notFoundRes.status, 404);

    const badTaskRes = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '' })
    });
    assert.equal(badTaskRes.status, 400);
  });
});
