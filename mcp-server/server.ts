// Delta Build Cup MCP server — stateless Streamable HTTP at POST /api/mcp.
//
// Pattern follows TensorPass's own examples (examples/web-components and
// examples/nextjs in the aiconnect repo): one McpServer + one
// StreamableHTTPServerTransport (sessionIdGenerator: undefined) per request,
// GET/DELETE answered 405 because a stateless server opens no stream and
// keeps no session.
//
// Security posture (anyone can call this endpoint directly, not just the app):
//   - request body capped (MAX_BODY_BYTES, default 16 KB) while reading,
//     whatever Content-Length declares;
//   - per-IP in-memory rate limit (RATE_LIMIT_PER_MINUTE, default 60);
//   - CORS: cross-origin browser calls only from ALLOWED_ORIGINS (comma
//     separated). Same-origin / non-browser calls need no CORS. Prefer
//     serving the app and this server on one origin (path /api/mcp) so CORS
//     never comes into play;
//   - tool inputs validated twice: by the MCP SDK against the zod schemas,
//     and again inside the handlers' strict zod objects;
//   - errors return a generic JSON-RPC error — no stack traces, no internals;
//   - no secrets, no auth state, read-only tools only.
// Idempotency: AI Connect may send `_meta['app.tensorpass/idempotencyKey']`
// with a call. Every tool here is read-only, so a repeated call is already
// safe; the key is accepted and deliberately not stored.

import { createServer } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createDeltaMcpServer } from '../shared/mcpServer.js';
import { createRateLimit } from '../shared/rateLimit.js';
import { TOOL_NAMES } from '../shared/toolHandlers.js';

export { createRateLimit };

export interface McpServerOptions {
  allowedOrigins?: string[];
  rateLimitPerMinute?: number;
  maxBodyBytes?: number;
}

// --- HTTP plumbing -----------------------------------------------------------

function sendJson(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers }).end(JSON.stringify(body));
}

function jsonRpcError(res: ServerResponse, status: number, code: number, message: string, headers = {}) {
  sendJson(res, status, { jsonrpc: '2.0', error: { code, message }, id: null }, headers);
}

/** Returns true when the request was fully answered by CORS handling. */
function handleCors(
  req: IncomingMessage,
  res: ServerResponse,
  allowedOrigins: string[],
): boolean {
  const origin = req.headers.origin;
  if (!origin) return false; // same-origin or non-browser caller
  if (!allowedOrigins.includes(origin)) {
    jsonRpcError(res, 403, -32000, 'Origin not allowed');
    return true;
  }
  res.setHeader('access-control-allow-origin', origin);
  res.setHeader('vary', 'Origin');
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'content-type, mcp-session-id, mcp-protocol-version, last-event-id',
      'access-control-max-age': '86400',
    }).end();
    return true;
  }
  return false;
}

async function readBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = chunk as Buffer;
    total += buf.length;
    if (total > maxBytes) {
      const err = new Error('Request body too large');
      (err as Error & { status?: number }).status = 413;
      throw err;
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (raw.trim() === '') return undefined;
  return JSON.parse(raw) as unknown; // SyntaxError handled by caller
}

export function createMcpHttpServer(options: McpServerOptions = {}): Server {
  const allowedOrigins = options.allowedOrigins ?? [];
  const maxBodyBytes = options.maxBodyBytes ?? 16_384;
  const rateLimit = createRateLimit(options.rateLimitPerMinute ?? 60);

  return createServer((req, res) => {
    void (async () => {
      try {
        const { pathname } = new URL(req.url ?? '/', 'http://localhost');

        if (pathname === '/healthz') {
          sendJson(res, 200, { ok: true, service: 'delta-build-cup-mcp', tools: TOOL_NAMES });
          return;
        }
        if (pathname !== '/api/mcp') {
          jsonRpcError(res, 404, -32000, 'Not found');
          return;
        }
        if (handleCors(req, res, allowedOrigins)) return;
        if (req.method !== 'POST') {
          jsonRpcError(res, 405, -32000, 'Method not allowed', { allow: 'POST' });
          return;
        }

        const ip = req.socket.remoteAddress ?? 'unknown';
        const allowed = rateLimit(ip);
        if (!allowed.ok) {
          jsonRpcError(res, 429, -32000, 'Too many requests', {
            'retry-after': String(allowed.retryAfterSeconds),
          });
          return;
        }

        let body: unknown;
        try {
          body = await readBody(req, maxBodyBytes);
        } catch (err) {
          const status = (err as { status?: number }).status;
          if (status === 413) {
            jsonRpcError(res, 413, -32000, 'Request body too large');
          } else {
            jsonRpcError(res, 400, -32700, 'Parse error: body is not valid JSON');
          }
          return;
        }

        const server = createDeltaMcpServer();
        const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
        res.on('close', () => {
          void transport.close();
          void server.close();
        });
        await server.connect(transport);
        await transport.handleRequest(req, res, body);
      } catch {
        // Never leak internals: generic error, details stay server-side.
        if (!res.headersSent) {
          jsonRpcError(res, 500, -32603, 'Internal error');
        } else {
          res.end();
        }
      }
    })();
  });
}

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

// Run directly: `npm run dev:mcp` (tsx) or `npm run start:mcp` (compiled).
const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (invokedDirectly) {
  const port = envInt('PORT', 8787);
  const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  createMcpHttpServer({
    allowedOrigins,
    rateLimitPerMinute: envInt('RATE_LIMIT_PER_MINUTE', 60),
    maxBodyBytes: envInt('MAX_BODY_BYTES', 16_384),
  }).listen(port, () => {
    console.log(`Delta Build Cup MCP server on http://localhost:${port}/api/mcp`);
    console.log(
      allowedOrigins.length > 0
        ? `Cross-origin browser calls allowed from: ${allowedOrigins.join(', ')}`
        : 'Cross-origin browser calls: none (same-origin only)',
    );
  });
}
