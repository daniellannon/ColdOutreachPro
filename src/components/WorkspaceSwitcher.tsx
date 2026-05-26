import { useState } from 'react';
import { Building2, Plus, Check } from 'lucide-react';
import type { Workspace } from '../types/playbook';

interface Props {
  workspaces: Workspace[];
  activeId: string | null;
  onSwitch: (id: string) => void;
  onCreate: (name: string) => void;
}

export default function WorkspaceSwitcher({ workspaces, activeId, onSwitch, onCreate }: Props) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const active = workspaces.find((w) => w.id === activeId);

  const submit = () => {
    if (!name.trim()) return;
    onCreate(name.trim());
    setName('');
    setCreating(false);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-white border border-gray-300 text-sm font-medium text-gray-800 hover:bg-gray-50"
      >
        <Building2 className="w-4 h-4 text-gray-500" />
        {active?.name ?? 'Select workspace'}
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-72 bg-white border rounded-md shadow-lg z-10">
          {workspaces.map((w) => (
            <button
              key={w.id}
              onClick={() => {
                onSwitch(w.id);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 flex items-center justify-between hover:bg-gray-50 text-sm"
            >
              <div>
                <div className="font-medium text-gray-900">{w.name}</div>
                <div className="text-xs text-gray-500">{w.slug}</div>
              </div>
              {w.id === activeId && <Check className="w-4 h-4 text-blue-600" />}
            </button>
          ))}
          <div className="border-t p-2">
            {!creating ? (
              <button
                onClick={() => setCreating(true)}
                className="w-full inline-flex items-center gap-1 text-sm text-blue-700 hover:bg-blue-50 px-2 py-1 rounded"
              >
                <Plus className="w-4 h-4" />
                New workspace (blank playbook)
              </button>
            ) : (
              <div className="flex gap-1">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submit();
                    if (e.key === 'Escape') {
                      setCreating(false);
                      setName('');
                    }
                  }}
                  placeholder="Client name"
                  className="flex-1 rounded border-gray-300 text-sm px-2 py-1"
                />
                <button
                  onClick={submit}
                  className="px-2 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
