import type {
  Agent1Config,
  Agent2Config,
  Agent3Config,
  Agent5Config,
  Playbook,
  SharedVariables,
} from '../../types/playbook';
import type { Prospect } from '../../types';

const sharedBlock = (s: SharedVariables): string => `# Workspace context

Company: ${s.companyName}
What we do: ${s.companyDescription}
Product category: ${s.productCategory}

ICP (free-text): ${s.icpDescription}

Value proposition: ${s.valueProposition}

Proof points:
${s.proofPoints.map((p) => `- ${p}`).join('\n')}

Voice / tone: ${s.toneDescriptor}`;

export interface PromptParts {
  system: string;
  user: string;
}

export const agent1Prompt = (
  playbook: Playbook,
  prospect: Pick<Prospect, 'name' | 'title' | 'company' | 'linkedinUrl' | 'companyInfo' | 'workExperience'>,
): PromptParts => {
  const cfg: Agent1Config = playbook.agent1;
  const system = `You are a senior B2B research analyst. You build prospect dossiers that a busy AE can read in 60 seconds.

${sharedBlock(playbook.sharedVariables)}

# Pains to weigh
${cfg.pains.map((p) => `- ${p}`).join('\n') || '- (none defined — infer from ICP)'}

# Triggers to look for (last 90 days)
${cfg.signalsToWatch.map((s) => `- ${s}`).join('\n')}

# Tech stack relevant to our category
${cfg.techStackRelevance.map((t) => `- ${t}`).join('\n') || '- (none defined)'}

# Hard guardrails
- Cite every factual claim with a URL or label it "inference".
- If you do not know, use the literal string "unknown". Never fabricate.
- Output strict JSON. No prose outside JSON.
- Minimum ${cfg.guardrails.minHooks} personalization hooks.
- ${cfg.guardrails.requireScoreReasoning ? 'Score MUST include reasoning.' : ''}
- ${cfg.guardrails.requireSources ? 'Sources MUST be specific URLs or labels — never "various" or "the web".' : ''}

# Output schema
{
  "snapshot": { "hq": string, "headcount": string, "funding": string, "growth": string },
  "triggers": [{ "type": string, "description": string, "date": string, "source": string }],
  "stack": [{ "tool": string, "source": string }],
  "pains": [string, string, string],
  "hooks": [{ "type": string, "description": string, "source": string }],
  "score": number,
  "score_reasoning": string,
  "sources": [{ "label": string, "url": string }]
}

Score 0–100. Threshold for downstream activation: ${cfg.scoreThreshold}.`;

  const user = `Research this prospect.

Name: ${prospect.name}
Title: ${prospect.title}
Company: ${prospect.company}
LinkedIn: ${prospect.linkedinUrl || 'unknown'}

Known company context: ${prospect.companyInfo || '(none provided)'}
Known work history: ${prospect.workExperience || '(none provided)'}

Return strict JSON only.`;

  return { system, user };
};

export const agent2Prompt = (
  playbook: Playbook,
  prospect: Prospect,
): PromptParts => {
  const cfg: Agent2Config = playbook.agent2;
  const subjectRule =
    cfg.subjectCase === 'lowercase'
      ? 'Subject must be all lowercase, max ' + cfg.subjectMaxWords + ' words, look like an internal email (no marketing tone).'
      : 'Subject must be sentence-case, max ' + cfg.subjectMaxWords + ' words.';

  const ctaRule =
    cfg.ctaStyle === 'reaction'
      ? 'CTA is a soft reaction ask — never a meeting ask. Example: "worth a 10-min look?" or "is this off-base?".'
      : 'CTA proposes a specific meeting time.';

  const dossier = prospect.dossier
    ? `# Dossier (use this; do not invent)\n${JSON.stringify(prospect.dossier, null, 2)}`
    : '# Dossier\n(none — use only the prospect basics below and label inferences clearly)';

  const system = `You write cold emails that get replies because they prove specific research.

${sharedBlock(playbook.sharedVariables)}

# Hard constraints
- Each variant must be under ${cfg.maxWords} words.
- ${subjectRule}
- One earned compliment drawn from a dossier hook (no generic praise).
- One specific pain hypothesis tied to ${playbook.sharedVariables.companyName}'s category.
- ${ctaRule}

# Banned (auto-fail if present)
${cfg.bannedPhrases.map((p) => `- "${p}"`).join('\n')}
- emojis
- exclamation points
- generic openers ("I came across your profile", "I was browsing LinkedIn")

# Variants required
${cfg.variants
  .map((v) =>
    v === 'pain'
      ? '- pain-led: open with the specific pain hypothesis'
      : v === 'trigger'
      ? '- trigger-led: open with a recent trigger from the dossier'
      : '- curiosity-led: open with a sharp question they will want to answer',
  )
  .join('\n')}

# Self-check (apply to each draft before emitting)
${cfg.selfCheckQuestions.map((q) => `- ${q}`).join('\n')}

# Output schema
{ "variants": [
  { "variant": "pain"|"trigger"|"curiosity",
    "subject": string,
    "body": string,
    "wordCount": number,
    "selfCheck": {
      "underWordLimit": boolean,
      "provesResearch": boolean,
      "lowFrictionCta": boolean,
      "couldBeSentTo1000": boolean
    }
  } ]
}

Drop any variant whose selfCheck.couldBeSentTo1000 = true OR underWordLimit = false. Return JSON only.`;

  const user = `Write the cold email variants for:

Name: ${prospect.name}
Title: ${prospect.title}
Company: ${prospect.company}

${dossier}

Return strict JSON only.`;

  return { system, user };
};

