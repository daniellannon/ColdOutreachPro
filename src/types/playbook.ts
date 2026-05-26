export interface SharedVariables {
  companyName: string;
  companyDescription: string;
  icpDescription: string;
  valueProposition: string;
  proofPoints: string[];
  toneDescriptor: string;
  productCategory: string;
}

export interface Agent1Config {
  scoreThreshold: number;
  pains: string[];
  signalsToWatch: string[];
  techStackRelevance: string[];
  guardrails: {
    requireSources: boolean;
    requireScoreReasoning: boolean;
    minHooks: number;
  };
}

export type ColdEmailVariant = 'pain' | 'trigger' | 'curiosity';

export interface Agent2Config {
  maxWords: number;
  subjectMaxWords: number;
  subjectCase: 'lowercase' | 'sentence';
  variants: ColdEmailVariant[];
  bannedPhrases: string[];
  ctaStyle: 'reaction' | 'meeting';
  selfCheckQuestions: string[];
}

export interface Agent3Config {
  connectionRequestMaxChars: number;
  day3DMMaxChars: number;
  day3MustEndIn: 'question' | 'soft_ask';
  day7DMMaxChars: number;
  day7MustLeadWith: 'free_asset' | 'data';
  voiceMatchProspect: boolean;
}

export interface Agent4AngleStep {
  touch: number;
  angle: string;
}

export interface Agent4Config {
  totalTouches: number;
  windowDays: number;
  angleProgression: Agent4AngleStep[];
  bannedPhrases: string[];
  channelOrder: ('email' | 'linkedin')[];
  stateBranching: {
    softNoPauseDays: number;
    softNoResumeAtTouch: number;
    ghostArchiveDays: number;
    resurfaceOnNewTrigger: boolean;
  };
}

export type ReplyIntent =
  | 'positive_interest'
  | 'soft_no'
  | 'hard_no'
  | 'wrong_person'
  | 'send_info'
  | 'unsubscribe'
  | 'ambiguous';

export interface Agent5Branch {
  intent: ReplyIntent;
  strategy: string;
  template: string;
  autoSendEligible: boolean;
}

export interface Agent5Config {
  intents: ReplyIntent[];
  handoffRules: {
    minConfidence: number;
    alwaysHandoffIntents: ReplyIntent[];
    alwaysHandoffKeywords: string[];
  };
  branches: Agent5Branch[];
  responsePhilosophy: string[];
}

export interface Playbook {
  id: string;
  workspaceId: string;
  name: string;
  version: number;
  isActive: boolean;
  sharedVariables: SharedVariables;
  agent1: Agent1Config;
  agent2: Agent2Config;
  agent3: Agent3Config;
  agent4: Agent4Config;
  agent5: Agent5Config;
  promptCacheKey: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export type AgentId = 'agent1' | 'agent2' | 'agent3' | 'agent4' | 'agent5';
