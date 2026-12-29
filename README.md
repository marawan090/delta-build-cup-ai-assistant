# Delta Build Cup AI Assistant

A bilingual (Arabic RTL / English LTR) assistant for **DELTA BUILD CUP** — the open
technology project competition organized by AWS User Group Damanhour — built with
[TensorPass AI Connect](https://tensorpass.app/docs) (`@tensorpass/aiconnect@0.1.30` +
`@tensorpass/aiconnect-react@0.1.30`, React 19).

Visitors connect **their own** AI account (AI Wallet extension, or a TensorPass /
OpenRouter sign-in). Answers stream from their account and are grounded **only** in
verified public data about the event, served to the model through this app's own
**MCP server** (Streamable HTTP). This site never sees visitor credentials and holds
no AI API keys.

**Live staging:** <https://delta-build-cup-ai-assistant.pages.dev> ·
**Repository:** <https://github.com/marawan090/delta-build-cup-ai-assistant>

## Live verification (2026-12-29)

Verified end-to-end on the deployed staging site (Git-integrated Cloudflare
Pages, deployment `25f39d0c`):

- **Wallet connection:** Connect → TensorPass → Google sign-in → Authorize
  AI Wallet → "Connected — Provider: TensorPass · Model: quick". No payment.
- **Streaming + MCP (English):** a team-eligibility question streamed
  progressively with tool activity "Checked: check_eligibility"; correct
  answer (maximum team size 4).
- **Streaming + MCP (Arabic, RTL):** an Arabic timeline question streamed
  with tool activity `get_timeline`; correctly hedged answer (announced
  window not final, registration not open).
- **MCP endpoint:** `POST /api/mcp` `tools/list` returns the five tools;
  `check_eligibility` with team size 6 returns `not_eligible_as_described`.
- **Site key:** public key bound to `delta-build-cup-ai-assistant.pages.dev`,
  also served at `/.well-known/tensorpass-site.txt`. TensorPass Explore
  listing is excluded for `pages.dev` shared hosts (an own domain would be
  needed for listing; chat works regardless).
- **Tests:** 57/57 app tests pass; lint, typecheck, and build clean.
  `npm audit --audit-level=high` could not complete in the build
  environment (registry policy returned 403 for the audit endpoint), so no
  clean-audit claim is made.

> **Data honesty is the core feature.** Every fact carries a status —
> `confirmed` or `unconfirmed` — plus its source URL. The announced window
> "15 March – 3 April 2027" is displayed on the official site under "Coming Soon"
> (not final), Alexandria is only the **proposed** Grand Finale location (venue
> pending), registration is **not open**, and no MLH affiliation is claimed
> (it is not announced on the official site). The UI badges, the system prompt,
> and every MCP tool result all preserve these caveats.

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Visitor browser"]
        UI["React 19 app (Vite)\nAR/EN + RTL, wallet UI, streaming chat"]
        SDK["AI Connect SDK\nAiConnect + AiConnectProvider\nuseAiConnect / useAiChat"]
        UI --> SDK
    end
    Wallet["Visitor's AI account\n(AI Wallet / TensorPass / OpenRouter)"]
    MCP["MCP endpoint (same origin)\nPages Function functions/api/mcp.ts\nPOST /api/mcp · Streamable HTTP · 5 read-only tools"]
    Data["shared/deltaData.ts\nverified facts + status + source_url"]

    SDK -- "chat runs on visitor account" --> Wallet
    Wallet -- "tool calls via McpToolSource" --> MCP
    MCP --> Data
    UI -- "event panel / badges" --> Data
```

- **Frontend** — Vite + React 19 + TypeScript, static output for Cloudflare Pages.
  Vite (rather than Next.js) was chosen because the app is a single-page assistant
  with no SSR needs. One Pages deploy serves everything: the static app plus a
  Pages Function for the MCP endpoint, same-origin at `/api/mcp` — no separate
  service and no CORS for staging.
- **MCP endpoint, two transports, one tool set** — production/staging runs
  `functions/api/mcp.ts` (Cloudflare Pages Function +
  `@modelcontextprotocol/sdk` `WebStandardStreamableHTTPServerTransport`,
  stateless); local dev and self-hosting run `mcp-server/server.ts` (plain Node
  `http` + `StreamableHTTPServerTransport`, also stateless). Both register the
  identical five tools from `shared/mcpServer.ts`; tool logic lives in
  `shared/toolHandlers.ts` (zod-validated, pure, unit-tested), so each transport
  is a thin protocol shell with the same hardening (body cap, per-IP rate
  limit, strict input validation, generic errors, GET/DELETE → 405). The MCP
  pattern follows TensorPass's own `examples/web-components` /
  `examples/nextjs` (stateless, one server + transport per POST).
- **Shared data** — `shared/deltaData.ts` is the single source of truth for the UI
  panel, the system prompt (`src/systemPrompt.ts`), and the MCP tools.

## Quick start

Requirements: Node ≥ 20 (developed and verified on Node v24.22.1; the published
`@tensorpass/aiconnect@0.1.30` packages declare no `engines` restriction — the
Node ≥ 26 requirement is only in the aiconnect monorepo itself).

```bash
npm install

