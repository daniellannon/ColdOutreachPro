import type { SharedVariables } from '../../types/playbook';
import StringListEditor from '../StringListEditor';

interface Props {
  value: SharedVariables;
  onChange: (next: SharedVariables) => void;
}

export default function SharedVariablesEditor({ value, onChange }: Props) {
  const set = <K extends keyof SharedVariables>(key: K, v: SharedVariables[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded p-3">
        These six variables cascade into every agent's prompt. Set them once — voice and positioning
        stay consistent across research, cold email, LinkedIn, follow-up, and reply handling.
      </p>

      <div>
        <label className="block text-sm font-medium text-gray-700">Company name</label>
        <input
          type="text"
          value={value.companyName}
          onChange={(e) => set('companyName', e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Company description</label>
        <textarea
          value={value.companyDescription}
          onChange={(e) => set('companyDescription', e.target.value)}
          rows={2}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Product category</label>
        <input
          type="text"
          value={value.productCategory}
          onChange={(e) => set('productCategory', e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">ICP description (free-text)</label>
        <textarea
          value={value.icpDescription}
          onChange={(e) => set('icpDescription', e.target.value)}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Value proposition</label>
        <textarea
          value={value.valueProposition}
          onChange={(e) => set('valueProposition', e.target.value)}
          rows={2}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <StringListEditor
        label="Proof points (2–3 concrete metrics or case studies)"
        items={value.proofPoints}
        onChange={(v) => set('proofPoints', v)}
        placeholder="e.g. +18pt forecast accuracy across 12 portfolio companies"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700">Tone descriptor</label>
        <textarea
          value={value.toneDescriptor}
          onChange={(e) => set('toneDescriptor', e.target.value)}
          rows={2}
          placeholder="e.g. Blunt, peer-to-peer, no consultant-speak"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>
    </div>
  );
}
