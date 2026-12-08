// In-memory store for Phase 3 (Firebase Firestore integration planned for Phase 6)

const recordings = [
  {
    id: 'rec-001',
    title: 'Q4 Product Roadmap & Sprint Planning',
    fileName: 'q4-product-roadmap.mp3',
    storedFileName: null,
    mimeType: 'audio/mpeg',
    sizeBytes: 23488102,
    duration: '24:18',
    status: 'Processed',
    isDemo: true,
    createdAt: '2026-12-02T10:00:00.000Z',
    transcript: [
      {
        id: 't1',
        time: '00:00',
        speaker: 'Sarah Chen',
        text: 'Alright everyone, thanks for joining. Today we need to lock in the Q4 product roadmap.'
      },
      {
        id: 't2',
        time: '00:42',
        speaker: 'Marcus Vance',
        text: 'From engineering, the audio ingestion service is ready. We need to finalize timeout handling by December 10.'
      }
    ],
    summary: {
      overview:
        'The team reviewed Q4 roadmap milestones for the voice-to-action pipeline and aligned on engineering and design deliverables.',
      keyPoints: [
        'Audio ingestion service is ready for integration.',
        'Whisper transcription timeout handling needs finalization.'
      ],
      decisions: ['Lock Q4 product roadmap scope around the voice-to-action pipeline.'],
      uncertainOrMissing: ['Security review owner is unassigned (TBD).'],
      isDemo: true
    }
  }
];

const tasks = [
  {
    id: 'task-101',
    title: 'Finalize Whisper transcription timeout handling',
    description: 'Ensure long audio files gracefully handle timeout and retry states.',
    assignedTo: 'Marcus Vance',
    deadline: '2026-12-10',
    priority: 'High',
    status: 'In Progress',
    recordingId: 'rec-001',
    createdAt: '2026-12-02T10:30:00.000Z',
    isDemo: true
  }
];

export const store = {
  recordings,
  tasks
};
