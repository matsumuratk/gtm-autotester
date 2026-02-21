#!/usr/bin/env node
const { google } = require('googleapis');
const z = require('zod');
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio');

const VERSION = '0.1.0';

const baseScopes = [
  'https://www.googleapis.com/auth/tagmanager.edit.containers',
  'https://www.googleapis.com/auth/tagmanager.edit.containerversions'
];
const publishScope = 'https://www.googleapis.com/auth/tagmanager.publish';

const getScopes = () => {
  const scopes = [...baseScopes];
  if (process.env.GTM_ALLOW_PUBLISH === '1') {
    scopes.push(publishScope);
  }
  return scopes;
};

const parseInlineCredentials = () => {
  if (!process.env.GTM_SERVICE_ACCOUNT_KEY) return undefined;
  try {
    return JSON.parse(process.env.GTM_SERVICE_ACCOUNT_KEY);
  } catch (error) {
    console.error('Failed to parse GTM_SERVICE_ACCOUNT_KEY as JSON:', error);
    return undefined;
  }
};

const auth = new google.auth.GoogleAuth({
  scopes: getScopes(),
  credentials: parseInlineCredentials()
});

const getGtm = () => google.tagmanager({ version: 'v2', auth });

const workspacePath = ({ accountId, containerId, workspaceId }) =>
  `accounts/${accountId}/containers/${containerId}/workspaces/${workspaceId}`;

const server = new McpServer(
  {
    name: 'gtm-mcp',
    version: VERSION,
    description: 'Manage Google Tag Manager via MCP tools.'
  },
  {
    capabilities: {
      tools: {
        listChanged: true
      },
      logging: {}
    }
  }
);

server.registerTool(
  'gtm.listWorkspaces',
  {
    title: 'List GTM workspaces',
    description: 'List workspaces for a given account and container.',
    inputSchema: {
      accountId: z.string().describe('GTM account ID'),
      containerId: z.string().describe('GTM container ID')
    }
  },
  async ({ accountId, containerId }) => {
    const path = `accounts/${accountId}/containers/${containerId}`;
    const gtm = getGtm();
    const res = await gtm.accounts.containers.workspaces.list({ parent: path });
    const workspaces = res.data.workspace || [];
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            workspaces.map(w => ({ name: w.name, workspaceId: w.workspaceId, description: w.description })),
            null,
            2
          )
        }
      ]
    };
  }
);

server.registerTool(
  'gtm.createTrigger',
  {
    title: 'Create GTM trigger',
    description: 'Create a trigger inside a workspace. Provide raw trigger fields accepted by GTM API.',
    inputSchema: {
      accountId: z.string().describe('GTM account ID'),
      containerId: z.string().describe('GTM container ID'),
      workspaceId: z.string().describe('Workspace ID'),
      name: z.string().describe('Trigger name'),
      type: z.string().describe('Trigger type, e.g., pageview, customEvent, click, timer'),
      filter: z
        .array(z.record(z.any()))
        .describe('Optional array of GTM conditions (raw API shape)')
        .optional()
    }
  },
  async ({ accountId, containerId, workspaceId, name, type, filter }) => {
    const path = workspacePath({ accountId, containerId, workspaceId });
    const gtm = getGtm();
    const body = { name, type };
    if (filter) body.filter = filter;
    const res = await gtm.accounts.containers.workspaces.triggers.create({ parent: path, requestBody: body });
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              triggerId: res.data.triggerId,
              name: res.data.name,
              type: res.data.type
            },
            null,
            2
          )
        }
      ]
    };
  }
);

server.registerTool(
  'gtm.createTag',
  {
    title: 'Create GTM tag',
    description:
      'Create a tag in a workspace. Supports HTML/custom/image tags; supply raw tag fields allowed by GTM API.',
    inputSchema: {
      accountId: z.string().describe('GTM account ID'),
      containerId: z.string().describe('GTM container ID'),
      workspaceId: z.string().describe('Workspace ID'),
      name: z.string().describe('Tag name'),
      type: z.string().describe('Tag type, e.g., html, image, customImage, gtag.config'),
      tagArgs: z
        .record(z.any())
        .describe('Extra tag fields such as parameter, blockingTriggerId, etc.')
        .optional(),
      firingTriggerIds: z
        .array(z.string())
        .describe('Trigger IDs to attach for firing')
        .optional()
    }
  },
  async ({ accountId, containerId, workspaceId, name, type, tagArgs, firingTriggerIds }) => {
    const path = workspacePath({ accountId, containerId, workspaceId });
    const gtm = getGtm();
    const requestBody = {
      name,
      type,
      ...tagArgs
    };
    if (firingTriggerIds) requestBody.firingTriggerId = firingTriggerIds;
    const res = await gtm.accounts.containers.workspaces.tags.create({ parent: path, requestBody });
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              tagId: res.data.tagId,
              name: res.data.name,
              type: res.data.type,
              firingTriggerId: res.data.firingTriggerId
            },
            null,
            2
          )
        }
      ]
    };
  }
);

server.registerTool(
  'gtm.publishWorkspace',
  {
    title: 'Publish workspace',
    description:
      'Create a version and publish it. Requires GTM_ALLOW_PUBLISH=1 and publish scope on the service account.',
    inputSchema: {
      accountId: z.string().describe('GTM account ID'),
      containerId: z.string().describe('GTM container ID'),
      workspaceId: z.string().describe('Workspace ID'),
      notes: z.string().describe('Optional version notes').optional()
    }
  },
  async ({ accountId, containerId, workspaceId, notes }) => {
    if (process.env.GTM_ALLOW_PUBLISH !== '1') {
      return {
        content: [
          {
            type: 'text',
            text: 'Publishing disabled. Set GTM_ALLOW_PUBLISH=1 and restart the server with publish scope.'
          }
        ]
      };
    }
    const path = workspacePath({ accountId, containerId, workspaceId });
    const gtm = getGtm();
    const versionRes = await gtm.accounts.containers.workspaces.create_version({
      path,
      requestBody: notes ? { name: notes, notes } : {}
    });
    const publishRes = await gtm.accounts.containers.workspaces.publish({ path });
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              versionId: versionRes.data.containerVersion?.containerVersionId,
              published: publishRes.status === 200
            },
            null,
            2
          )
        }
      ]
    };
  }
);

const start = async () => {
  const transport = new StdioServerTransport();
  await server.connect(transport);
};

start().catch(error => {
  console.error('gtm-mcp failed to start:', error);
  process.exit(1);
});
