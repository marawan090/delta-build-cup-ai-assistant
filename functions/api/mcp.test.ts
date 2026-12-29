// Protocol-level tests for the Cloudflare Pages Function handler
// (functions/api/mcp.ts), invoked directly with Web-standard Request /
// Response objects — the same objects the Pages runtime passes in.
// No mocks: real MCP SDK transport, real tool handlers, real data.

import { describe, expect, it } from 'vitest';
import { handleMcpRequest, onRequest } from './mcp.js';
import type { McpFunctionEnv } from './mcp.js';

const ORIGIN = 'https://delta-build-cup-ai-assistant.pages.dev';
let ipCounter = 0;

interface JsonRpcResponse {
  jsonrpc: string;
  id: number | null;
  result?: {
    protocolVersion?: string;
    serverInfo?: { name: string; version: string };
    tools?: Array<{ name: string; annotations?: { readOnlyHint?: boolean } }>;
    content?: Array<{ type: string; text?: string }>;
    isError?: boolean;
  };
  error?: { code: number; message: string };
}

async function rpc(
  payload: unknown,
  options: { env?: McpFunctionEnv; headers?: Record<string, string>; ip?: string } = {},
): Promise<{ status: number; headers: Headers; body: JsonRpcResponse }> {
  const response = await handleMcpRequest(
    new Request(`${ORIGIN}/api/mcp`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        origin: ORIGIN,
        // Unique IP per call so the per-isolate rate limiter never
        // leaks between tests (the rate-limit test opts out of this).
        'cf-connecting-ip': options.ip ?? `203.0.113.${++ipCounter}`,
        ...options.headers,
      },
      body: typeof payload === 'string' ? payload : JSON.stringify(payload),
    }),
    options.env,
  );
  const raw = await response.text();
  // Streamable HTTP answers POSTs with an SSE stream; the JSON-RPC
  // message is the `data:` payload. Plain JSON errors parse directly.
  const dataLine = raw.split('\n').find((line) => line.startsWith('data:'));
  const body = JSON.parse(dataLine ? dataLine.slice('data:'.length) : raw) as JsonRpcResponse;
  return { status: response.status, headers: response.headers, body };
}

function toolJson(body: JsonRpcResponse): Record<string, unknown> {
  const text = body.result?.content?.find((c) => c.type === 'text')?.text ?? '';
  return JSON.parse(text) as Record<string, unknown>;
}

const callTool = (name: string, args: Record<string, unknown>) =>
  rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });

describe('Pages Function MCP handler (stateless Streamable HTTP)', () => {
  it('answers initialize with the server identity', async () => {
    const { status, body } = await rpc({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'function-test', version: '0' },
      },
    });
    expect(status).toBe(200);
    expect(body.result?.serverInfo).toEqual({ name: 'delta-build-cup', version: '0.1.0' });
    expect(body.result?.protocolVersion).toBeTruthy();
  });

  it('lists exactly the five tools, all read-only', async () => {
    const { status, body } = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    expect(status).toBe(200);
    expect(body.result?.tools?.map((t) => t.name).sort()).toEqual([
      'check_eligibility',
      'get_competition_rules',
      'get_event_details',
      'get_faq',
      'get_timeline',
    ]);
    for (const tool of body.result?.tools ?? []) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
    }
  });

  it('get_event_details returns flagged facts', async () => {
    const { body } = await callTool('get_event_details', {});
    const facts = toolJson(body).facts as Array<{ fact: string; status: string; source_url: string }>;
    expect(facts.length).toBeGreaterThan(15);
    expect(facts.every((f) => f.source_url === 'https://deltabuildcup.pages.dev')).toBe(true);
    expect(facts.find((f) => f.fact.includes('MLH'))?.status).toBe('unconfirmed');
  });

  it('check_eligibility validates team size against the ≤4 rule', async () => {
    const ok = toolJson(
      (await callTool('check_eligibility', {
        participantType: 'student',
        teamSize: 3,
        projectStage: 'prototype',
      })).body,
    );
    expect(ok.verdict).toBe('eligible');
    const tooBig = toolJson(
      (await callTool('check_eligibility', {
        participantType: 'student',
        teamSize: 6,
        projectStage: 'prototype',
      })).body,
    );
    expect(tooBig.verdict).toBe('not_eligible_as_described');
  });

  it('get_competition_rules answers for a single stage', async () => {
    const { body } = await callTool('get_competition_rules', { stage: 2 });
    expect(JSON.stringify(toolJson(body))).toMatch(/Community Voting/);
  });

  it('get_timeline carries the not-final warning', async () => {
    const { body } = await callTool('get_timeline', {});
    expect(String(toolJson(body).warning)).toMatch(/not final/i);
  });

  it('get_faq answers a keyword query', async () => {
    const { body } = await callTool('get_faq', { query: 'registration' });
    expect(JSON.stringify(toolJson(body))).toMatch(/Coming Soon/);
  });

  it('rejects unknown input keys instead of stripping them', async () => {
    const { body } = await callTool('get_timeline', { includeUnconfirmed: true, bogus: 1 });
    expect(body.result?.isError).toBe(true);
    expect(body.result?.content?.[0]?.text).toMatch(/Unrecognized key/);
  });

  it('rejects invalid arguments and unknown tools as error results', async () => {
    const invalid = await callTool('check_eligibility', {
      participantType: 'student',
      teamSize: 'three',
      projectStage: 'prototype',
    });
    expect(invalid.body.result?.isError).toBe(true);
    const unknown = await callTool('delete_everything', {});
    expect(unknown.body.result?.isError).toBe(true);
  });

  it('accepts an AI Connect idempotency key in _meta (read-only tools)', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'get_timeline',
        arguments: {},
        _meta: { 'app.tensorpass/idempotencyKey': 'test-key-123' },
      },
    });
    expect(body.result?.isError).not.toBe(true);
  });

  it('answers GET and DELETE with 405 (stateless: no stream, no session)', async () => {
    for (const method of ['GET', 'DELETE']) {
      const response = await onRequest({
        request: new Request(`${ORIGIN}/api/mcp`, { method, headers: { origin: ORIGIN } }),
      });
      expect(response.status).toBe(405);
      expect(response.headers.get('allow')).toBe('POST');
    }
  });

  it('rejects cross-origin browser calls with 403', async () => {
    const { status } = await rpc(
      { jsonrpc: '2.0', id: 4, method: 'tools/list' },
      { headers: { origin: 'https://evil.example.com' } },
    );
    expect(status).toBe(403);
  });

  it('caps request body size with 413 and rejects malformed JSON with 400', async () => {
    const big = await rpc(
      { jsonrpc: '2.0', id: 5, method: 'tools/list', pad: 'x'.repeat(500) },
      { env: { MAX_BODY_BYTES: '128' } },
    );
    expect(big.status).toBe(413);

    const malformed = await rpc('{not json');
    expect(malformed.status).toBe(400);
    expect(malformed.body.error?.message).not.toMatch(/at .*\(|node_modules/); // no stack leak
  });

  // Last: this test reconfigures the shared per-isolate limiter.
  it('rate-limits per IP with 429 + Retry-After', async () => {
    const env = { RATE_LIMIT_PER_MINUTE: '2' };
    const ip = '198.51.100.7';
    const payload = { jsonrpc: '2.0', id: 6, method: 'tools/list' };
    expect((await rpc(payload, { env, ip })).status).toBe(200);
    expect((await rpc(payload, { env, ip })).status).toBe(200);
    const third = await rpc(payload, { env, ip });
    expect(third.status).toBe(429);
    expect(third.headers.get('retry-after')).toBeTruthy();
  });
});
