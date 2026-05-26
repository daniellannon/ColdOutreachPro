import type { Playbook, Workspace } from '../types/playbook';
import { INSIGHT_TV_PRESET } from './presets';

// Start from the Insight TV preset's agent defaults (the article's defaults), but blank
// shared variables so the user can fill them in.
export const createBlankWorkspaceAndPlaybook = (
  id: string,
  name: string,
): { workspace: Workspace; playbook: Playbook } => {
  const workspace: Workspace = {
    id,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || id,
    createdAt: new Date().toISOString(),
  };
  const playbook: Playbook = {
    ...INSIGHT_TV_PRESET.playbook,
    id: `pb_${id}`,
    workspaceId: id,
    name: `${name} — v1`,
    version: 1,
    isActive: true,
    updatedAt: new Date().toISOString(),
    sharedVariables: {
      companyName: name,
      companyDescription: '',
      icpDescription: '',
      valueProposition: '',
      proofPoints: [],
      toneDescriptor: '',
      productCategory: '',
    },
  };
  return { workspace, playbook };
};
