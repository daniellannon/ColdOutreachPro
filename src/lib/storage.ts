import type { Playbook, Workspace } from '../types/playbook';
import type { Message, Prospect, Thread } from '../types';
import { ALL_PRESETS } from './presets';

const KEY = 'cop_state_v1';

export interface AppState {
  workspaces: Workspace[];
  playbooks: Record<string, Playbook>;
  prospects: Record<string, Prospect[]>;
  threads: Record<string, Thread[]>;
  messages: Record<string, Message[]>;
  activeWorkspaceId: string | null;
}

const emptyState = (): AppState => ({
  workspaces: [],
  playbooks: {},
  prospects: {},
  threads: {},
  messages: {},
  activeWorkspaceId: null,
});

const seedFromPresets = (): AppState => {
  const state = emptyState();
  for (const preset of ALL_PRESETS) {
    state.workspaces.push(preset.workspace);
    state.playbooks[preset.workspace.id] = preset.playbook;
    state.prospects[preset.workspace.id] = [];
    state.threads[preset.workspace.id] = [];
    state.messages[preset.workspace.id] = [];
  }
  state.activeWorkspaceId = state.workspaces[0]?.id ?? null;
  return state;
};

export const loadState = (): AppState => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const seeded = seedFromPresets();
      saveState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.workspaces?.length) {
      const seeded = seedFromPresets();
      saveState(seeded);
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = seedFromPresets();
    saveState(seeded);
    return seeded;
  }
};

export const saveState = (state: AppState): void => {
  localStorage.setItem(KEY, JSON.stringify(state));
};

export const resetState = (): AppState => {
  const seeded = seedFromPresets();
  saveState(seeded);
  return seeded;
};

export const uid = (prefix: string): string =>
  `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
