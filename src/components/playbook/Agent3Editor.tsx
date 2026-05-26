import type { Agent3Config } from '../../types/playbook';

interface Props {
  value: Agent3Config;
  onChange: (next: Agent3Config) => void;
}

export default function Agent3Editor({ value, onChange }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 bg-yellow-50 border border-yellow-200 rounded p-3">
        Agent 3 generates a 3-message LinkedIn sequence. v1 ships drafts-only — a LinkedIn sender
        vendor (Heyreach / Expandi / Unipile) is decided in v2.
      </p>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Connection request max chars</label>
          <input
            type="number"
            min={50}
            max={300}
            value={value.connectionRequestMaxChars}
            onChange={(e) => onChange({ ...value, connectionRequestMaxChars: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Day-3 DM max chars</label>
          <input
            type="number"
            min={100}
            max={1000}
            value={value.day3DMMaxChars}
            onChange={(e) => onChange({ ...value, day3DMMaxChars: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Day-7 DM max chars</label>
          <input
            type="number"
            min={100}
            max={1500}
            value={value.day7DMMaxChars}
            onChange={(e) => onChange({ ...value, day7DMMaxChars: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Day-3 must end in</label>
          <select
            value={value.day3MustEndIn}
            onChange={(e) => onChange({ ...value, day3MustEndIn: e.target.value as Agent3Config['day3MustEndIn'] })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="question">Question (low-stakes)</option>
            <option value="soft_ask">Soft ask</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Day-7 must lead with</label>
          <select
            value={value.day7MustLeadWith}
            onChange={(e) =>
              onChange({ ...value, day7MustLeadWith: e.target.value as Agent3Config['day7MustLeadWith'] })
            }
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="free_asset">Free asset (link/doc/loom)</option>
            <option value="data">Data point</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={value.voiceMatchProspect}
          onChange={(e) => onChange({ ...value, voiceMatchProspect: e.target.checked })}
        />
        Match prospect's posting style (casual / formal mirror)
      </label>
    </div>
  );
}