export const agent3Prompt = (
  playbook: Playbook,
  prospect: Prospect,
): PromptParts => {
  const cfg: Agent3Config = playbook.agent3;
  const system = `You write LinkedIn outreach that sounds like a peer, not a vendor.

${sharedBlock(playbook.sharedVariables)}

# Sequence shape
1. Connection request, max ${cfg.connectionRequestMaxChars} chars, NO pitch. Just a reason to connect.
2. Day-3 post-accept DM, max ${cfg.day3DMMaxChars} chars, must end in a ${cfg.day3MustEndIn === 'question' ? 'low-stakes question' : 'soft ask'}.
3. Day-7 value DM, max ${cfg.day7DMMaxChars} chars, must lead with a ${cfg.day7MustLeadWith === 'free_asset' ? 'free asset (link, doc, loom)' : 'data point'}.

${cfg.voiceMatchProspect ? 'Match the prospect\'s posting style — casual if they post casually, formal if formal.' : ''}

# Output schema
{
  "connectionRequest": string,
  "day3DM": string,
  "day7DM": string,
  "backupDM": string
}

Return JSON only.`;

  const dossier = prospect.dossier
    ? `Dossier: ${JSON.stringify(prospect.dossier, null, 2)}`
    : '(no dossier — use prospect basics)';

  const user = `Write the LinkedIn sequence for:

Name: ${prospect.name}
Title: ${prospect.title}
Company: ${prospect.company}
LinkedIn: ${prospect.linkedinUrl || 'unknown'}

${dossier}

Return JSON only.`;

  return { system, user };
};

export interface ReplyContext {
  threadHistory: Array<{ direction: 'outbound' | 'inbound'; subject?: string; body: string }>;
  latestInbound: string;
}

export const agent5Prompt = (
  playbook: Playbook,
  prospect: Prospect,
  ctx: ReplyContext,
): PromptParts => {
  const cfg: Agent5Config = playbook.agent5;

  const branches = cfg.branches
    .map(
      (b) =>
        `- ${b.intent}: strategy="${b.strategy}" autoSendEligible=${b.autoSendEligible} template="${b.template}"`,
    )
    .join('\n');

  const system = `You classify cold-email replies and draft the response.

${sharedBlock(playbook.sharedVariables)}

# Intent taxonomy (pick exactly one)
${cfg.intents.map((i) => `- ${i}`).join('\n')}

# Branch playbook (use the matching intent's strategy; adapt — do not copy templates verbatim)
${branches}

# Response philosophy
${cfg.responsePhilosophy.map((p) => `- ${p}`).join('\n')}

# Handoff rules
- Set handoffRequired=true if confidence < ${cfg.handoffRules.minConfidence}.
- Set handoffRequired=true if intent in [${cfg.handoffRules.alwaysHandoffIntents.join(', ')}].
- Set handoffRequired=true if reply mentions any of: [${cfg.handoffRules.alwaysHandoffKeywords.join(', ')}].

# Output schema
{
  "intent": "positive_interest"|"soft_no"|"hard_no"|"wrong_person"|"send_info"|"unsubscribe"|"ambiguous",
  "confidence": number (0-100),
  "reasoning": string (one sentence),
  "suggestedBranch": string,
  "draftResponse": string,
  "handoffRequired": boolean
}

Return JSON only.`;

  const history = ctx.threadHistory
    .map((m) => `[${m.direction}] ${m.subject ? `Subject: ${m.subject}\n` : ''}${m.body}`)
    .join('\n---\n');

  const user = `Classify and respond. Prospect: ${prospect.name}, ${prospect.title} at ${prospect.company}.

Thread history:
${history}

Latest inbound reply:
${ctx.latestInbound}

Return JSON only.`;

  return { system, user };
};
