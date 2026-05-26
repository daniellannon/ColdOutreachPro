import { useEffect, useState } from 'react';
import { Mail, Layers, Users, RefreshCw } from 'lucide-react';
import PlaybookEditor from './components/playbook/PlaybookEditor';
import ProspectsView from './components/ProspectsView';
import WorkspaceSwitcher from './components/WorkspaceSwitcher';
import { loadState, saveState, resetState, type AppState } from './lib/storage';
import { ALL_PRESETS } from './lib/presets';
import { createBlankWorkspaceAndPlaybook } from './lib/blankPlaybook';
import type { Playbook } from './types/playbook';
import type { Prospect } from './types';

type View = 'playbook' | 'prospects';

function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [view, setView] = useState<View>('playbook');

  useEffect(() => {
    saveState(state);
  }, [state]);

  const activeWs = state.workspaces.find((w) => w.id === state.activeWorkspaceId);
  const activePlaybook = activeWs ? state.playbooks[activeWs.id] : null;
  const prospects = activeWs ? state.prospects[activeWs.id] ?? [] : [];

  const switchWorkspace = (id: string) => setState({ ...state, activeWorkspaceId: id });

  const createWorkspace = (name: string) => {
    const id = `ws_${Math.random().toString(36).slice(2, 10)}`;
    const { workspace, playbook } = createBlankWorkspaceAndPlaybook(id, name);
    setState({
      ...state,
      workspaces: [...state.workspaces, workspace],
      playbooks: { ...state.playbooks, [workspace.id]: playbook },
      prospects: { ...state.prospects, [workspace.id]: [] },
      threads: { ...state.threads, [workspace.id]: [] },
      messages: { ...state.messages, [workspace.id]: [] },
      activeWorkspaceId: workspace.id,
    });
  };

  const savePlaybook = (next: Playbook) =>
    setState({ ...state, playbooks: { ...state.playbooks, [next.workspaceId]: next } });

  const resetPlaybookToPreset = () => {
    if (!activeWs) return;
    const preset = ALL_PRESETS.find((p) => p.workspace.id === activeWs.id);
    if (preset) {
      setState({ ...state, playbooks: { ...state.playbooks, [activeWs.id]: preset.playbook } });
    } else {
      const { playbook } = createBlankWorkspaceAndPlaybook(activeWs.id, activeWs.name);
      setState({ ...state, playbooks: { ...state.playbooks, [activeWs.id]: playbook } });
    }
  };

  const addProspects = (newOnes: Prospect[]) => {
    if (!activeWs) return;
    const existing = state.prospects[activeWs.id] ?? [];
    setState({
      ...state,
      prospects: { ...state.prospects, [activeWs.id]: [...newOnes, ...existing] },
    });
  };

  const updateProspect = (p: Prospect) => {
    if (!activeWs) return;
    const list = (state.prospects[activeWs.id] ?? []).map((x) => (x.id === p.id ? p : x));
    setState({ ...state, prospects: { ...state.prospects, [activeWs.id]: list } });
  };

  const factoryReset = () => {
    if (confirm('Reset all workspaces and playbooks to presets? This wipes local data.')) {
      setState(resetState());
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Mail className="h-7 w-7 text-blue-600" />
            <span className="text-lg font-bold text-gray-900">Cold Outreach Pro</span>
            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">5-agent v1</span>
          </div>
          <div className="flex items-center gap-3">
            <WorkspaceSwitcher
              workspaces={state.workspaces}
              activeId={state.activeWorkspaceId}
              onSwitch={switchWorkspace}
              onCreate={createWorkspace}
            />
            <button
              onClick={factoryReset}
              className="text-xs text-gray-500 hover:text-red-600 inline-flex items-center gap-1"
              title="Reset to preset workspaces"
            >
              <RefreshCw className="w-3 h-3" />
              reset
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {!activeWs && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">No workspace selected.</p>
          </div>
        )}

        {activeWs && activePlaybook && (
          <>
            <div className="flex gap-1 mb-4 border-b">
              <button
                onClick={() => setView('playbook')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  view === 'playbook'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Layers className="w-4 h-4 inline mr-1" />
                Playbook
              </button>
              <button
                onClick={() => setView('prospects')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  view === 'prospects'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Users className="w-4 h-4 inline mr-1" />
                Prospects ({prospects.length})
              </button>
            </div>

            {view === 'playbook' && (
              <PlaybookEditor
                playbook={activePlaybook}
                onSave={savePlaybook}
                onReset={resetPlaybookToPreset}
              />
            )}

            {view === 'prospects' && (
              <ProspectsView
                workspaceId={activeWs.id}
                playbook={activePlaybook}
                prospects={prospects}
                onAdd={addProspects}
                onUpdate={updateProspect}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
