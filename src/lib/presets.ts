import type {
  Agent1Config,
  Agent2Config,
  Agent3Config,
  Agent4Config,
  Agent5Config,
  Playbook,
  SharedVariables,
  Workspace,
} from '../types/playbook';

const defaultAgent1 = (): Agent1Config => ({
  scoreThreshold: 60,
  pains: [],
  signalsToWatch: [
    'funding round in last 90 days',
    'executive change in last 90 days',
    'hiring spike for relevant roles',
    'recent product launch',
    'layoffs or restructuring',
  ],
  techStackRelevance: [],
  guardrails: {
    requireSources: true,
    requireScoreReasoning: true,
    minHooks: 3,
  },
});

const defaultAgent2 = (): Agent2Config => ({
  maxWords: 90,
  subjectMaxWords: 5,
  subjectCase: 'lowercase',
  variants: ['pain', 'trigger', 'curiosity'],
  bannedPhrases: [
    'hope this finds you well',
    'circling back',
    'just checking in',
    'synergy',
    'leverage',
    'unlock',
    'empower',
  ],
  ctaStyle: 'reaction',
  selfCheckQuestions: [
    "Could this have been sent to 1,000 others?",
    "Does line 1 prove specific research?",
    "Is the CTA low-friction?",
    "Is it under the word limit?",
  ],
});

const defaultAgent3 = (): Agent3Config => ({
  connectionRequestMaxChars: 280,
  day3DMMaxChars: 400,
  day3MustEndIn: 'question',
  day7DMMaxChars: 500,
  day7MustLeadWith: 'free_asset',
  voiceMatchProspect: true,
});

const defaultAgent4 = (): Agent4Config => ({
  totalTouches: 7,
  windowDays: 21,
  angleProgression: [
    { touch: 2, angle: 'case_study_or_data' },
    { touch: 3, angle: 'pattern_interrupt' },
    { touch: 4, angle: 'peer_social_proof' },
    { touch: 5, angle: 'direct_short_ask' },
    { touch: 6, angle: 'resource_drop_no_ask' },
    { touch: 7, angle: 'warm_breakup' },
  ],
  bannedPhrases: ['just bumping this up', 'as I mentioned', 'following up on my last'],
  channelOrder: ['email', 'linkedin', 'email', 'linkedin', 'email'],
  stateBranching: {
    softNoPauseDays: 60,
    softNoResumeAtTouch: 6,
    ghostArchiveDays: 90,
    resurfaceOnNewTrigger: true,
  },
});

const defaultAgent5 = (): Agent5Config => ({
  intents: [
    'positive_interest',
    'soft_no',
    'hard_no',
    'wrong_person',
    'send_info',
    'unsubscribe',
    'ambiguous',
  ],
  handoffRules: {
    minConfidence: 75,
    alwaysHandoffIntents: ['positive_interest'],
    alwaysHandoffKeywords: ['pricing', 'price', 'legal', 'contract', 'security review', 'procurement'],
  },
  branches: [
    {
      intent: 'positive_interest',
      strategy: 'Confirm interest, propose 2 concrete times, do not pitch further.',
      template: 'Glad this resonated. Are you open {time1} or {time2}? I will keep it 15 min.',
      autoSendEligible: false,
    },
    {
      intent: 'soft_no',
      strategy: 'Acknowledge timing, leave the door open, offer one piece of value tied to the original pain.',
      template: 'Totally get it. I will send one short piece tied to {pain} so it is there if it ever becomes a priority.',
      autoSendEligible: true,
    },
    {
      intent: 'hard_no',
      strategy: 'Thank, remove, do not argue.',
      template: 'Appreciated the reply — I will close the loop on my end.',
      autoSendEligible: true,
    },
    {
      intent: 'wrong_person',
      strategy: 'Thank, ask for the right contact, do not pitch.',
      template: 'Apologies for the bad routing — who is the best person to reach on {topic}?',
      autoSendEligible: true,
    },
    {
      intent: 'send_info',
      strategy: 'Send ONE specific resource tied to their stated context. Never a generic deck.',
      template: 'Here is the one most relevant: {resource}. Happy to walk through it if useful.',
      autoSendEligible: false,
    },
    {
      intent: 'unsubscribe',
      strategy: 'Acknowledge, confirm removal, no further contact.',
      template: 'Got it — removed. Apologies for the noise.',
      autoSendEligible: true,
    },
    {
      intent: 'ambiguous',
      strategy: 'Ask one clarifying question. Do not assume intent.',
      template: 'Quick check — is that a "not now" or a "not relevant at all"? Either is fine, just want to respect your inbox.',
      autoSendEligible: false,
    },
  ],
  responsePhilosophy: [
    'Never argue, never sell harder against a "no".',
    'Match the prospect\'s length and energy.',
    'For "send info" requests, send ONE specific resource — never a generic deck.',
    'Adapt wording — do not copy templates verbatim.',
  ],
});

export interface PresetDefinition {
  workspace: Workspace;
  playbook: Playbook;
}

const makePlaybook = (
  workspaceId: string,
  name: string,
  sharedVariables: SharedVariables,
  overrides: Partial<Pick<Playbook, 'agent1' | 'agent2' | 'agent3' | 'agent4' | 'agent5'>> = {},
): Playbook => ({
  id: `pb_${workspaceId}`,
  workspaceId,
  name,
  version: 1,
  isActive: true,
  sharedVariables,
  agent1: overrides.agent1 ?? defaultAgent1(),
  agent2: overrides.agent2 ?? defaultAgent2(),
  agent3: overrides.agent3 ?? defaultAgent3(),
  agent4: overrides.agent4 ?? defaultAgent4(),
  agent5: overrides.agent5 ?? defaultAgent5(),
  promptCacheKey: '',
  updatedAt: new Date().toISOString(),
});

