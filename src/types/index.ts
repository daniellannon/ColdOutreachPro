export interface Prospect {
  id: string;
  workspaceId: string;
  name: string;
  linkedinUrl: string;
  title: string;
  company: string;
  email: string;
  workExperience: string;
  socialLinks: string[];
  companyInfo: string;
  notes: string;
  dossier?: ResearchDossier;
  score?: number;
  scoreReasoning?: string;
  qualificationStatus: 'pending' | 'qualified' | 'rejected';
  qualificationReason?: string;
  createdAt: string;
}

export interface ICP {
  industryFocus: string;
  painPoints: string[];
  businessSize: string;
  budget: string;
  decisionMaker: string;
}

export interface EmailTemplate {
  subject: string;
  body: string;
}

export interface ResearchDossier {
  snapshot: {
    hq?: string;
    headcount?: string;
    funding?: string;
    growth?: string;
  };
  triggers: Array<{ type: string; description: string; date?: string; source?: string }>;
  stack: Array<{ tool: string; source?: string }>;
  pains: string[];
  hooks: Array<{ type: string; description: string; source?: string }>;
  score: number;
  scoreReasoning: string;
  sources: Array<{ label: string; url?: string }>;
}

export interface ColdEmailDraft {
  variant: 'pain' | 'trigger' | 'curiosity';
  subject: string;
  body: string;
  wordCount: number;
  selfCheck: {
    underWordLimit: boolean;
    provesResearch: boolean;
    lowFrictionCta: boolean;
    couldBeSentTo1000: boolean;
  };
}

export interface ColdEmailOutput {
  variants: ColdEmailDraft[];
}

export interface ObjectionClassification {
  intent:
    | 'positive_interest'
    | 'soft_no'
    | 'hard_no'
    | 'wrong_person'
    | 'send_info'
    | 'unsubscribe'
    | 'ambiguous';
  confidence: number;
  reasoning: string;
  suggestedBranch: string;
  draftResponse: string;
  handoffRequired: boolean;
}

export type ThreadStatus = 'outbound_sent' | 'replied' | 'closed';

export interface Message {
  id: string;
  workspaceId: string;
  threadId: string;
  prospectId: string;
  direction: 'outbound' | 'inbound';
  agent: 'agent2' | 'agent3' | 'agent4' | 'agent5' | 'human' | null;
  variant: 'pain' | 'trigger' | 'curiosity' | null;
  subject: string;
  body: string;
  status: 'draft' | 'queued' | 'sent' | 'failed';
  approvalStatus: 'auto' | 'pending' | 'approved' | 'rejected';
  createdAt: string;
  sentAt?: string;
}

export interface Thread {
  id: string;
  workspaceId: string;
  prospectId: string;
  channel: 'email' | 'linkedin';
  status: ThreadStatus;
  lastIntent?: string;
  lastActivityAt: string;
  classification?: ObjectionClassification;
}
