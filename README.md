# Svelte SaaS Boilerplate

SvelteKit 2 / Svelte 5 starter with authentication, organizations, RBAC, billing entitlements and notifications.

## Stack

- bun as the package manager (`bun.lock` is the only lockfile)
- SvelteKit 2, Svelte 5 runes
- shadcn-svelte (vega style, phosphor icons) + Tailwind CSS 4
- Better Auth with Drizzle ORM, Bun SQL, and PostgreSQL
- Vitest (unit, component and integration projects)

## Setup

```bash
bun install
cp .env.example .env
bun run db:start
bun run db:migrate
bun run db:seed
bun run --bun dev
```

Set `DATABASE_URL`, `ORIGIN` and `BETTER_AUTH_SECRET` in `.env`. Email defaults to the `console` provider; set `EMAIL_PROVIDER=resend` and `RESEND_API_KEY` to send real mail.

## Scripts

| Command                      | Purpose                               |
| ---------------------------- | ------------------------------------- |
| `bun run --bun dev`          | Start the Bun dev server              |
| `bun run --bun build`        | Production build                      |
| `bun run --bun preview`      | Preview the production build          |
| `bun run check`              | `svelte-kit sync` + `svelte-check`    |
| `bun run lint`               | Prettier check + ESLint               |
| `bun run format`             | Prettier write                        |
| `bun run test`               | Run all Vitest projects               |
| `bun run test:bun`           | Run Bun-native integration tests      |
| `bun run test:e2e`           | Run Playwright smoke tests            |
| `bun run playwright:install` | Install the locked Playwright browser |
| `bun run email:worker`       | Process the email outbox              |
| `bun run db:migrate`         | Apply generated Drizzle migrations    |
| `bun run db:seed`            | Seed a local demo workspace           |

## Architecture

Thin SvelteKit controllers in `src/routes`, feature views in `src/lib/features`, shared UI in `src/lib/components`, and server-only capabilities in `src/lib/server`.

- `src/lib/server/auth` — session helpers and auth error mapping
- `src/lib/server/authz` — roles, permission vocabulary and resolution
- `src/lib/server/billing`: provider-agnostic entitlements, transactional sync, event idempotency, and atomic quotas
- `src/lib/server/email`: provider port, transactional outbox, retry/backoff, dead-letter, and worker
- `src/lib/server/notifications` — audience-targeted notifications
- `src/lib/server/db` — Drizzle schemas and Bun SQL client

Request-scoped `locals` are populated once in `src/hooks.server.ts`. See `docs/architecture.md` for the full layer map and dependency rules.

## Billing scope

The billing module is a provider-agnostic entitlement foundation. It stores plans, subscriptions, limits, features, and usage records. It also enforces one active or trialing subscription per organization, applies subscription snapshots transactionally with per-provider event idempotency, and provides atomic quota consumption.

It does not process payments or include provider adapters, signature verification, checkout, a customer portal, subscription-change UI, or provider-specific synchronization jobs. Provider adapters must verify signatures and discard stale or out-of-order snapshots before calling `syncSubscriptionFromEvent()`.

## Testing

```bash
bun run check
bun run lint
bun run test
bun run test:e2e
```

Database-backed integration tests live in `tests/integration` and expect the Postgres container from `compose.yaml` to be running.

## Deployment

The build uses `@sveltejs/adapter-bun` and produces a standalone Bun server in `build/`. The Dockerfile runs Bun as a non-root user, includes a `/health` healthcheck, and bundles the email worker as `build/email-worker.js`.

Required environment variables: `DATABASE_URL`, `ORIGIN` and `BETTER_AUTH_SECRET`. For real email delivery, also set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, and `EMAIL_FROM`. Set `REDIS_URL` to share auth rate limits across instances; without it, the limiter uses process-local memory. `DATABASE_URL` must point to a database reachable from the container.

```bash
bun run db:migrate
HOST=0.0.0.0 PORT=3000 bun ./build
```

Run the email worker as a separate process:

```bash
bun run email:worker
```

For Docker, build the image and run the web and worker processes separately. The web container includes a `/health` healthcheck.

```bash
docker build -t svelte-saas-boilerplate .
docker run --env-file .env -p 3000:3000 svelte-saas-boilerplate
docker run --env-file .env svelte-saas-boilerplate bun build/email-worker.js
```

CI runs migrations, `check`, `lint`, tests and the production build on pushes to `dev`/`main` and on pull requests.

## Docs

- `docs/architecture.md` — layer map and dependency rules
- `docs/adr/0001-feature-based-mvvm.md` — architecture decision
- `docs/ui-ux-audit.md` — accessibility audit, benchmarks and backlog
- `docs/runbook.md` — setup, deployment, security and operations notes

## License

MIT. See [LICENSE](LICENSE).
