import { useState } from 'react';
import { Play, Loader2 } from 'lucide-react';
import type { Playbook } from '../types/playbook';
import type { Prospect, ResearchDossier, ColdEmailOutput, ObjectionClassification } from '../types';
import { runAgent1, runAgent2, runAgent3, runAgent5, type RunResult } from '../lib/agents/runner';
import { agent1Prompt, agent2Prompt, agent3Prompt, agent5Prompt } from '../lib/agents/prompts';

type AgentRun =
  | { kind: 'agent1'; result: RunResult<ResearchDossier> }
  | { kind: 'agent2'; result: RunResult<ColdEmailOutput> }
  | { kind: 'agent3'; result: RunResult<{ connectionRequest: string; day3DM: string; day7DM: string; backupDM: string }> }
  | { kind: 'agent5'; result: RunResult<ObjectionClassification> };

interface Props {
  playbook: Playbook;
  prospect: Prospect;
  onDossierUpdate?: (d: ResearchDossier) => void;
}

export default function AgentRunPanel({ playbook, prospect, onDossierUpdate }: Props) {
  const [run, setRun] = useState<AgentRun | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPromptFor, setShowPromptFor] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('thanks for reaching out — not now, maybe q3');

  const go = async (
    kind: AgentRun['kind'],
    fn: () => Promise<RunResult<unknown>>,
  ) => {
    setBusy(kind);
    setError(null);
    try {
      const result = (await fn()) as never;
      setRun({ kind, result } as AgentRun);
      if (kind === 'agent1' && onDossierUpdate) {
        onDossierUpdate((result as RunResult<ResearchDossier>).output);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const gateBlocked = (prospect.score ?? 0) < playbook.agent1.scoreThreshold && !!prospect.dossier;

  const renderPromptToggle = (label: string, prompt: { system: string; user: string }) => (
    <div className="mt-3">
      <button
        onClick={() => setShowPromptFor(showPromptFor === label ? null : label)}
        className="text-xs text-blue-600 hover:underline"
      >
        {showPromptFor === label ? 'Hide assembled prompt' : 'Show assembled prompt'}
      </button>
      {showPromptFor === label && (
        <div className="mt-2 grid grid-cols-1 gap-2">
          <details open className="border rounded bg-gray-50 p-2">
            <summary className="text-xs font-semibold text-gray-700 cursor-pointer">SYSTEM (cached)</summary>
            <pre className="text-xs whitespace-pre-wrap mt-2 text-gray-800">{prompt.system}</pre>
          </details>
          <details className="border rounded bg-gray-50 p-2">
            <summary className="text-xs font-semibold text-gray-700 cursor-pointer">USER</summary>
            <pre className="text-xs whitespace-pre-wrap mt-2 text-gray-800">{prompt.user}</pre>
          </details>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <button
          onClick={() => go('agent1', () => runAgent1(playbook, prospect))}
          disabled={busy !== null}
          className="inline-flex items-center justify-center px-3 py-2 text-sm rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
        >
          {busy === 'agent1' ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Play className="w-4 h-4 mr-1" />}
          Agent 1 · Research
        </button>
        <button
          onClick={() => go('agent2', () => runAgent2(playbook, prospect))}
          disabled={busy !== null || gateBlocked}
          title={gateBlocked ? `Score ${prospect.score} below threshold ${playbook.agent1.scoreThreshold}` : ''}
          className="inline-flex items-center justify-center px-3 py-2 text-sm rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
        >
          {busy === 'agent2' ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Play className="w-4 h-4 mr-1" />}
          Agent 2 · Email
        </button>
        <button
          onClick={() => go('agent3', () => runAgent3(playbook, prospect))}
          disabled={busy !== null || gateBlocked}
          className="inline-flex items-center justify-center px-3 py-2 text-sm rounded bg-yellow-600 text-white hover:bg-yellow-700 disabled:opacity-50"
        >
          {busy === 'agent3' ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Play className="w-4 h-4 mr-1" />}
          Agent 3 · LinkedIn
        </button>
        <button
          onClick={() =>
            go('agent5', () =>
              runAgent5(playbook, prospect, {
                threadHistory: [],
                latestInbound: replyText,
              }),
            )
          }
          disabled={busy !== null}
          className="inline-flex items-center justify-center px-3 py-2 text-sm rounded bg-pink-600 text-white hover:bg-pink-700 disabled:opacity-50"
        >
          {busy === 'agent5' ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Play className="w-4 h-4 mr-1" />}
          Agent 5 · Reply
        </button>
      </div>

      <div className="text-xs text-gray-600">
        <label className="block">Simulated inbound reply (Agent 5 input):</label>
        <input
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          className="mt-1 w-full rounded border-gray-300 text-sm"
        />
      </div>

      {gateBlocked && (
        <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
          Score {prospect.score} is below Agent 1's threshold ({playbook.agent1.scoreThreshold}) —
          Agents 2 &amp; 3 are gated. Re-run Agent 1 or adjust the threshold.
        </div>
      )}

      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">{error}</div>
      )}

      {run && (
        <div className="border rounded bg-white p-3">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-semibold text-gray-800 capitalize">
              {run.kind} output{' '}
              <span className={`ml-2 text-xs px-2 py-0.5 rounded ${run.result.source === 'live' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'}`}>
                {run.result.source}
              </span>
            </h4>
          </div>

          {run.kind === 'agent1' && <Agent1Render dossier={run.result.output} />}
          {run.kind === 'agent2' && <Agent2Render output={run.result.output} />}
          {run.kind === 'agent3' && <Agent3Render output={run.result.output} />}
          {run.kind === 'agent5' && <Agent5Render output={run.result.output} />}

          {run.kind === 'agent1' &&
            renderPromptToggle('agent1', agent1Prompt(playbook, prospect))}
          {run.kind === 'agent2' &&
            renderPromptToggle('agent2', agent2Prompt(playbook, prospect))}
          {run.kind === 'agent3' &&
            renderPromptToggle('agent3', agent3Prompt(playbook, prospect))}
          {run.kind === 'agent5' &&
            renderPromptToggle(
              'agent5',
              agent5Prompt(playbook, prospect, { threadHistory: [], latestInbound: replyText }),
            )}
        </div>
      )}
    </div>
  );
}

const Agent1Render = ({ dossier }: { dossier: ResearchDossier }) => (
  <div className="text-sm space-y-2">
    <div className="flex items-baseline gap-3">
      <span className="text-2xl font-bold text-purple-700">{dossier.score}</span>
      <span className="text-xs text-gray-600">{dossier.scoreReasoning}</span>
    </div>
    <div>
      <strong className="text-xs text-gray-700">Pains</strong>
      <ul className="text-xs list-disc list-inside text-gray-800">
        {dossier.pains.map((p, i) => (
          <li key={i}>{p}</li>
        ))}
      </ul>
    </div>
    <div>
      <strong className="text-xs text-gray-700">Hooks ({dossier.hooks.length})</strong>
      <ul className="text-xs list-disc list-inside text-gray-800">
        {dossier.hooks.map((h, i) => (
          <li key={i}>
            <span className="font-mono text-gray-500">[{h.type}]</span> {h.description}
            {h.source && <span className="text-gray-400"> — {h.source}</span>}
          </li>
        ))}
      </ul>
    </div>
    <div>
      <strong className="text-xs text-gray-700">Triggers</strong>
      <ul className="text-xs list-disc list-inside text-gray-800">
        {dossier.triggers.map((t, i) => (
          <li key={i}>
            {t.description}
            {t.source && <span className="text-gray-400"> — {t.source}</span>}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const Agent2Render = ({ output }: { output: ColdEmailOutput }) => (
  <div className="space-y-3">
    {output.variants.map((v, i) => (
      <div key={i} className="border rounded p-2 bg-gray-50">
        <div className="flex justify-between items-center text-xs text-gray-600">
          <span className="font-semibold uppercase">{v.variant}-led · {v.wordCount} words</span>
          <span>
            {v.selfCheck.underWordLimit ? '✓' : '✗'} length{' · '}
            {v.selfCheck.couldBeSentTo1000 ? '✗ too generic' : '✓ specific'}
          </span>
        </div>
        <div className="text-xs text-gray-500 mt-1">Subject:</div>
        <div className="text-sm font-medium text-gray-900">{v.subject}</div>
        <pre className="text-sm text-gray-800 whitespace-pre-wrap mt-2 font-sans">{v.body}</pre>
      </div>
    ))}
  </div>
);

const Agent3Render = ({ output }: { output: { connectionRequest: string; day3DM: string; day7DM: string; backupDM: string } }) => (
  <div className="space-y-2 text-sm">
    {[
      ['Connection request', output.connectionRequest],
      ['Day 3 DM', output.day3DM],
      ['Day 7 DM', output.day7DM],
      ['Backup DM', output.backupDM],
    ].map(([label, text]) => (
      <div key={label} className="border rounded p-2 bg-gray-50">
        <div className="text-xs text-gray-600 font-semibold">{label} ({text.length} chars)</div>
        <div className="text-sm text-gray-900 whitespace-pre-wrap mt-1">{text}</div>
      </div>
    ))}
  </div>
);

const Agent5Render = ({ output }: { output: ObjectionClassification }) => (
  <div className="text-sm space-y-2">
    <div className="flex items-baseline gap-3">
      <span className="px-2 py-0.5 text-xs font-semibold bg-pink-100 text-pink-800 rounded">{output.intent}</span>
      <span className="text-xs text-gray-600">confidence {output.confidence}</span>
      {output.handoffRequired && (
        <span className="px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 rounded">⚠ handoff</span>
      )}
    </div>
    <p className="text-xs text-gray-600 italic">{output.reasoning}</p>
    <div className="border rounded p-2 bg-gray-50">
      <div className="text-xs text-gray-600 font-semibold">Draft response</div>
      <div className="text-sm text-gray-900 whitespace-pre-wrap mt-1">{output.draftResponse}</div>
    </div>
  </div>
);
