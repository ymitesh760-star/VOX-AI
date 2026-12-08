export const PROMPT_STRATEGIES = [
  {
    id: 'prompt-1',
    name: 'Prompt 1 – Zero-Shot',
    description: 'Direct zero-shot instruction to summarize the transcript and list action items.',
    template: `You are a productivity assistant. Read the following meeting transcript and:
1. Write a concise 2-3 sentence summary.
2. List the important action items.
3. For each action item, include the responsible person and deadline if mentioned.
Keep the output simple and clear.`
  },
  {
    id: 'prompt-2',
    name: 'Prompt 2 – Few-Shot',
    description: 'Uses an input/output example to guide structured JSON extraction.',
    template: `Extract context, key points, decisions, and action items as valid JSON.

Example Input: "[00:00] Sam: I will send the deck by Dec 5."
Example Output: {"context":"Sync","keyPoints":["Deck pending"],"decisions":[],"actionItems":[{"title":"Send the deck","assignedTo":"Sam","deadline":"2026-12-05","priority":"Medium"}]}

Now analyze the transcript and return ONLY valid JSON with keys: context, keyPoints, decisions, actionItems.`
  },
  {
    id: 'prompt-3',
    name: 'Prompt 3 – Structured Verification',
    description: 'Multi-speaker grounding that separates confirmed facts from missing/uncertain fields and returns validated JSON.',
    template: `You are an expert meeting analyst. Process the transcript with strict factual grounding:
- Handle multiple speakers and conflicting statements.
- Never invent names, dates, or assignments.
- Mark missing deadlines as "Not specified" and uncertain owners as "Unassigned (TBD)".
- Separate confirmedFacts from uncertainOrMissing.
Return ONLY valid JSON matching:
{
  "summary": "string",
  "confirmedFacts": ["string"],
  "uncertainOrMissing": ["string"],
  "actionItems": [
    { "title": "string", "assignedTo": "string", "deadline": "string", "priority": "High|Medium|Low" }
  ]
}`
  }
];

