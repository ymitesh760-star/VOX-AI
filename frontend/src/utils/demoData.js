export const DEMO_RECORDINGS = [
  {
    id: 'rec-001',
    title: 'Q4 Product Roadmap & Sprint Planning',
    fileName: 'q4-product-roadmap.mp3',
    duration: '24:18',
    durationSeconds: 1458,
    size: '22.4 MB',
    date: '2026-12-02',
    status: 'Processed',
    isDemo: true,
    speakers: ['Sarah Chen', 'Marcus Vance', 'Elena Rostova'],
    transcript: [
      {
        id: 't1',
        time: '00:00',
        speaker: 'Sarah Chen',
        text: 'Alright everyone, thanks for joining. Today we need to lock in the Q4 product roadmap and assign owners for the voice-to-action pipeline.'
      },
      {
        id: 't2',
        time: '00:42',
        speaker: 'Marcus Vance',
        text: 'From engineering, the audio ingestion service is ready. We still need to finalize the Whisper transcription timeout handling by December 10.'
      },
      {
        id: 't3',
        time: '01:28',
        speaker: 'Elena Rostova',
        text: 'Design-wise, the Audio Studio waveform and Task Manager cards are approved. I will hand off the final tokens to frontend by Friday.'
      },
      {
        id: 't4',
        time: '02:15',
        speaker: 'Sarah Chen',
        text: 'Great. Let us also schedule a security review for the file upload endpoint. Owner is still TBD—we will confirm in tomorrow’s standup.'
      }
    ],
    intelligence: {
      summary:
        'The team reviewed Q4 roadmap milestones for the voice-to-action pipeline. Engineering confirmed audio ingestion readiness, Design approved the Audio Studio and Task Manager UI, and a security review for file uploads was requested.',
      keyPoints: [
        'Audio ingestion service is ready for integration.',
        'Whisper transcription timeout handling needs finalization.',
        'Audio Studio waveform and Task Manager UI designs are approved.',
        'Security review for the file upload endpoint is required.'
      ],
      decisions: [
        'Lock Q4 product roadmap scope around the voice-to-action pipeline.',
        'Proceed with approved Audio Studio and Task Manager design tokens.'
      ],
      uncertainOrMissing: [
        'Owner for the file upload endpoint security review is unassigned (marked TBD).',
        'Exact date for the security review was not specified.'
      ],
      extractedActions: [
        {
          title: 'Finalize Whisper transcription timeout handling',
          assignee: 'Marcus Vance',
          deadline: '2026-12-10',
          priority: 'High'
        },
        {
          title: 'Hand off final design tokens to frontend',
          assignee: 'Elena Rostova',
          deadline: '2026-12-06',
          priority: 'Medium'
        },
        {
          title: 'Conduct security review for file upload endpoint',
          assignee: 'Unassigned (TBD)',
          deadline: 'Not specified',
          priority: 'High'
        }
      ]
    }
  },
  {
    id: 'rec-002',
    title: 'Client Onboarding Sync – Acme Corp',
    fileName: 'acme-onboarding-sync.wav',
    duration: '15:40',
    durationSeconds: 940,
    size: '14.8 MB',
    date: '2026-12-01',
    status: 'Processed',
    isDemo: true,
    speakers: ['David Kim', 'Priya Patel'],
    transcript: [
      {
        id: 't1',
        time: '00:00',
        speaker: 'David Kim',
        text: 'Welcome Priya. Let us walk through Acme Corp’s onboarding checklist and API access timeline.'
      },
      {
        id: 't2',
        time: '00:55',
        speaker: 'Priya Patel',
        text: 'Thanks David. Our team needs SSO documentation by December 8 so IT can configure staging.'
      },
      {
        id: 't3',
        time: '01:40',
        speaker: 'David Kim',
        text: 'Understood. I will send the SSO setup guide and sandbox credentials tomorrow morning.'
      }
    ],
    intelligence: {
      summary:
        'Onboarding sync with Acme Corp covering SSO documentation and sandbox credential delivery.',
      keyPoints: [
        'Acme Corp IT team requires SSO documentation for staging setup.',
        'Sandbox credentials will be shared the following morning.'
      ],
      decisions: [
        'Prioritize SSO documentation delivery ahead of staging configuration.'
      ],
      uncertainOrMissing: [
        'Production go-live date was not mentioned in the recording.'
      ],
      extractedActions: [
        {
          title: 'Send SSO setup guide and sandbox credentials to Acme Corp',
          assignee: 'David Kim',
          deadline: '2026-12-08',
          priority: 'High'
        }
      ]
    }
  },
  {
    id: 'rec-003',
    title: 'Weekly Engineering Standup',
    fileName: 'eng-standup-nov29.m4a',
    duration: '11:05',
    durationSeconds: 665,
    size: '9.2 MB',
    date: '2026-11-29',
    status: 'Processed',
    isDemo: true,
    speakers: ['Marcus Vance', 'Liam O’Connor'],
    transcript: [
      {
        id: 't1',
        time: '00:00',
        speaker: 'Liam O’Connor',
        text: 'I finished the CSV export utility for the Task Manager. Next up is adding unit tests for empty states.'
      },
      {
        id: 't2',
        time: '00:38',
        speaker: 'Marcus Vance',
        text: 'Nice. Please open a PR by Wednesday so we can include it in the release candidate.'
      }
    ],
    intelligence: {
      summary:
        'Brief engineering standup covering completion of the CSV export utility and upcoming unit tests.',
      keyPoints: [
        'CSV export utility for Task Manager is complete.',
        'Unit tests for empty states are in progress.'
      ],
      decisions: ['Include CSV export and unit tests in the next release candidate.'],
      uncertainOrMissing: ['Exact release candidate cut-off time was not stated.'],
      extractedActions: [
        {
          title: 'Add unit tests for Task Manager empty states and open PR',
          assignee: 'Liam O’Connor',
          deadline: '2026-12-04',
          priority: 'Medium'
        }
      ]
    }
  }
];

