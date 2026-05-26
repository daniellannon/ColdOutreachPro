import React, { useRef, useState } from 'react';
import { Upload, UserPlus, FileText } from 'lucide-react';
import type { Playbook } from '../types/playbook';
import type { Prospect, ResearchDossier } from '../types';
import { parseProspectCSV } from '../lib/csv';
import { uid } from '../lib/storage';
import AgentRunPanel from './AgentRunPanel';

interface Props {
  workspaceId: string;
  playbook: Playbook;
  prospects: Prospect[];
  onAdd: (p: Prospect[]) => void;
  onUpdate: (p: Prospect) => void;
}

const blankProspect = (workspaceId: string): Prospect => ({
  id: uid('p'),
  workspaceId,
  name: '',
  email: '',
  title: '',
  company: '',
  linkedinUrl: '',
  workExperience: '',
  socialLinks: [],
  companyInfo: '',
  notes: '',
  qualificationStatus: 'pending',
  createdAt: new Date().toISOString(),
});

export default function ProspectsView({ workspaceId, playbook, prospects, onAdd, onUpdate }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(prospects[0]?.id ?? null);
  const [adding, setAdding] = useState(false);
  const [newProspect, setNewProspect] = useState<Prospect>(blankProspect(workspaceId));

  const selected = prospects.find((p) => p.id === selectedId) ?? null;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { prospects: parsed, rejected } = await parseProspectCSV(file, workspaceId);
      onAdd(parsed);
      setImportStatus(`Imported ${parsed.length}, rejected ${rejected.length}`);
      if (parsed[0]) setSelectedId(parsed[0].id);
    } catch (err) {
      setImportStatus(`Import failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const saveDossier = (p: Prospect) => (dossier: ResearchDossier) => {
    onUpdate({
      ...p,
      dossier,
      score: dossier.score,
      scoreReasoning: dossier.scoreReasoning,
      qualificationStatus: dossier.score >= playbook.agent1.scoreThreshold ? 'qualified' : 'rejected',
      qualificationReason:
        dossier.score >= playbook.agent1.scoreThreshold
          ? `Score ${dossier.score} ≥ threshold ${playbook.agent1.scoreThreshold}`
          : `Score ${dossier.score} < threshold ${playbook.agent1.scoreThreshold}`,
    });
  };

  const saveNew = () => {
    if (!newProspect.name || !newProspect.company) return;
    onAdd([newProspect]);
    setSelectedId(newProspect.id);
    setAdding(false);
    setNewProspect(blankProspect(workspaceId));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b p-3 flex justify-between items-center">
          <h3 className="text-sm font-semibold text-gray-800">Prospects ({prospects.length})</h3>
          <div className="flex gap-1">
            <button
              onClick={() => fileRef.current?.click()}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-700"
              title="Upload CSV"
            >
              <Upload className="w-4 h-4" />
            </button>
            <button
              onClick={() => setAdding(true)}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-700"
              title="Add manually"
            >
              <UserPlus className="w-4 h-4" />
            </button>
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
          </div>
        </div>

        {importStatus && (
          <div className="text-xs text-gray-600 bg-blue-50 px-3 py-2 border-b">{importStatus}</div>
        )}

        <div className="max-h-[500px] overflow-y-auto">
          {prospects.length === 0 && !adding && (
            <div className="p-6 text-center text-sm text-gray-500">
              <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              No prospects yet.
              <br />
              Upload a CSV (columns: name, email, title, company, linkedin) or add one manually.
            </div>
          )}
          {prospects.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left p-3 border-b hover:bg-gray-50 ${
                selectedId === p.id ? 'bg-blue-50' : ''
              }`}
            >
              <div className="text-sm font-medium text-gray-900">{p.name}</div>
              <div className="text-xs text-gray-600">
                {p.title} · {p.company}
              </div>
              {p.score !== undefined && (
                <div className="text-xs mt-1">
                  <span
                    className={`px-1.5 py-0.5 rounded ${
                      p.qualificationStatus === 'qualified'
                        ? 'bg-green-100 text-green-800'
                        : p.qualificationStatus === 'rejected'
                        ? 'bg-gray-200 text-gray-700'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {p.qualificationStatus} · {p.score}
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {adding && (
          <div className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Add prospect</h3>
            <div className="grid grid-cols-2 gap-3">
              {(['name', 'email', 'title', 'company', 'linkedinUrl'] as const).map((field) => (
                <div key={field}>
                  <label className="block text-xs text-gray-600">{field}</label>
                  <input
                    value={newProspect[field] as string}
                    onChange={(e) => setNewProspect({ ...newProspect, [field]: e.target.value })}
                    className="mt-1 block w-full rounded border-gray-300 text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={saveNew}
                className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Save
              </button>
              <button
                onClick={() => setAdding(false)}
                className="px-3 py-1.5 text-sm rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {selected && (
          <>
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{selected.name}</h2>
                  <p className="text-sm text-gray-600">
                    {selected.title} · {selected.company}
                  </p>
                  {selected.email && <p className="text-xs text-gray-500">{selected.email}</p>}
                  {selected.linkedinUrl && (
                    <a
                      href={selected.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-600 hover:underline"
                    >
                      {selected.linkedinUrl}
                    </a>
                  )}
                </div>
                {selected.score !== undefined && (
                  <div className="text-right">
                    <div className="text-2xl font-bold text-purple-700">{selected.score}</div>
                    <div className="text-xs text-gray-500">{selected.qualificationStatus}</div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-4">
              <h3 className="text-sm font-semibold text-gray-800 mb-3">Run agents</h3>
              <AgentRunPanel
                playbook={playbook}
                prospect={selected}
                onDossierUpdate={saveDossier(selected)}
              />
            </div>
          </>
        )}

        {!selected && !adding && prospects.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center text-sm text-gray-500">
            Select a prospect to run agents.
          </div>
        )}
      </div>
    </div>
  );
}
