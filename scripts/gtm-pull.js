#!/usr/bin/env node
/**
 * Export GTM workspace (tags/triggers/variables) to JSON for editing.
 * Uses env: GTM_ACCOUNT_ID, GTM_CONTAINER_ID (publicId), GTM_WORKSPACE_ID (optional).
 * Output: docs/gtm-state.json (override with --out path).
 */
const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const accountId = process.env.GTM_ACCOUNT_ID;
const containerPublicId = process.env.GTM_CONTAINER_ID;
const workspaceIdEnv = process.env.GTM_WORKSPACE_ID;
const outPath = process.argv[2] || 'docs/gtm-state.json';

if (!accountId || !containerPublicId) {
  console.error('Missing GTM_ACCOUNT_ID or GTM_CONTAINER_ID env.');
  process.exit(1);
}

const auth = new google.auth.GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/tagmanager.readonly']
});
const gtm = google.tagmanager({ version: 'v2', auth });

const byId = list => Object.fromEntries(list.map(item => [item.triggerId, item]));

async function main() {
  const containersRes = await gtm.accounts.containers.list({ parent: `accounts/${accountId}` });
  const container =
    (containersRes.data.container || []).find(
      c => c.publicId === containerPublicId || c.containerId === containerPublicId
    ) || containersRes.data.container?.[0];
  if (!container) throw new Error('Container not found');

  const workspacesRes = await gtm.accounts.containers.workspaces.list({ parent: container.path });
  const workspaces = workspacesRes.data.workspace || [];
  const workspace =
    workspaces.find(ws => ws.workspaceId === workspaceIdEnv || ws.name === workspaceIdEnv) ||
    workspaces[0];
  if (!workspace) throw new Error('Workspace not found');

  const [tags, triggers, variables, folders] = await Promise.all([
    gtm.accounts.containers.workspaces.tags.list({ parent: workspace.path }).then(r => r.data.tag || []),
    gtm.accounts.containers.workspaces.triggers
      .list({ parent: workspace.path })
      .then(r => r.data.trigger || []),
    gtm.accounts.containers.workspaces.variables
      .list({ parent: workspace.path })
      .then(r => r.data.variable || []),
    gtm.accounts.containers.workspaces.folders
      .list({ parent: workspace.path })
      .then(r => r.data.folder || [])
  ]);

  const triggerMap = byId(triggers);
  const enrichedTags = tags.map(t => ({
    ...t,
    firingTriggerNames: (t.firingTriggerId || []).map(id => triggerMap[id]?.name).filter(Boolean)
  }));

  const payload = { fetchedAt: new Date().toISOString(), container, workspace, tags: enrichedTags, triggers, variables, folders };
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
  console.log(`Exported workspace ${workspace.name} to ${outPath}`);
}

main().catch(err => {
  console.error(err.response?.data || err);
  process.exit(1);
});