# Terminal 1 — MCP server on http://localhost:8787/api/mcp
npm run dev:mcp

# Terminal 2 — frontend on http://localhost:5173 (proxies /api/mcp → :8787)
npm run dev
```

Without a site key the app runs in an honest **setup state**: event information,
stages and FAQ are fully available, wallet/chat are disabled with an explanation,
and nothing is simulated.

### Enabling live chat (site key)

Every site needs a public TensorPass site key (`tpk_…`). It is public — it
belongs in the page's code and grants no access by itself — and it is bound
to the domain it was created for, plus `http://localhost` / `http://127.0.0.1`
at any port for development. Creating one requires signing in to TensorPass
in the browser the command opens:

```bash
npx @tensorpass/aiconnect site-key <your-domain>
```

Then copy `.env.example` to `.env` and set:

```bash
VITE_AICONNECT_SITE_KEY=tpk_...
```

Restart `npm run dev`. The connect button now opens the real AI Connect picker;
chat answers stream from the visitor's connected account, calling the MCP tools
as needed. (Optionally publish `tensorpass-key=tpk_...` at
`/.well-known/tensorpass-site.txt` or a `_tensorpass` TXT record for TensorPass
Explore listing.)

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `VITE_AICONNECT_SITE_KEY` | frontend (build time) | Public TensorPass site key. Absent → setup state, chat disabled. |
| `VITE_MCP_URL` | frontend (build time) | MCP endpoint, default `/api/mcp` (same origin). Set a full URL if the MCP server is hosted elsewhere. |
| `PORT` | Node MCP server | Listen port, default `8787`. |
| `ALLOWED_ORIGINS` | Node MCP server | Comma-separated browser origins allowed cross-origin. Empty = same-origin only (recommended). The Pages Function always rejects cross-origin browser calls. |
| `RATE_LIMIT_PER_MINUTE` | MCP endpoint (both transports) | Per-IP request cap, default `60`. On Pages, set it as a Pages environment variable. |
| `MAX_BODY_BYTES` | MCP endpoint (both transports) | Request body cap, default `16384`. On Pages, set it as a Pages environment variable. |

## MCP tools

All tools are read-only (`readOnlyHint`, `idempotentHint`), take zod-validated
inputs, and return JSON whose facts each carry `status`
(`confirmed`/`unconfirmed`) and `source_url`. AI Connect's idempotency key
(`_meta['app.tensorpass/idempotencyKey']`) is accepted; since nothing is written,
repeated calls are naturally safe.

| Tool | Input | Returns |
|---|---|---|
| `get_event_details` | `topic?`: `all` \| `overview` \| `organizer` \| `finale` \| `partnerships` \| `status` | Verified event facts (name, organizer, scale, finale, partnerships, unconfirmed dates/venue/registration/MLH/prizes) |
| `check_eligibility` | `participantType` (enum), `teamSize` (int 1–100), `projectStage` (`existing`/`prototype`/`new_idea`/`none`), `usesAwsInitially?` (bool) | `verdict` (`eligible` / `not_eligible_as_described` / `needs_confirmation`), reasons, caveats, eligibility facts. Team > 4 is rejected per the published rule. |
| `get_competition_rules` | `stage?`: int 1–5 | The five stages and rules (2-min video, top-10 voting, 80% jury / 20% community, AWS architecture challenge with no rebuild/deploy, in-person finale) |
| `get_timeline` | `includeUnconfirmed?`: bool (default true) | Announced window + explicit "not final" warning; registration/per-stage dates unpublished |
| `get_faq` | `query?`: string ≤ 200 chars | Official FAQ, optionally keyword-filtered (falls back to full FAQ on no match) |

