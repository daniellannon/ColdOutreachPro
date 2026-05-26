import type { Agent5Branch, Agent5Config } from '../../types/playbook';
import StringListEditor from '../StringListEditor';

interface Props {
  value: Agent5Config;
  onChange: (next: Agent5Config) => void;
}

export default function Agent5Editor({ value, onChange }: Props) {
  const updateBranch = (i: number, patch: Partial<Agent5Branch>) => {
    const next = [...value.branches];
    next[i] = { ...next[i], ...patch };
    onChange({ ...value, branches: next });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 bg-pink-50 border border-pink-200 rounded p-3">
        Agent 5 classifies replies (7 intents) and drafts a response. Handoff triggers on low
        confidence, positive interest, or sensitive keywords (pricing / legal / contract).
      </p>

      <div className="grid grid-cols-2 gap-4 border-b pb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Min confidence for auto-send</label>
          <input
            type="number"
            min={0}
            max={100}
            value={value.handoffRules.minConfidence}
            onChange={(e) =>
              onChange({
                ...value,
                handoffRules: { ...value.handoffRules, minConfidence: Number(e.target.value) },
              })
            }
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      <StringListEditor
        label="Always-handoff keywords"
        items={value.handoffRules.alwaysHandoffKeywords}
        onChange={(v) =>
          onChange({ ...value, handoffRules: { ...value.handoffRules, alwaysHandoffKeywords: v } })
        }
        placeholder="e.g. pricing"
      />

      <StringListEditor
        label="Response philosophy"
        items={value.responsePhilosophy}
        onChange={(v) => onChange({ ...value, responsePhilosophy: v })}
        placeholder="e.g. Never argue, never sell harder against a no."
      />

      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Branches</h4>
        <div className="space-y-3">
          {value.branches.map((b, i) => (
            <div key={b.intent} className="border rounded p-3 bg-gray-50">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-800">{b.intent}</span>
                <label className="flex items-center gap-1 text-xs text-gray-600">
                  <input
                    type="checkbox"
                    checked={b.autoSendEligible}
                    onChange={(e) => updateBranch(i, { autoSendEligible: e.target.checked })}
                  />
                  auto-send eligible
                </label>
              </div>
              <label className="block text-xs text-gray-700 mt-2">Strategy</label>
              <textarea
                value={b.strategy}
                onChange={(e) => updateBranch(i, { strategy: e.target.value })}
                rows={2}
                className="block w-full rounded border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
              />
              <label className="block text-xs text-gray-700 mt-2">Template (seed wording — agent adapts)</label>
              <textarea
                value={b.template}
                onChange={(e) => updateBranch(i, { template: e.target.value })}
                rows={2}
                className="block w-full rounded border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm font-mono"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
