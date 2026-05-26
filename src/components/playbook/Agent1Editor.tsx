import type { Agent1Config } from '../../types/playbook';
import StringListEditor from '../StringListEditor';

interface Props {
  value: Agent1Config;
  onChange: (next: Agent1Config) => void;
}

export default function Agent1Editor({ value, onChange }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 bg-purple-50 border border-purple-200 rounded p-3">
        Agent 1 builds a 60-second prospect dossier. Output is strict JSON: snapshot, triggers,
        stack, pains, hooks, score (0–100), reasoning, sources. Score below threshold blocks
        Agents 2 &amp; 3 from running.
      </p>

      <div>
        <label className="block text-sm font-medium text-gray-700">Score threshold (gates Agents 2 &amp; 3)</label>
        <input
          type="number"
          min={0}
          max={100}
          value={value.scoreThreshold}
          onChange={(e) => onChange({ ...value, scoreThreshold: Number(e.target.value) })}
          className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <StringListEditor
        label="Candidate pains to weigh"
        items={value.pains}
        onChange={(v) => onChange({ ...value, pains: v })}
        placeholder="e.g. forecast accuracy below 80%"
      />

      <StringListEditor
        label="Triggers to look for (last 90 days)"
        items={value.signalsToWatch}
        onChange={(v) => onChange({ ...value, signalsToWatch: v })}
        placeholder="e.g. raised Series A in last 90 days"
      />

      <StringListEditor
        label="Tech stack relevance"
        items={value.techStackRelevance}
        onChange={(v) => onChange({ ...value, techStackRelevance: v })}
        placeholder="e.g. Salesforce, Gong, Outreach"
      />

      <div className="border-t pt-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Guardrails</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={value.guardrails.requireSources}
              onChange={(e) =>
                onChange({ ...value, guardrails: { ...value.guardrails, requireSources: e.target.checked } })
              }
            />
            Require specific sources (no vague "the web")
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={value.guardrails.requireScoreReasoning}
              onChange={(e) =>
                onChange({
                  ...value,
                  guardrails: { ...value.guardrails, requireScoreReasoning: e.target.checked },
                })
              }
            />
            Require score reasoning
          </label>
          <div>
            <label className="block text-sm text-gray-700">Minimum personalization hooks</label>
            <input
              type="number"
              min={1}
              max={10}
              value={value.guardrails.minHooks}
              onChange={(e) =>
                onChange({ ...value, guardrails: { ...value.guardrails, minHooks: Number(e.target.value) } })
              }
              className="mt-1 block w-24 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
