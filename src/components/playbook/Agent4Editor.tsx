import type { Agent4Config } from '../../types/playbook';
import StringListEditor from '../StringListEditor';

interface Props {
  value: Agent4Config;
  onChange: (next: Agent4Config) => void;
}

export default function Agent4Editor({ value, onChange }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 bg-orange-50 border border-orange-200 rounded p-3">
        Agent 4 builds touches 2–7 dynamically. <strong>v2 feature</strong> — config is captured
        now, scheduler/cron lands later.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Total touches</label>
          <input
            type="number"
            min={3}
            max={10}
            value={value.totalTouches}
            onChange={(e) => onChange({ ...value, totalTouches: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Window (days)</label>
          <input
            type="number"
            min={7}
            max={60}
            value={value.windowDays}
            onChange={(e) => onChange({ ...value, windowDays: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Angle progression</label>
        <div className="space-y-2">
          {value.angleProgression.map((step, i) => (
            <div key={i} className="flex gap-2 items-center">
              <span className="text-sm text-gray-500 w-16">Touch {step.touch}</span>
              <input
                type="text"
                value={step.angle}
                onChange={(e) => {
                  const next = [...value.angleProgression];
                  next[i] = { ...step, angle: e.target.value };
                  onChange({ ...value, angleProgression: next });
                }}
                className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      <StringListEditor
        label="Banned phrases"
        items={value.bannedPhrases}
        onChange={(v) => onChange({ ...value, bannedPhrases: v })}
        placeholder="e.g. just bumping this up"
      />

      <div className="border-t pt-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">State branching</h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700">Soft-no pause (days)</label>
            <input
              type="number"
              value={value.stateBranching.softNoPauseDays}
              onChange={(e) =>
                onChange({
                  ...value,
                  stateBranching: { ...value.stateBranching, softNoPauseDays: Number(e.target.value) },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700">Soft-no resume at touch</label>
            <input
              type="number"
              value={value.stateBranching.softNoResumeAtTouch}
              onChange={(e) =>
                onChange({
                  ...value,
                  stateBranching: { ...value.stateBranching, softNoResumeAtTouch: Number(e.target.value) },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700">Ghost archive (days)</label>
            <input
              type="number"
              value={value.stateBranching.ghostArchiveDays}
              onChange={(e) =>
                onChange({
                  ...value,
                  stateBranching: { ...value.stateBranching, ghostArchiveDays: Number(e.target.value) },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 self-end">
            <input
              type="checkbox"
              checked={value.stateBranching.resurfaceOnNewTrigger}
              onChange={(e) =>
                onChange({
                  ...value,
                  stateBranching: { ...value.stateBranching, resurfaceOnNewTrigger: e.target.checked },
                })
              }
            />
            Resurface on new trigger
          </label>
        </div>
      </div>
    </div>
  );
}
