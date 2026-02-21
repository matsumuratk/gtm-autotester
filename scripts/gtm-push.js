#!/usr/bin/env node
/**
 * Apply local GTM JSON state back to a workspace (upsert tags/triggers/variables).
 * Input: JSON from scripts/gtm-pull (default docs/gtm-state.json).
 * Requirements: edit scopes (and publish if you publish separately).
 */
const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const accountIdEnv = process.env.GTM_ACCOUNT_ID;
const containerPublicIdEnv = process.env.GTM_CONTAINER_ID;
const workspaceIdEnv = process.env.GTM_WORKSPACE_ID;
const jsonPath = process.argv[2] || 'docs/gtm-state.json';

if (!fs.existsSync(jsonPath)) {
  console.error(`State file not found: ${jsonPath}`);
  process.exit(1);
}

const state = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const accountId = state.container?.accountId || accountIdEnv;
const containerPublicId = state.container?.publicId || containerPublicIdEnv;
const targetWorkspaceId = state.workspace?.workspaceId || workspaceIdEnv;

if (!accountId || !containerPublicId) {
  console.error('Missing GTM_ACCOUNT_ID / GTM_CONTAINER_ID (env or state file).');
  process.exit(1);
}

const auth = new google.auth.GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/tagmanager.edit.containers']
});
const gtm = google.tagmanager({ version: 'v2', auth });

const pick = (obj, keys) =>
  Object.fromEntries(Object.entries(obj).filter(([k]) => keys.includes(k) && obj[k] !== undefined));

const sanitizeTrigger = t =>
  pick(t, [
    'name',
    'type',
    'customEventFilter',
    'filter',
    'autoEventFilter',
    'waitForTags',
    'waitForTagsTimeout',
    'checkValidation',
    'uniqueTriggerId'
  ]);

const sanitizeTag = t =>
  pick(t, [
    'name',
    'type',
    'parameter',
    'blockingTriggerId',
    'firingTriggerId',
    'liveOnly',
    'monitoringMetadata',
    'tagFiringOption',
    'consentSettings',
    'firingScheduleId',
    'setupTag',
    'teardownTag'
  ]);

const sanitizeVariable = v => pick(v, ['name', 'type', 'parameter', 'formatValue']);

async function getContainerAndWorkspace() {
  const containersRes = await gtm.accounts.containers.list({ parent: `accounts/${accountId}` });
  const container =
    (containersRes.data.container || []).find(
      c => c.publicId === containerPublicId || c.containerId === containerPublicId
    ) || containersRes.data.container?.[0];
  if (!container) throw new Error('Container not found');

  const workspacesRes = await gtm.accounts.containers.workspaces.list({ parent: container.path });
  const workspaces = workspacesRes.data.workspace || [];
  const workspace =
    workspaces.find(ws => ws.workspaceId === targetWorkspaceId || ws.name === targetWorkspaceId) ||
    workspaces[0];
  if (!workspace) throw new Error('Workspace not found');
  return { container, workspace };
}

async function upsertTriggers(workspace) {
  const existing = await gtm.accounts.containers.workspaces.triggers
    .list({ parent: workspace.path })
    .then(r => r.data.trigger || []);
  const byName = Object.fromEntries(existing.map(t => [t.name, t]));
  const idMap = Object.fromEntries(existing.map(t => [t.triggerId, t]));
  for (const t of state.triggers || []) {
    const body = sanitizeTrigger(t);
    const current = t.triggerId ? idMap[t.triggerId] : byName[t.name];
    if (current) {
      await gtm.accounts.containers.workspaces.triggers.update({
        path: `${workspace.path}/triggers/${current.triggerId}`,
        requestBody: body
      });
      idMap[current.triggerId] = { ...current, ...body };
    } else {
      const res = await gtm.accounts.containers.workspaces.triggers.create({
        parent: workspace.path,
        requestBody: body
      });
      idMap[res.data.triggerId] = res.data;
    }
  }
  return idMap;
}

async function upsertVariables(workspace) {
  const existing = await gtm.accounts.containers.workspaces.variables
    .list({ parent: workspace.path })
    .then(r => r.data.variable || []);
  const byName = Object.fromEntries(existing.map(v => [v.name, v]));
  const idMap = Object.fromEntries(existing.map(v => [v.variableId, v]));
  for (const v of state.variables || []) {
    const body = sanitizeVariable(v);
    const current = v.variableId ? idMap[v.variableId] : byName[v.name];
    if (current) {
      await gtm.accounts.containers.workspaces.variables.update({
        path: `${workspace.path}/variables/${current.variableId}`,
        requestBody: body
      });
      idMap[current.variableId] = { ...current, ...body };
    } else {
      const res = await gtm.accounts.containers.workspaces.variables.create({
        parent: workspace.path,
        requestBody: body
      });
      idMap[res.data.variableId] = res.data;
    }
  }
  return idMap;
}

async function upsertTags(workspace, triggerIdMap) {
  const existing = await gtm.accounts.containers.workspaces.tags
    .list({ parent: workspace.path })
    .then(r => r.data.tag || []);
  const byName = Object.fromEntries(existing.map(t => [t.name, t]));
  const idMap = Object.fromEntries(existing.map(t => [t.tagId, t]));
  for (const t of state.tags || []) {
    const body = sanitizeTag(t);
    // Map firingTriggerNames if provided
    if ((!body.firingTriggerId || !body.firingTriggerId.length) && t.firingTriggerNames) {
      body.firingTriggerId = t.firingTriggerNames
        .map(name => Object.values(triggerIdMap).find(tr => tr.name === name)?.triggerId)
        .filter(Boolean);
    }
    const current = t.tagId ? idMap[t.tagId] : byName[t.name];
    if (current) {
      await gtm.accounts.containers.workspaces.tags.update({
        path: `${workspace.path}/tags/${current.tagId}`,
        requestBody: body
      });
      idMap[current.tagId] = { ...current, ...body };
    } else {
      const res = await gtm.accounts.containers.workspaces.tags.create({
        parent: workspace.path,
        requestBody: body
      });
      idMap[res.data.tagId] = res.data;
    }
  }
  return idMap;
}

async function main() {
  const { workspace } = await getContainerAndWorkspace();
  console.log(`Applying state to workspace ${workspace.name} (${workspace.workspaceId})`);
  const triggerMap = await upsertTriggers(workspace);
  await upsertVariables(workspace);
  await upsertTags(workspace, triggerMap);
  console.log('Push completed.');
}

main().catch(err => {
  console.error(err.response?.data || err);
  process.exit(1);
});
