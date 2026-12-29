// The Delta Build Cup MCP server definition (the five read-only tools),
// shared by both transports:
//   - mcp-server/server.ts  — Node http + StreamableHTTPServerTransport
//     (local dev / self-hosted Node service), and
//   - functions/api/mcp.ts  — Cloudflare Pages Function +
//     WebStandardStreamableHTTPServerTransport (same-origin staging deploy).
// Tool logic itself lives in shared/toolHandlers.ts (pure, zod-validated);
// this module is only the protocol registration shell. No I/O, no secrets.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { jsonSchemaValidator } from '@modelcontextprotocol/sdk/validation';
import {
  checkEligibility,
  checkEligibilityInput,
  getCompetitionRules,
  getCompetitionRulesInput,
  getEventDetails,
  getEventDetailsInput,
  getFaq,
  getFaqInput,
  getTimeline,
  getTimelineInput,
  toolDescriptions,
} from './toolHandlers.js';

const READ_ONLY = { readOnlyHint: true, openWorldHint: false, idempotentHint: true } as const;

const text = (value: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }],
});

export interface DeltaMcpServerOptions {
  /**
   * JSON-schema validator for elicitation forms. The SDK default is
   * Ajv (code generation via `new Function`), which Cloudflare
   * Workers forbids; the Pages Function passes a validator that
   * refuses instead. These tools never elicit, so it is never called
   * in practice — tool inputs are validated by zod either way.
   */
  jsonSchemaValidator?: jsonSchemaValidator;
}

/** A fresh server per request: both transports run stateless. */
export function createDeltaMcpServer(options: DeltaMcpServerOptions = {}): McpServer {
  const server = new McpServer(
    { name: 'delta-build-cup', version: '0.1.0' },
    options.jsonSchemaValidator ? { jsonSchemaValidator: options.jsonSchemaValidator } : undefined,
  );

  server.registerTool(
    'get_event_details',
    {
      title: 'Get Delta Build Cup event details',
      description: toolDescriptions.get_event_details,
      inputSchema: getEventDetailsInput,
      annotations: READ_ONLY,
    },
    async (args) => text(getEventDetails(getEventDetailsInput.parse(args ?? {}))),
  );

  server.registerTool(
    'check_eligibility',
    {
      title: 'Check participation eligibility',
      description: toolDescriptions.check_eligibility,
      inputSchema: checkEligibilityInput,
      annotations: READ_ONLY,
    },
    async (args) => text(checkEligibility(checkEligibilityInput.parse(args))),
  );

  server.registerTool(
    'get_competition_rules',
    {
      title: 'Get competition stages and rules',
      description: toolDescriptions.get_competition_rules,
      inputSchema: getCompetitionRulesInput,
      annotations: READ_ONLY,
    },
    async (args) => text(getCompetitionRules(getCompetitionRulesInput.parse(args ?? {}))),
  );

  server.registerTool(
    'get_timeline',
    {
      title: 'Get announced timeline',
      description: toolDescriptions.get_timeline,
      inputSchema: getTimelineInput,
      annotations: READ_ONLY,
    },
    async (args) => text(getTimeline(getTimelineInput.parse(args ?? {}))),
  );

  server.registerTool(
    'get_faq',
    {
      title: 'Get official FAQ',
      description: toolDescriptions.get_faq,
      inputSchema: getFaqInput,
      annotations: READ_ONLY,
    },
    async (args) => text(getFaq(getFaqInput.parse(args ?? {}))),
  );

  return server;
}
