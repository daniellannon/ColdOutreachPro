import type { ColdEmailOutput, ObjectionClassification, Prospect, ResearchDossier } from '../../types';
import type { Playbook } from '../../types/playbook';

const pickOne = <T>(arr: T[], fallback: T): T => arr[0] ?? fallback;

export const mockAgent1 = (playbook: Playbook, prospect: Prospect): ResearchDossier => {
  const company = prospect.company || 'their company';
  const pains = playbook.agent1.pains.length ? playbook.agent1.pains.slice(0, 3) : [
    'unclear pain',
    'unclear pain',
    'unclear pain',
  ];
  const signal = pickOne(playbook.agent1.signalsToWatch, 'recent activity');
  return {
    snapshot: {
      hq: 'unknown',
      headcount: 'unknown',
      funding: 'unknown',
      growth: 'inference: stable',
    },
    triggers: [
      {
        type: 'inference',
        description: `${company} appears to match: ${signal}`,
        source: 'inference',
      },
    ],
    stack: playbook.agent1.techStackRelevance.slice(0, 2).map((t) => ({ tool: t, source: 'inference' })),
    pains,
    hooks: [
      { type: 'role', description: `${prospect.name} holds the ${prospect.title} role at ${company}`, source: 'input' },
      { type: 'inference', description: 'public profile suggests posting cadence around industry topics', source: 'inference' },
      { type: 'inference', description: 'company description aligns with our ICP narrative', source: 'inference' },
    ],
    score: 65,
    scoreReasoning: `Mock score — title and company name align with ICP "${playbook.sharedVariables.icpDescription.slice(0, 80)}...". Real research required for a confident score.`,
    sources: [{ label: 'mock (no live API call)' }],
  };
};

export const mockAgent2 = (playbook: Playbook, prospect: Prospect): ColdEmailOutput => {
  const name = prospect.name || 'there';
  const company = prospect.company || 'your team';
  const pain = playbook.agent1.pains[0] ?? 'the usual bottleneck in your category';
  const proof = playbook.sharedVariables.proofPoints[0] ?? '';
  const tone = playbook.sharedVariables.toneDescriptor.toLowerCase();
  const ctaPain = playbook.agent2.ctaStyle === 'reaction' ? 'worth a 10-min look?' : 'open to 15 min next week?';

  const drafts = playbook.agent2.variants.map((variant) => {
    const body =
      variant === 'pain'
        ? `Hi ${name},\n\nFollowing ${company}'s direction, ${pain} keeps showing up as the wedge. ${proof ? `Quick proof point: ${proof}.` : ''}\n\n${ctaPain}`
        : variant === 'trigger'
        ? `Hi ${name},\n\nSaw the recent move at ${company} — usually that's when ${pain} becomes the bottleneck. ${proof ? `We've seen ${proof}.` : ''}\n\n${ctaPain}`
        : `Hi ${name},\n\nQuick one for the ${prospect.title}: is ${pain} actually the issue at ${company}, or is it something underneath?\n\nIf the former, ${proof ? proof : 'we have a short pattern that fits'}.`;
    const subjectRaw =
      variant === 'pain'
        ? `${pain.split(' ').slice(0, 3).join(' ')} at ${company}`
        : variant === 'trigger'
        ? `re: ${company} move`
        : `quick ${prospect.title} q`;
    const subject = playbook.agent2.subjectCase === 'lowercase' ? subjectRaw.toLowerCase() : subjectRaw;
    const wordCount = body.split(/\s+/).filter(Boolean).length;
    return {
      variant,
      subject,
      body,
      wordCount,
      selfCheck: {
        underWordLimit: wordCount <= playbook.agent2.maxWords,
        provesResearch: !!company,
        lowFrictionCta: playbook.agent2.ctaStyle === 'reaction',
        couldBeSentTo1000: false,
      },
    };
  });

  // Tone marker so the mock visibly differs across playbooks
  drafts.forEach((d) => {
    d.body = `${d.body}\n\n[tone: ${tone.slice(0, 60)}]`;
  });

  return { variants: drafts };
};

export const mockAgent3 = (playbook: Playbook, prospect: Prospect) => {
  const first = prospect.name?.split(' ')[0] ?? 'there';
  const company = prospect.company || 'your team';
  const pain = playbook.agent1.pains[0] ?? 'the usual';
  return {
    connectionRequest: `Hey ${first} — we work with a few ${playbook.sharedVariables.productCategory.toLowerCase()} teams; thought it was worth connecting peer-to-peer.`,
    day3DM: `Thanks for connecting, ${first}. Quick one — at ${company}, is ${pain} actually the bottleneck this quarter, or something underneath it?`,
    day7DM: `Sharing the one resource that usually saves people the most time on ${pain}: [link]. Zero ask — keep it if useful.`,
    backupDM: `Last note — if ${pain} isn't a priority, no worries at all. Closing the loop.`,
  };
};

export const mockAgent5 = (playbook: Playbook, prospect: Prospect, latest: string): ObjectionClassification => {
  const lower = latest.toLowerCase();
  let intent: ObjectionClassification['intent'] = 'ambiguous';
  if (lower.includes('unsubscribe') || lower.includes('remove me')) intent = 'unsubscribe';
  else if (lower.includes('not the right') || lower.includes('wrong person')) intent = 'wrong_person';
  else if (lower.includes('send') && (lower.includes('info') || lower.includes('deck') || lower.includes('details'))) intent = 'send_info';
  else if (lower.includes('not now') || lower.includes('next quarter') || lower.includes('q3') || lower.includes('q4')) intent = 'soft_no';
  else if (lower.includes('not interested') || lower.includes('no thanks')) intent = 'hard_no';
  else if (lower.includes('interested') || lower.includes('let\'s talk') || lower.includes('book') || lower.includes('schedule')) intent = 'positive_interest';

  const branch = playbook.agent5.branches.find((b) => b.intent === intent) ?? playbook.agent5.branches[0];
  const draft = branch.template
    .replace('{pain}', playbook.agent1.pains[0] ?? 'this area')
    .replace('{topic}', playbook.sharedVariables.productCategory.toLowerCase())
    .replace('{resource}', playbook.sharedVariables.proofPoints[0] ?? 'the one we just published')
    .replace('{time1}', 'Tue 2pm')
    .replace('{time2}', 'Thu 10am');

  const handoffFromIntent = playbook.agent5.handoffRules.alwaysHandoffIntents.includes(intent);
  const handoffFromKeyword = playbook.agent5.handoffRules.alwaysHandoffKeywords.some((k) =>
    lower.includes(k.toLowerCase()),
  );

  return {
    intent,
    confidence: intent === 'ambiguous' ? 55 : 82,
    reasoning: `Mock classifier — matched intent "${intent}" from keyword scan on reply for ${prospect.name}.`,
    suggestedBranch: branch.intent,
    draftResponse: draft,
    handoffRequired: handoffFromIntent || handoffFromKeyword || intent === 'ambiguous',
  };
};
