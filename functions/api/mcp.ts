// Same-origin MCP endpoint for the single Cloudflare Pages deploy:
// the static app and this Pages Function ship together, so the browser
// reaches the tools at POST /api/mcp on the app's own origin (no CORS,
// no separate Node service needed for staging).
//
// Stateless Streamable HTTP, mirroring mcp-server/server.ts exactly:
// one McpServer + one WebStandardStreamableHTTPServerTransport
// (stateless, no sessionIdGenerator) per POST; GET/DELETE (and any other
// non-POST method) answered 405 because a stateless server opens no
// stream and keeps no session.
//
// Security posture (anyone can call this endpoint directly, not just
// the app) — identical to the Node server:
//   - request body capped (MAX_BODY_BYTES env, default 16 KB) while
//     reading, whatever Content-Length declares;
//   - per-IP in-memory rate limit (RATE_LIMIT_PER_MINUTE env, default
//     60; per isolate — fine for staging, use a shared store to scale);
//   - cross-origin browser calls rejected: an Origin header that is
//     not this deployment's own origin gets 403. Same-origin calls
//     (the app itself) and non-browser callers need no CORS;
//   - tool inputs validated twice: by the MCP SDK against the zod
//     schemas, and again inside the handlers' strict zod objects
//     (unknown input keys are rejected, never silently stripped);
//   - errors return a generic JSON-RPC error — no stack traces, no
//     internals;
//   - no secrets, no auth state, read-only tools only.
// Idempotency: AI Connect may send `_meta['app.tensorpass/idempotencyKey']`
// with a call. Every tool here is read-only, so a repeated call is
// already safe; the key is accepted and deliberately not stored.

import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createDeltaMcpServer } from '../../shared/mcpServer.js';
import { createRateLimit } from '../../shared/rateLimit.js';

export interface McpFunctionEnv {
  MAX_BODY_BYTES?: string;
  RATE_LIMIT_PER_MINUTE?: string;
}

/** Minimal shape of the Pages Functions context this handler uses. */
export interface McpFunctionContext {
  request: Request;
  env?: McpFunctionEnv;
}

const DEFAULT_MAX_BODY_BYTES = 16_384;
const DEFAULT_RATE_LIMIT_PER_MINUTE = 60;

// One limiter per isolate, keyed by client IP. The limit is read from
// env on first use so tests/deployments can tune it without code edits.
let rateLimit: ReturnType<typeof createRateLimit> | undefined;
let rateLimitPerMinute = 0;

function limiter(env: McpFunctionEnv | undefined) {
  const limit = envInt(env?.RATE_LIMIT_PER_MINUTE, DEFAULT_RATE_LIMIT_PER_MINUTE);
  if (!rateLimit || limit !== rateLimitPerMinute) {
    rateLimit = createRateLimit(limit);
    rateLimitPerMinute = limit;
  }
  return rateLimit;
}

function envInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function jsonRpcError(status: number, code: number, message: string, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null }), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

/** Read the body with a hard byte cap; returns the parsed JSON value. */
async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const declared = Number.parseInt(request.headers.get('content-length') ?? '', 10);
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw Object.assign(new Error('Request body too large'), { status: 413 });
  }
  if (!request.body) return undefined;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw Object.assign(new Error('Request body too large'), { status: 413 });
    }
    chunks.push(value);
  }
  const raw = new TextDecoder().decode(
    chunks.reduce<Uint8Array>((acc, chunk) => {
      const merged = new Uint8Array(acc.byteLength + chunk.byteLength);
      merged.set(acc);
      merged.set(chunk, acc.byteLength);
      return merged;
    }, new Uint8Array(0)),
  );
  if (raw.trim() === '') return undefined;
  return JSON.parse(raw) as unknown; // SyntaxError handled by caller
}

export async function handleMcpRequest(request: Request, env?: McpFunctionEnv): Promise<Response> {
  try {
    if (new URL(request.url).pathname !== '/api/mcp') {
      return jsonRpcError(404, -32000, 'Not found');
    }
    // Cross-origin browser calls are not part of this deployment: the
    // app calls /api/mcp same-origin. (The self-hosted Node server
    // supports an ALLOWED_ORIGINS list for split deployments instead.)
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) {
      return jsonRpcError(403, -32000, 'Origin not allowed');
    }
    if (request.method !== 'POST') {
      return jsonRpcError(405, -32000, 'Method not allowed', { allow: 'POST' });
    }

    const ip =
      request.headers.get('cf-connecting-ip') ??
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      'unknown';
    const allowed = limiter(env)(ip);
    if (!allowed.ok) {
      return jsonRpcError(429, -32000, 'Too many requests', {
        'retry-after': String(allowed.retryAfterSeconds),
      });
    }

    let body: unknown;
    try {
      body = await readJsonBody(request, envInt(env?.MAX_BODY_BYTES, DEFAULT_MAX_BODY_BYTES));
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 413) return jsonRpcError(413, -32000, 'Request body too large');
      return jsonRpcError(400, -32700, 'Parse error: body is not valid JSON');
    }

    const server = createDeltaMcpServer({
      // Workers forbids the SDK's default Ajv code generation, and
      // these read-only tools never elicit form input.
      jsonSchemaValidator: {
        getValidator: () => () => ({
          valid: false,
          data: undefined,
          errorMessage: 'Elicitation is not supported by this server',
        }),
      },
    });
    // No sessionIdGenerator: stateless mode (the SDK disables session
    // management when it is not provided).
    const transport = new WebStandardStreamableHTTPServerTransport();
    await server.connect(transport);
    // Deliberately no transport.close() here: handleRequest returns a
    // Response whose SSE body is still streaming, and closing the
    // transport would truncate it. The per-request server/transport
    // pair is stateless and is reclaimed with the request.
    return await transport.handleRequest(request, { parsedBody: body });
  } catch {
    // Never leak internals: generic error, details stay server-side.
    return jsonRpcError(500, -32603, 'Internal error');
  }
}

/** Cloudflare Pages Functions entry point: routes /api/mcp here. */
export async function onRequest(context: McpFunctionContext): Promise<Response> {
  return handleMcpRequest(context.request, context.env);
}
