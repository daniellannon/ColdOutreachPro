import React, { useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import type { Playbook } from '../../types/playbook';
import SharedVariablesEditor from './SharedVariablesEditor';
import Agent1Editor from './Agent1Editor';
import Agent2Editor from './Agent2Editor';
import Agent3Editor from './Agent3Editor';
import Agent4Editor from './Agent4Editor';
import Agent5Editor from './Agent5Editor';

type Tab = 'shared' | 'agent1' | 'agent2' | 'agent3' | 'agent4' | 'agent5';

interface Props {
  playbook: Playbook;
  onSave: (next: Playbook) => void;
  onReset: () => void;
}

const TABS: { id: Tab; label: string; color: string }[] = [
  { id: 'shared', label: 'Shared Variables', color: 'blue' },
  { id: 'agent1', label: 'Agent 1 · Research', color: 'purple' },
  { id: 'agent2', label: 'Agent 2 · Cold Email', color: 'green' },
  { id: 'agent3', label: 'Agent 3 · LinkedIn', color: 'yellow' },
  { id: 'agent4', label: 'Agent 4 · Sequence (v2)', color: 'orange' },
  { id: 'agent5', label: 'Agent 5 · Replies', color: 'pink' },
];

export default function PlaybookEditor({ playbook, onSave, onReset }: Props) {
  const [tab, setTab] = useState<Tab>('shared');
  const [draft, setDraft] = useState<Playbook>(playbook);
  const dirty = JSON.stringify(draft) !== JSON.stringify(playbook);

  React.useEffect(() => {
    setDraft(playbook);
  }, [playbook.id, playbook.version]);

  const save = () => {
    onSave({
      ...draft,
      version: draft.version + 1,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="border-b px-4 py-3 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{draft.name}</h2>
          <p className="text-xs text-gray-500">
            Version {draft.version} · last saved {new Date(draft.updatedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onReset}
            className="inline-flex items-center px-3 py-2 text-sm font-medium rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset to preset
          </button>
          <button
            onClick={save}
            disabled={!dirty}
            className="inline-flex items-center px-3 py-2 text-sm font-medium rounded text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4 mr-1" />
            {dirty ? 'Save changes' : 'Saved'}
          </button>
        </div>
      </div>

      <div className="flex border-b overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              tab === t.id
                ? 'border-blue-600 text-blue-700 bg-blue-50'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-6">
        {tab === 'shared' && (
          <SharedVariablesEditor
            value={draft.sharedVariables}
            onChange={(v) => setDraft({ ...draft, sharedVariables: v })}
          />
        )}
        {tab === 'agent1' && (
          <Agent1Editor value={draft.agent1} onChange={(v) => setDraft({ ...draft, agent1: v })} />
        )}
        {tab === 'agent2' && (
          <Agent2Editor value={draft.agent2} onChange={(v) => setDraft({ ...draft, agent2: v })} />
        )}
        {tab === 'agent3' && (
          <Agent3Editor value={draft.agent3} onChange={(v) => setDraft({ ...draft, agent3: v })} />
        )}
        {tab === 'agent4' && (
          <Agent4Editor value={draft.agent4} onChange={(v) => setDraft({ ...draft, agent4: v })} />
        )}
        {tab === 'agent5' && (
          <Agent5Editor value={draft.agent5} onChange={(v) => setDraft({ ...draft, agent5: v })} />
        )}
      </div>
    </div>
  );
}
