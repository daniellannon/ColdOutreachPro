import type { Agent2Config, ColdEmailVariant } from '../../types/playbook';
import StringListEditor from '../StringListEditor';

interface Props {
  value: Agent2Config;
  onChange: (next: Agent2Config) => void;
}

const ALL_VARIANTS: ColdEmailVariant[] = ['pain', 'trigger', 'curiosity'];

export default function Agent2Editor({ value, onChange }: Props) {
  const toggleVariant = (v: ColdEmailVariant) => {
    const has = value.variants.includes(v);
    onChange({
      ...value,
      variants: has ? value.variants.filter((x) => x !== v) : [...value.variants, v],
    });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 bg-green-50 border border-green-200 rounded p-3">
        Agent 2 writes cold emails. Runs only if Agent 1's score ≥ threshold. Produces up to 3
        variants with a hard self-check.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Body max words</label>
          <input
            type="number"
            min={30}
            max={200}
            value={value.maxWords}
            onChange={(e) => onChange({ ...value, maxWords: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Subject max words</label>
          <input
            type="number"
            min={2}
            max={12}
            value={value.subjectMaxWords}
            onChange={(e) => onChange({ ...value, subjectMaxWords: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Subject case</label>
          <select
            value={value.subjectCase}
            onChange={(e) => onChange({ ...value, subjectCase: e.target.value as Agent2Config['subjectCase'] })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="lowercase">lowercase (looks internal)</option>
            <option value="sentence">Sentence case</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">CTA style</label>
          <select
            value={value.ctaStyle}
            onChange={(e) => onChange({ ...value, ctaStyle: e.target.value as Agent2Config['ctaStyle'] })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="reaction">Reaction ask (soft)</option>
            <option value="meeting">Meeting ask</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Variants to produce</label>
        <div className="flex gap-3">
          {ALL_VARIANTS.map((v) => (
            <label key={v} className="flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                checked={value.variants.includes(v)}
                onChange={() => toggleVariant(v)}
              />
              {v}-led
            </label>
          ))}
        </div>
      </div>

      <StringListEditor
        label="Banned phrases (auto-fail)"
        items={value.bannedPhrases}
        onChange={(v) => onChange({ ...value, bannedPhrases: v })}
        placeholder="e.g. hope this finds you well"
      />

      <StringListEditor
        label="Self-check questions"
        items={value.selfCheckQuestions}
        onChange={(v) => onChange({ ...value, selfCheckQuestions: v })}
        placeholder="e.g. Could this have been sent to 1,000 others?"
      />
    </div>
  );
}