Example call (raw JSON-RPC; normally the model calls these via `McpToolSource`):

```bash
curl -X POST http://localhost:8787/api/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{
        "name":"check_eligibility",
        "arguments":{"participantType":"student","teamSize":3,"projectStage":"prototype"}}}'
```

Response (SSE `data:` payload, text content is JSON):

```json
{
  "tool": "check_eligibility",
  "verdict": "eligible",
  "reasons": [
    "Team of 3 is within the maximum of four.",
    "\"student\" is one of the eligible groups the site lists.",
    "Prototypes are welcome."
  ],
  "caveats": [
    "Registration is not open yet (\"Coming Soon\" on the official site) — eligibility here means \"fits the published rules\", not \"can register today\".",
    "Age, nationality/residency, entry fee, and language requirements are not published yet."
  ],
  "facts": [ { "fact": "…", "status": "confirmed", "source_url": "https://deltabuildcup.pages.dev", "quote": "…" } ]
}
```

`GET /healthz` returns `{ ok: true, tools: [...] }` for uptime checks.

## Commands

```bash
npm run dev          # frontend (Vite, :5173)
npm run dev:mcp      # MCP server with reload (tsx watch, :8787)
npm run build        # full typecheck (app, Node server, Pages Function, tests)
                     # + vite build (dist/) + compile Node MCP server (dist-server/)
npm run start:mcp    # run compiled MCP server
npm run typecheck    # tsc: app, Node server, Pages Function, and tests
npm run lint         # eslint (flat config, typescript-eslint + react-hooks)
npm test             # vitest (57 tests): tool handlers, real MCP protocol over
                     # HTTP (Node server) and via the Pages Function handler,
                     # i18n/dir, system-prompt grounding, component smoke tests
npm run audit        # npm audit --audit-level=high
```

## Internationalization / RTL

- One-click AR/EN toggle; `document.documentElement.lang`/`dir` switch together
  (`ar` → `rtl`), and the AI Connect provider receives the matching `locale`
  (the SDK ships Arabic copy for its picker/modules).
- All UI strings live in `src/i18n.ts` (a test asserts key parity and non-empty
  Arabic); the official FAQ is translated in `EventInfo` without adding facts.
- CSS uses **logical properties only** (`margin-inline`, `padding-inline`,
  `inset-inline-*`, `text-align: start/end`), so RTL mirrors correctly.
- The system prompt is language-neutral: the model answers in the visitor's
  language regardless of UI language (changing the system string would reset
  the kept conversation, so it stays constant).

## Security notes

- No AI credentials anywhere in this repo; the only key is the **public** site key.
- The MCP endpoint assumes hostile direct callers on both transports: body-size
  cap enforced while reading, per-IP in-memory rate limiting (429 +
  `Retry-After`), strict zod input validation (unknown keys rejected), generic
  JSON-RPC errors with no stack leaks, GET/DELETE on `/api/mcp` → 405
  (stateless). Cross-origin browser calls are rejected with 403 — on Pages
  unconditionally (the app is same-origin), on the Node server unless the
  origin is listed in `ALLOWED_ORIGINS`.
- Frontend ships `public/_headers` (nosniff, frame denial, referrer/permissions
  policy) for Cloudflare Pages. There is deliberately **no** `public/_redirects`
  SPA catch-all: Cloudflare applies `_redirects` rules to static-asset
  responses regardless of whether an asset matches, so `/* /index.html 200`
  would swallow real files such as `/callback.html` and
  `/.well-known/tensorpass-site.txt`. Pages' built-in SPA fallback (no
  `404.html` in the output) serves `index.html` for unmatched paths instead,
  while `public/_routes.json` routes only `/api/mcp` to the Function, so
  static assets — including `/callback.html` — are always served as files.
- Rate limiting is per-process/per-isolate memory — fine for staging and one
  instance; use a shared store if the endpoint ever scales horizontally.

## Deployment (staging) — one Cloudflare Pages deploy

Nothing here is deployed by default; these are the ready-to-run steps. A
single Pages project serves the static app **and** the MCP endpoint:
`functions/api/mcp.ts` is bundled by Pages automatically (the `functions/`
directory at the repo root), and `public/_routes.json` invokes it only for
`/api/mcp`, so every other path is a static asset (or the built-in SPA
fallback). No separate MCP host, no CORS, `VITE_MCP_URL` stays `/api/mcp`.

