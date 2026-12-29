// Protocol-level tests: a real MCP client (Streamable HTTP) against the real
// server on an ephemeral port, plus raw-HTTP checks for CORS / rate limiting /
// body caps / method handling. No mocks.

import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createMcpHttpServer } from './server.js';
import type { McpServerOptions } from './server.js';

async function start(options: McpServerOptions = {}): Promise<{ server: Server; base: string }> {
  const server = createMcpHttpServer(options);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return { server, base: `http://127.0.0.1:${port}` };
}

function toolJson(result: Awaited<ReturnType<Client['callTool']>>): Record<string, unknown> {
  const content = result.content as Array<{ type: string; text?: string }>;
  const text = content.find((c) => c.type === 'text')?.text ?? '';
  return JSON.parse(text) as Record<string, unknown>;
}

describe('MCP protocol (real client, real server)', () => {
  let server: Server;
  let base: string;
  let client: Client;

  beforeAll(async () => {
    ({ server, base } = await start({ allowedOrigins: ['https://app.example.com'] }));
    client = new Client({ name: 'delta-test-client', version: '0.1.0' });
    await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/api/mcp`)));
  });

  afterAll(async () => {
    await client.close();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('lists exactly the five tools, all read-only', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      'check_eligibility',
      'get_competition_rules',
      'get_event_details',
      'get_faq',
      'get_timeline',
    ]);
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
      expect(tool.description).toBeTruthy();
    }
  });

  it('get_event_details returns flagged facts', async () => {
    const data = toolJson(await client.callTool({ name: 'get_event_details', arguments: {} }));
    const facts = data.facts as Array<{ fact: string; status: string; source_url: string }>;
    expect(facts.length).toBeGreaterThan(15);
    expect(facts.every((f) => f.source_url === 'https://deltabuildcup.pages.dev')).toBe(true);
    expect(facts.find((f) => f.fact.includes('MLH'))?.status).toBe('unconfirmed');
  });

  it('check_eligibility validates team size against the ≤4 rule', async () => {
    const ok = toolJson(
      await client.callTool({
        name: 'check_eligibility',
        arguments: { participantType: 'student', teamSize: 3, projectStage: 'prototype' },
      }),
    );
    expect(ok.verdict).toBe('eligible');
    const tooBig = toolJson(
      await client.callTool({
        name: 'check_eligibility',
        arguments: { participantType: 'student', teamSize: 6, projectStage: 'prototype' },
      }),
    );
    expect(tooBig.verdict).toBe('not_eligible_as_described');
  });

  it('get_competition_rules, get_timeline and get_faq answer over the protocol', async () => {
    const rules = toolJson(
      await client.callTool({ name: 'get_competition_rules', arguments: { stage: 2 } }),
    );
    expect(JSON.stringify(rules)).toMatch(/Community Voting/);
    const timeline = toolJson(await client.callTool({ name: 'get_timeline', arguments: {} }));
    expect(String(timeline.warning)).toMatch(/not final/i);
    const faq = toolJson(
      await client.callTool({ name: 'get_faq', arguments: { query: 'registration' } }),
    );
    expect(JSON.stringify(faq)).toMatch(/Coming Soon/);
  });

  it('rejects invalid tool arguments as an error result, not a crash', async () => {
    const result = await client.callTool({
      name: 'check_eligibility',
      arguments: { participantType: 'student', teamSize: 'three', projectStage: 'prototype' },
    });
    expect(result.isError).toBe(true);
    const unknown = await client.callTool({ name: 'delete_everything', arguments: {} });
    expect(unknown.isError).toBe(true);
  });

  it('accepts an AI Connect idempotency key in _meta (read-only tools)', async () => {
    const result = await client.callTool({
      name: 'get_timeline',
      arguments: {},
      _meta: { 'app.tensorpass/idempotencyKey': 'test-key-123' },
    });
    expect(result.isError).not.toBe(true);
  });

  it('answers GET /api/mcp with 405 and /healthz with ok', async () => {
    const get = await fetch(`${base}/api/mcp`);
    expect(get.status).toBe(405);
    const health = await fetch(`${base}/healthz`);
    expect(health.status).toBe(200);
    expect(((await health.json()) as { ok: boolean }).ok).toBe(true);
  });

  it('rejects disallowed CORS origins and allows configured ones', async () => {
    const evil = await fetch(`${base}/api/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://evil.example.com' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    });
    expect(evil.status).toBe(403);

    const preflight = await fetch(`${base}/api/mcp`, {
      method: 'OPTIONS',
      headers: {
        origin: 'https://app.example.com',
        'access-control-request-method': 'POST',
      },
    });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe('https://app.example.com');
  });
});

describe('MCP server limits', () => {
  it('rate-limits per IP with 429 + Retry-After', async () => {
    const { server, base } = await start({ rateLimitPerMinute: 2 });
    try {
      const call = () =>
        fetch(`${base}/api/mcp`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: {
              protocolVersion: '2025-03-26',
              capabilities: {},
              clientInfo: { name: 'limit-test', version: '0' },
            },
          }),
        });
      expect((await call()).status).toBe(200);
      expect((await call()).status).toBe(200);
      const third = await call();
      expect(third.status).toBe(429);
      expect(third.headers.get('retry-after')).toBeTruthy();
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('caps request body size with 413 and rejects malformed JSON with 400', async () => {
    const { server, base } = await start({ maxBodyBytes: 128 });
    try {
      const big = await fetch(`${base}/api/mcp`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', pad: 'x'.repeat(500) }),
      });
      expect(big.status).toBe(413);

      const malformed = await fetch(`${base}/api/mcp`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{not json',
      });
      expect(malformed.status).toBe(400);
      const body = (await malformed.json()) as { error: { message: string } };
      expect(body.error.message).not.toMatch(/at .*\(|node_modules/); // no stack leak
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
