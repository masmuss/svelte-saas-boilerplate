# CI budget

Measured on the real workflow history via the GitHub Actions API, not estimated.

## Audit before (last 60 completed runs of `ci.yml`)

The workflow had one job (`verify`) running every step serially on `ubuntu-26.04`.

| Bucket  | p50    | p95    |
| ------- | ------ | ------ |
| waiting | 2.0s   | 2.0s   |
| setup   | 49.0s  | 66.0s  |
| running | 88.0s  | 127.2s |
| total   | 144.5s | 181.1s |

61 runs exist in total (34 PR, 27 push); 4 failures. Nothing was retried.

Largest steps, p50 / p95:

| Step                               | p50   | p95   | Bucket  |
| ---------------------------------- | ----- | ----- | ------- |
| `bun run lint` (Prettier + ESLint) | 42.0s | 61.1s | running |
| Initialize containers              | 22.0s | 26.0s | setup   |
| Docker image build                 | 21.0s | 25.0s | running |
| Playwright browser install         | 19.0s | 32.0s | setup   |
| `bun run test:e2e`                 | 11.0s | 15.4s | running |
| `bun run check`                    | 9.0s  | 12.0s | running |
| `bun run --bun build`              | 8.0s  | 25.2s | running |
| `bun run test`                     | 7.5s  | 19.1s | running |
| `bun install`                      | 2.0s  | 3.0s  | setup   |

Failure evidence from those runs (all were real bugs, not flakes):

- `auth.integration.spec.ts` failed twice while the login-after-verification path was
  broken. Fixed in code, not retried.
- E2E failed once because the browser binary did not match the installed Playwright
  version. Fixed by caching the browser keyed on `bun.lock`.
- One job died in `Initialize containers` because `pg_isready` checked a database named
  `root` that does not exist. The health check now names `local`.

## Tool round-trip (old vs new, local, same machine)

| Check     | Old                            | New                                | Misses                                                                                                                                       |
| --------- | ------------------------------ | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| lint      | ESLint + Prettier 45.9s        | oxlint 0.26s + Svelte ESLint 1.75s | oxlint has no Svelte rules; ESLint is kept for `*.svelte`                                                                                    |
| format    | Prettier check (part of 45.9s) | `bun fmt --check` 0.15s            | none observed; 398 files identical                                                                                                           |
| typecheck | `svelte-check` 8.05s           | `svelte-check --tsgo` 2.8-3.3s     | `bun check --no-script` alone reports 10 false errors on `.svelte` exports, so it is not used                                                |
| tests     | Vitest 10.4s                   | Bun test 8.2s (incomplete)         | Bun test fails on Svelte runes (`$state is not defined`) and Drizzle thenable `.rejects`; needs 33 icon mocks and `vi.stubEnv`. Vitest kept. |

TypeScript 7 is pinned exactly (`7.0.0-dev.20260707.2`, a canary). Verified with
injected errors in both `.svelte` and `.ts`: `--tsgo` reports them.

## Budget

| Item             | Budget | Measured (local)                                              | Status                                      |
| ---------------- | ------ | ------------------------------------------------------------- | ------------------------------------------- |
| waiting          | <5s    | 2.0s (queue)                                                  | met                                         |
| setup            | <15s   | ~5-8s install+cache; service init measured after first CI run | verify in CI                                |
| slowest job      | <35s   | critical path is `verify` (~25-30s estimate)                  | verify in CI                                |
| lint             | <1s    | 2.26s                                                         | miss: Svelte rules would be lost below this |
| format           | <1s    | 0.15s                                                         | met                                         |
| typecheck        | <5s    | 2.8-3.3s                                                      | met                                         |
| tests per shard  | <30s   | 8.7s (one shard)                                              | met                                         |
| local pre-commit | <9s    | ~2s staged                                                    | met                                         |

Sharding is not used yet: the slowest file is 6.7s and the suite is 8.7s, so one shard
is correct. `scripts/ci/test-plan.ts` records per-file times on main and can split N ways
by longest processing time when a shard approaches 30s.

## Not done without an account or budget

- Larger or self-hosted runners (waiting is already 2s; the win would be faster cores).
  GitHub larger runners require an organisation with billing; this repo is user-owned.
- A baked runner image with Bun, Postgres and Playwright preinstalled. Requires a
  container registry and image build pipeline.
- Merge queue ruleset changes. The workflow now accepts `merge_group`; enabling the queue
  is a repository ruleset change that must land after this workflow is on the default
  branch, otherwise the current required check (`verify`) disappears mid-flight.
