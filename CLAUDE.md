# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The marketing site and licensing backend for the Justrack/Rustracker desktop app (sister repo at `../rustracker`). A SvelteKit app deployed to Cloudflare Workers that signs Ed25519 license keys when Polar payment webhooks fire, persists them to D1, and emails them via Resend. Also hosts a beta-signup endpoint and a license-recovery page.

## Stack

SvelteKit + Svelte 5 (runes mode is **forced** for everything outside `node_modules` via `svelte.config.js`), `@sveltejs/adapter-cloudflare` targeting Workers, Tailwind v4, mdsvex (`.svx` and `.md` are valid Svelte page extensions). Bun is the package manager (`bun.lock`). No test runner is configured — don't invent one.

## Commands

- `bun run dev` — Vite dev server.
- `bun run build` — `wrangler types --check && vite build`. Build *requires* the wrangler type-check to pass; if it fails, regenerate types.
- `bun run preview` — `wrangler dev .svelte-kit/cloudflare/_worker.js --port 4173`. Preview runs the built worker through wrangler (not `vite preview`) so D1/KV bindings are exercised.
- `bun run check` — `wrangler types --check && svelte-kit sync && svelte-check`. Full type-check pipeline; run before claiming a change is clean.
- `bun run gen` — regenerate `worker-configuration.d.ts` from wrangler bindings. Re-run whenever you edit `wrangler.jsonc` or `platform.env` typings will drift.
- `bunx wrangler d1 migrations apply justrack-licenses` — apply migrations in `migrations/`.

## Architecture

**Worker bindings** live in `wrangler.jsonc`: `DB` (D1, database name `justrack-licenses`) and `RATE_LIMIT` (KV). Server code reaches them via `platform.env.{DB,RATE_LIMIT,...}` inside SvelteKit `RequestHandler`s. The committed `database_id` and KV `id` are placeholders — real IDs come from `wrangler d1 create` / `wrangler kv namespace create` and are not committed.

**Secrets** (set with `wrangler secret put`, never in `wrangler.jsonc`): `POLAR_WEBHOOK_SECRET`, `LICENSE_SIGNING_KEY`, `RESEND_API_KEY`.

**Licensing flow** — the heart of this repo:

1. Polar POSTs an `order.paid` / `order.created` event to [/api/polar/webhook](src/routes/api/polar/webhook/+server.ts).
2. [`verifyPolarSignature`](src/lib/server/licensing.ts:50) validates the Standard Webhooks HMAC-SHA256 over `webhook-id.webhook-timestamp.body` using `POLAR_WEBHOOK_SECRET`. Constant-time compare; multiple `v1,<sig>` entries are accepted (any match wins).
3. Idempotence check on `licenses.order_id` (UNIQUE in [migrations/0001_licenses.sql](migrations/0001_licenses.sql)).
4. [`signLicense`](src/lib/server/licensing.ts:31) produces a key shaped `JTRK.<payloadB64url>.<sigB64url>`, Ed25519-signed with `LICENSE_SIGNING_KEY` (32-byte raw seed, base64-standard). Payload: `{email, tier:"pro", order_id, issued_at}`.
5. Insert into D1 `licenses`, then send via Resend ([src/lib/server/email.ts](src/lib/server/email.ts) — `from: Justrack <no-reply@justrack.app>`, French copy). On success, stamp `email_sent_at`.

**Key pair generation**: [scripts/gen-license-keys.sh](scripts/gen-license-keys.sh) writes the raw 32-byte public key to `../rustracker/src-tauri/keys/license_pub.key` (the Tauri app uses it for offline verification) and prints the base64 private seed for `wrangler secret put LICENSE_SIGNING_KEY`. Requires Homebrew openssl — macOS LibreSSL has no Ed25519.

**Recovery & rate limiting**:
- [/api/licenses/resend](src/routes/api/licenses/resend/+server.ts) re-sends the most recent license for an email. KV rate limit: 3/h per IP **and** 3/h per email. Always returns 200, even when no license is found, to avoid leaking membership.
- [/api/beta](src/routes/api/beta/+server.ts) collects beta signups; KV rate limit 5/h per IP; upserts on email.

## Conventions

- Svelte 5 runes only — write `$state`, `$props`, `$derived`. Don't use `export let` or legacy stores-as-state.
- Server-only code lives in `src/lib/server/` (SvelteKit will refuse to bundle it into the client).
- The license token format `JTRK.<payload>.<sig>` is consumed verbatim by the desktop app — do not change the prefix or separator without coordinating with `../rustracker`.