**Pages project settings (dashboard / Git integration)**

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (repo root — `functions/` must be visible to Pages) |
| Environment variable | `VITE_AICONNECT_SITE_KEY=tpk_…` (public site key; Vite inlines it at build time, so set it **before** building and rebuild after changing it) |

**Or deploy from a checkout with Wrangler**

```bash
# .env holds VITE_AICONNECT_SITE_KEY for the local build (gitignored).
npm run build
npx wrangler pages deploy dist --project-name delta-build-cup-ai-assistant
```

Run the deploy from the repo root so Wrangler picks up `functions/` and
`wrangler.toml` (`pages_build_output_dir = "dist"`). The resulting site is
`https://delta-build-cup-ai-assistant.pages.dev` with the MCP endpoint at
`https://delta-build-cup-ai-assistant.pages.dev/api/mcp`.

**Site-key domain binding — read before deploying under another name.** A
TensorPass site key is bound to the domain it was created for: it works on
`https://<that-domain>` and on `http://localhost` / `http://127.0.0.1` at
any port, and **not** on other hosts — including other `*.pages.dev`
subdomains and per-deployment preview URLs (`<hash>.delta-build-cup-ai-assistant.pages.dev`).
If the production subdomain ends up different from the one the key was
created for, generate a fresh key for the actual domain
(`npx @tensorpass/aiconnect site-key <actual-domain>`), update
`VITE_AICONNECT_SITE_KEY`, publish the matching
`tensorpass-key=tpk_…` line at `public/.well-known/tensorpass-site.txt`,
and rebuild/redeploy. The key itself is public (it belongs in the page's
code and grants no access by itself); the `.well-known` line is what lets
TensorPass Explore list the site.

**Alternative: self-host the MCP server** (not needed for Pages staging)

```bash
docker build -t delta-build-cup-mcp .
docker run -p 8787:8787 \
  -e ALLOWED_ORIGINS=https://your-app.example.com \
  delta-build-cup-mcp
```

Then build the frontend with `VITE_MCP_URL=https://<mcp-host>/api/mcp`.

**Post-deploy smoke checks**

```bash
curl -s https://delta-build-cup-ai-assistant.pages.dev/api/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'   # five tools, SSE data:
curl -s -o /dev/null -w '%{http_code}
' \
  https://delta-build-cup-ai-assistant.pages.dev/api/mcp        # GET → 405
curl -s https://delta-build-cup-ai-assistant.pages.dev/.well-known/tensorpass-site.txt
curl -sI https://delta-build-cup-ai-assistant.pages.dev/callback.html | head -1
```

## Screenshots

Captured locally (Playwright, headless Chromium) before the site key was
configured; the live staging site above has wallet/chat enabled and verified.

![Desktop English](docs/screenshots/desktop-en.png)
![Desktop Arabic (RTL)](docs/screenshots/desktop-ar.png)
![Mobile English](docs/screenshots/mobile-en.png)
![Mobile Arabic (RTL)](docs/screenshots/mobile-ar.png)
![Wallet setup state](docs/screenshots/wallet-setup.png)
![MCP tools over real HTTP](docs/screenshots/mcp-tools.png)

## Data provenance & honest limitations

- Facts were extracted **2026-12-29** from the official site
  <https://deltabuildcup.pages.dev> — the only public source about this event
  found (no MLH listing, social post, or event-platform page; similarly named
  events such as DeltaBuild India / Delta Cup Thailand are different events and
  are explicitly excluded). Re-verify the site before any demo: registration,
  schedule, and venue are exactly the things likely to change.
- Live wallet/AI verification was completed on staging on 2026-12-29 (see
  "Live verification" above). Component tests still mock the SDK **at the SDK
  boundary only** (labelled in `src/App.test.tsx`); no wallet or AI success is
  simulated anywhere in the app.
- The production bundle is large (~925 kB minified main chunk, plus the SDK's PDF
  worker) because AI Connect ships attachment/PDF support; Vite warns about chunk
  size. Acceptable for a demo; code-splitting the chat route is the obvious next step.
- Answers ultimately come from the visitor's chosen model. Grounding (system
  prompt + tools + status flags) strongly constrains it, but no client-side app
  can guarantee a third-party model never paraphrases a caveat away.

## AI-model disclosure

- Muse Spark 1.3 (Meta Muse): implementation of this app, MCP server, tests, and README.
- Event data was extracted and verified by a separate research stream from the
  official site (see provenance above); SDK APIs were verified against the
  aiconnect repo at version 0.1.30 and the published npm packages.