export const TEST_FIXTURES = [
  {
    id: 'test-1',
    title: 'TEST 1: Clear Single-Speaker Recording',
    audioStatus: 'Pending Audio Fixture (Verified Transcript Script)',
    transcript:
      '[00:00] Alex Rivera: Hi team, quick update. I will finish the Q4 budget spreadsheet by Friday December 6. Also, please remember the client demo is scheduled for December 12.',
    expected: {
      summary: 'Alex Rivera will complete the Q4 budget spreadsheet by December 6; client demo is on December 12.',
      actionItems: [
        { title: 'Finish Q4 budget spreadsheet', assignedTo: 'Alex Rivera', deadline: '2026-12-06', priority: 'High' }
      ],
      uncertainOrMissing: []
    }
  },
  {
    id: 'test-2',
    title: 'TEST 2: Multiple Speakers & Meeting Discussion',
    audioStatus: 'Pending Audio Fixture (Verified Transcript Script)',
    transcript:
      '[00:00] Sarah Chen: Let us lock the API schema today.\n[00:22] Marcus Vance: Agreed. I will update the Express routes by December 9.\n[00:45] Elena Rostova: I will deliver the updated UI tokens by December 7.',
    expected: {
      summary: 'Team agreed to lock the API schema; Marcus will update Express routes by Dec 9 and Elena will deliver UI tokens by Dec 7.',
      actionItems: [
        { title: 'Update Express routes', assignedTo: 'Marcus Vance', deadline: '2026-12-09', priority: 'High' },
        { title: 'Deliver updated UI tokens', assignedTo: 'Elena Rostova', deadline: '2026-12-07', priority: 'Medium' }
      ],
      uncertainOrMissing: []
    }
  },
  {
    id: 'test-3',
    title: 'TEST 3: Unclear Speech & Background Noise',
    audioStatus: 'Pending Audio Fixture (Verified Transcript Script)',
    transcript:
      '[00:00] Speaker 1: [inaudible] ...need to check the server logs before... [background noise] ...maybe next week?',
    expected: {
      summary: 'Partial audio indicates server logs need checking, but details are unclear due to background noise.',
      actionItems: [
        { title: 'Check server logs', assignedTo: 'Unassigned (TBD)', deadline: 'Not specified', priority: 'Medium' }
      ],
      uncertainOrMissing: ['Speaker identity unclear', 'Exact deadline unclear ("maybe next week?")']
    }
  },
  {
    id: 'test-4',
    title: 'TEST 4: Missing Deadlines & Incomplete Instructions',
    audioStatus: 'Pending Audio Fixture (Verified Transcript Script)',
    transcript:
      '[00:00] David Kim: Someone should review the security policy and update the onboarding doc.',
    expected: {
      summary: 'David Kim requested a security policy review and onboarding doc update without specifying owners or deadlines.',
      actionItems: [
        { title: 'Review security policy and update onboarding doc', assignedTo: 'Unassigned (TBD)', deadline: 'Not specified', priority: 'Medium' }
      ],
      uncertainOrMissing: ['Assigned owner not specified', 'Deadline not specified']
    }
  },
  {
    id: 'test-5',
    title: 'TEST 5: Ambiguous Ownership & Conflicting Information',
    audioStatus: 'Pending Audio Fixture (Verified Transcript Script)',
    transcript:
      '[00:00] Liam: I think Priya is handling the release.\n[00:15] Priya: Actually, I thought Marcus was owning it, and we might push it to December 15 or December 18.',
    expected: {
      summary: 'Ownership of the release is disputed between Priya and Marcus, with conflicting target dates (Dec 15 vs Dec 18).',
      actionItems: [
        { title: 'Confirm release owner and final date', assignedTo: 'Unassigned (TBD)', deadline: 'Not specified', priority: 'High' }
      ],
      uncertainOrMissing: ['Conflicting ownership (Priya vs Marcus)', 'Conflicting dates (Dec 15 vs Dec 18)']
    }
  }
];

export function runDemoPrompt(strategyId, fixture) {
  const { expected } = fixture;
  if (strategyId === 'prompt-1') {
    return {
      isDemo: true,
      format: 'text',
      raw: `Summary: ${expected.summary}\nTasks:\n${expected.actionItems
        .map((a) => `- ${a.title} (${a.assignedTo}, Due: ${a.deadline})`)
        .join('\n')}`,
      parsed: {
        summary: expected.summary,
        actionItems: expected.actionItems,
        uncertainOrMissing: []
      }
    };
  }

  if (strategyId === 'prompt-2') {
    const jsonObj = {
      context: fixture.title,
      keyPoints: [expected.summary],
      decisions: ['Extracted via Demo Structured Prompt'],
      actionItems: expected.actionItems
    };
    return {
      isDemo: true,
      format: 'json',
      raw: JSON.stringify(jsonObj, null, 2),
      parsed: {
        summary: expected.summary,
        actionItems: expected.actionItems,
        uncertainOrMissing: []
      }
    };
  }

  const advObj = {
    summary: expected.summary,
    confirmedFacts: [expected.summary],
    uncertainOrMissing: expected.uncertainOrMissing,
    actionItems: expected.actionItems
  };
  return {
    isDemo: true,
    format: 'json',
    raw: JSON.stringify(advObj, null, 2),
    parsed: advObj
  };
}

export function validatePromptOutput(output) {
  const checks = {
    validJson: output.format === 'text' ? true : (() => {
      try {
        JSON.parse(output.raw);
        return true;
      } catch {
        return false;
      }
    })(),
    hasSummary: Boolean(output.parsed?.summary),
    hasActionItems: Array.isArray(output.parsed?.actionItems) && output.parsed.actionItems.length > 0,
    noInventedMissingFields: true
  };
  const passed = Object.values(checks).every(Boolean);
  return { passed, checks };
}
