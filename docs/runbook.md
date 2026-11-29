# Runbook

## Local setup

```bash
bun install
cp .env.example .env
bun run db:start
bun run db:migrate
bun run db:seed
bun run --bun dev
```

Run the email worker in a second terminal so verification, reset, and invitation emails are delivered:

```bash
bun run email:worker
```

Seed login: `seed@example.com` / `Seed.Pass.123!`.

## Verification

```bash
bun run check
bun run lint
bun run test
bun run test:bun
bun run test:e2e
bun run --bun build
```

Integration tests expect the Postgres container from `compose.yaml` on port `5433`.

## Database changes

- Edit schemas under `src/lib/server/db/`.
- Generate a migration with `bun run db:generate`.
- Apply with `bun run db:migrate`.
- Commit both SQL and Drizzle metadata.
- Runtime database access uses Drizzle with Bun SQL. The `postgres` package remains a dev-only fallback for Node-based Vitest integration tests; production, seed, and worker scripts use Bun SQL.
- The active-subscription unique index intentionally fails when duplicate `active` or `trialing` rows exist. Resolve those duplicates explicitly before applying the migration.

## Deployment

Build uses `@sveltejs/adapter-bun` and outputs a standalone Bun server to `build/`. The Dockerfile runs Bun as a non-root user, includes a `/health` healthcheck, and bundles the email worker as `build/email-worker.js`.

Required environment:

- `DATABASE_URL`
- `ORIGIN`
- `BETTER_AUTH_SECRET`

Optional:

- `EMAIL_PROVIDER=resend`
- `RESEND_API_KEY`
- `EMAIL_FROM`

Email is queued in the database and delivered asynchronously. Run `bun run email:worker` locally, or `bun build/email-worker.js` in the runtime image, as a separate process. Delivery is at-least-once, so provider adapters should use idempotency keys when supported.

Start with:

```bash
HOST=0.0.0.0 PORT=3000 bun ./build
```

`GET /health` checks database connectivity and returns `{ "status": "ok" }` or HTTP 503.

## Security notes

- Auth form actions use `Bun.redis` when `REDIS_URL` is configured, so limits are shared across instances. Without Redis, the limiter uses process-local memory and is suitable only for single-instance deployments. Redis errors fail the request instead of silently bypassing the limit. Bun's native client requires Redis 7.2 or newer.
- Billing provider adapters must verify webhook signatures and discard stale or out-of-order snapshots before calling `syncSubscriptionFromEvent()`. Resolve quota limits from current entitlements before calling `consumeQuota()`.
- `bun audit` reports moderate dev-only advisories in `esbuild` and `minimatch`; transitive ranges currently block an in-range fix. Review again when upstream ranges change.
- Security headers, CSP, HSTS and structured server error logging are configured in `src/hooks.server.ts`. SvelteKit adds nonce/hash-based script CSP; `style-src` retains `'unsafe-inline'` for existing inline styles.