export const INITIAL_TASKS = [
  {
    id: 'task-101',
    title: 'Finalize Whisper transcription timeout handling',
    description: 'Ensure long audio files gracefully handle timeout and retry states.',
    assignee: 'Marcus Vance',
    deadline: '2026-12-10',
    priority: 'High',
    status: 'In Progress',
    recordingId: 'rec-001',
    isDemo: true
  },
  {
    id: 'task-102',
    title: 'Hand off final design tokens to frontend',
    description: 'Deliver spacing, glassmorphism, and accent color tokens for Audio Studio.',
    assignee: 'Elena Rostova',
    deadline: '2026-12-06',
    priority: 'Medium',
    status: 'Completed',
    recordingId: 'rec-001',
    isDemo: true
  },
  {
    id: 'task-103',
    title: 'Conduct security review for file upload endpoint',
    description: 'Verify MIME type validation, file size limits, and safe storage.',
    assignee: 'Unassigned (TBD)',
    deadline: 'Not specified',
    priority: 'High',
    status: 'Pending',
    recordingId: 'rec-001',
    isDemo: true
  },
  {
    id: 'task-104',
    title: 'Send SSO setup guide and sandbox credentials to Acme Corp',
    description: 'Share documentation and staging credentials with Priya Patel.',
    assignee: 'David Kim',
    deadline: '2026-12-08',
    priority: 'High',
    status: 'Pending',
    recordingId: 'rec-002',
    isDemo: true
  },
  {
    id: 'task-105',
    title: 'Add unit tests for Task Manager empty states and open PR',
    description: 'Cover empty filter results and CSV export edge cases.',
    assignee: 'Liam O’Connor',
    deadline: '2026-12-04',
    priority: 'Medium',
    status: 'Completed',
    recordingId: 'rec-003',
    isDemo: true
  }
];