export const INSIGHT_TV_PRESET: PresetDefinition = (() => {
  const workspace: Workspace = {
    id: 'ws_insight_tv',
    name: 'Insight TV',
    slug: 'insight-tv',
    createdAt: new Date().toISOString(),
  };
  const shared: SharedVariables = {
    companyName: 'Insight TV',
    companyDescription:
      '4K factual entertainment network and content studio distributing premium documentaries and lifestyle programming across OTT, FAST and pay-TV platforms.',
    icpDescription:
      'Heads of Content, Acquisitions, and Programming at streaming platforms (FAST channels, AVOD/SVOD), regional broadcasters, and connected-TV aggregators looking to fill 4K factual entertainment slots.',
    valueProposition:
      'Ready-to-air 4K factual catalogue with audience-tested performance data, flexible licensing windows, and zero post-production lift for the partner.',
    proofPoints: [
      '500+ hours of 4K UHD factual content already licensed across 200+ platforms',
      'Average 22% lift in dwell-time vs. partner baseline on lifestyle slots',
      'Multi-region deals closed with Samsung TV Plus, LG Channels, Pluto TV',
    ],
    toneDescriptor: 'Confident, peer-to-peer, content-industry vernacular. No fluff, no consultant-speak. Sounds like a programmer DMing another programmer.',
    productCategory: 'Premium factual content licensing for OTT/FAST',
  };
  const agent1 = defaultAgent1();
  agent1.pains = [
    'Empty 4K shelves on a FAST/AVOD service',
    'High cost-per-hour of original commissions',
    'Audience drop-off on stale lifestyle slots',
    'Regional rights complexity slowing onboarding',
  ];
  agent1.signalsToWatch = [
    'launched new FAST channel in last 90 days',
    'announced 4K/UHD push',
    'hired Head of Content / Acquisitions in last 90 days',
    'partnership announcement with a CTV manufacturer',
    'regional expansion announcement',
  ];
  agent1.techStackRelevance = ['Amagi', 'Wurl', 'Frequency', 'Brightcove', 'Vionlabs'];

  const agent2 = defaultAgent2();
  agent2.maxWords = 80;
  agent2.bannedPhrases = [...agent2.bannedPhrases, 'best-in-class', 'partner ecosystem'];

  return {
    workspace,
    playbook: makePlaybook(workspace.id, 'Insight TV — Content Licensing v1', shared, {
      agent1,
      agent2,
    }),
  };
})();

export const GROWTHWORKS_PRESET: PresetDefinition = (() => {
  const workspace: Workspace = {
    id: 'ws_growthworks',
    name: 'Growthworks',
    slug: 'growthworks',
    createdAt: new Date().toISOString(),
  };
  const shared: SharedVariables = {
    companyName: 'Growthworks',
    companyDescription:
      'Fractional revenue ops and sales-coaching firm helping Series A–C B2B SaaS companies install rep coaching cadences, pipeline hygiene, and forecast accuracy.',
    icpDescription:
      'VP Sales, CRO, and Head of Revenue Ops at $5M–$50M ARR B2B SaaS companies with 5–40 reps, post-Series A, where forecast accuracy is < 80% and managers are not running structured coaching.',
    valueProposition:
      'A 90-day install that lifts forecast accuracy by 15+ pts and rep ramp by 30%, run by senior operators (ex-VPs at companies you know) — not a course, not a tool.',
    proofPoints: [
      '+18pt forecast accuracy lift across 12 portfolio companies in the last 18 months',
      '30% faster rep ramp at a $20M ARR PLG-led SaaS (case study available)',
      'Senior operators only — every engagement led by an ex-VP of Sales',
    ],
    toneDescriptor: 'Consultative, evidence-led, slightly contrarian. Speaks plainly about messy revenue ops. Avoids hype. Asks one sharp question.',
    productCategory: 'Fractional revenue ops & sales coaching',
  };
  const agent1 = defaultAgent1();
  agent1.pains = [
    'Forecast accuracy below 80%',
    'New reps taking 9+ months to ramp',
    'Managers not running structured 1:1 coaching',
    'Pipeline coverage masking deal quality issues',
    'Board pressure post-Series A/B on rep productivity',
  ];
  agent1.signalsToWatch = [
    'raised Series A/B/C in last 90 days',
    'new CRO or VP Sales hire',
    'hiring spike for AE/SDR roles',
    'missed quarter / soft re-forecast in public commentary',
    'open RevOps Manager role',
  ];
  agent1.techStackRelevance = ['Salesforce', 'HubSpot', 'Gong', 'Clari', 'Outreach', 'Salesloft'];

  const agent2 = defaultAgent2();
  agent2.maxWords = 90;
  agent2.ctaStyle = 'reaction';

  const agent5 = defaultAgent5();
  agent5.responsePhilosophy = [
    ...agent5.responsePhilosophy,
    'Lead with one specific observation about their funnel — not a question about their business.',
  ];

  return {
    workspace,
    playbook: makePlaybook(workspace.id, 'Growthworks — RevOps Install v1', shared, {
      agent1,
      agent2,
      agent5,
    }),
  };
})();

export const ALL_PRESETS: PresetDefinition[] = [INSIGHT_TV_PRESET, GROWTHWORKS_PRESET];
