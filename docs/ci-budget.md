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
  version. The job now uses the runner's system Chrome, so that class of failure is gone.
- One job died in `Initialize containers` because `pg_isready` checked a database named
  `root` that does not exist. PostgreSQL now starts natively and the check names `local`.

## After (real runs of the new workflow)

Same repository, same runner label (`ubuntu-26.04`), no retries.

| Run                         | Wall  | Note                                |
| --------------------------- | ----- | ----------------------------------- |
| first parallel architecture | 49.0s | service containers still in use     |
| native PostgreSQL           | 52.0s | `apt-get install redis` on the path |
| system Chrome               | 43.0s | browser download removed            |
| PostgreSQL only in e2e      | 35.0s | e2e stopped paying for Redis        |
| Sonar fixes                 | 67.0s | one 32s `apt-get install` outlier   |
| Redis from downloaded debs  | 39.0s | outlier path removed                |
| four e2e workers            | 40.0s | local e2e 13.1s -> 9.0s             |
| full suite on `main` (push) | 32.0s | 22/22 test files, timings verified  |

Post-fix median total wall on PRs: **39.5s**, range 35-40s. That is a **73% cut** from the
144.5s median. The full-suite push to `main` ran in 32s.

Per-job wall time on those runs:

| Job       | Wall p50 (range) | Step that dominates                         |
| --------- | ---------------- | ------------------------------------------- |
| lint      | 14s (10-17s)     | oxlint + Svelte ESLint ≈ 2-6s               |
| typecheck | 19s (17-20s)     | `svelte-check --tsgo` ≈ 8s cold             |
| verify    | 27s (25-29s)     | PostgreSQL + Redis start ≈ 7s; tests ≈ 5-6s |
| e2e       | 37s (33-38s)     | 6 specs on a dev server ≈ 22s               |
| build     | 17s (16-19s)     | `vite build` ≈ 10s                          |
| docker    | 31s (28-32s)     | `docker build` ≈ 18-21s                     |
| waiting   | 1-3s             | queue                                       |

Setup per job is checkout 1-5s + setup-bun 1-3s + bun cache 2-6s + install 0-1s. The
database bootstrap is a separate 4-10s step in the two jobs that need it.

## Tool round-trip (old vs new, local, same machine)

| Check     | Old                            | New                                | Misses                                                                                                                                       |
| --------- | ------------------------------ | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| lint      | ESLint + Prettier 45.9s        | oxlint 0.26s + Svelte ESLint 1.75s | oxlint has no Svelte rules; ESLint is kept for `*.svelte`                                                                                    |
| format    | Prettier check (part of 45.9s) | `bun fmt --check` 0.15s            | none observed; 402 files identical                                                                                                           |
| typecheck | `svelte-check` 8.05s           | `svelte-check --tsgo` 2.8-3.3s     | `bun check --no-script` alone reports 10 false errors on `.svelte` exports, so it is not used                                                |
| tests     | Vitest 10.4s                   | Bun test 8.2s (incomplete)         | Bun test fails on Svelte runes (`$state is not defined`) and Drizzle thenable `.rejects`; needs 33 icon mocks and `vi.stubEnv`. Vitest kept. |

TypeScript 7 is pinned exactly (`7.0.0-dev.20260707.2`, a canary). Verified with
injected errors in both `.svelte` and `.ts`: `--tsgo` reports them.

## Selection is not hiding failures

`scripts/ci/select-tests.ts` narrows PR unit tests to files that can reach the diff and
prints the inputs that force a full run. Two proofs:

- A real change to `src/lib/permissions.ts` selected only `src/lib/permissions.spec.ts`
  (1/22 files) and the selected run went red. Reverted immediately.
- A deliberate permissions bug was pushed as a draft PR. CI ran and `verify` failed; the
  other five jobs stayed green. The PR was closed and the branch deleted.

Merge queue and push-to-main always run the full suite (`--all`). The merge queue would
otherwise be the place where a narrowed run could land.

## Budget

| Item             | Budget | Measured (CI)                            | Status                                           |
| ---------------- | ------ | ---------------------------------------- | ------------------------------------------------ |
| waiting          | <5s    | 1-3s                                     | met                                              |
| setup            | <15s   | 8-14s per job                            | met                                              |
| slowest job      | <35s   | e2e 33-38s, docker 28-32s, verify 25-29s | miss on e2e only                                 |
| lint             | <1s    | 2.0-2.6s local                           | miss: Svelte rules would be lost below this      |
| format           | <1s    | 0.15s                                    | met                                              |
| typecheck        | <5s    | 3.3s local, 8s CI step                   | met locally; CI pays SvelteKit sync + cold start |
| tests per shard  | <30s   | 8.7s full suite, 5-6s selected in CI     | met                                              |
| local pre-commit | <9s    | ~1s staged (lefthook)                    | met                                              |

e2e is the only miss. Its 22s test step is six independent specs against a real dev
server; the remaining wall is server boot. Cutting it further means serving a build
artifact produced by another job, which couples jobs and hides build/e2e independence for
a few seconds. The suite and its assertions are unchanged.

Sharding is not used: the slowest file is 6.7s and the suite is 8.7s. `scripts/ci/test-plan.ts`
records per-file times from the full run on main (uploaded as the `test-times` artifact;
commit the refreshed file when it drifts) and splits N ways by longest processing time once
a shard approaches 30s.

`hk` was considered for local hooks and not adopted: lefthook is already installed,
runs the staged format + oxlint + Svelte ESLint checks in ~1s, and `hk` would need a
separate tool install plus a config rewrite with no measured CI gain. The hook command
set is the same one CI runs.

## Cost

This repository is public, so GitHub-hosted standard runners are **free** and the dollar
cost is **$0/month** before and after.

Runner time is unchanged: one 143s job and six parallel jobs summing to ~145s are the
same compute. What changed is wall clock, from 144.5s to ~40s. If this repository were
private, at the list price for a 4-vCPU Linux runner ($0.016/min) the work would cost
about $0.039 per run — roughly $3.90/month for 100 runs — identical before and after.

## Repository settings

The required checks on `main` now include every new job. Verified through the API:

```
verify, lint, typecheck, e2e, build, docker, SonarCloud Code Analysis (strict)
```

The merge queue is the one remaining setting, and it is blocked by repository ownership,
not by configuration. GitHub only offers merge queues in **organization-owned** public
repositories; this repository is owned by a personal account. The ruleset is prepared and
reviewable at `.github/rulesets/main-merge-queue.json`; after transferring the repository
to an organization it is one call:

```sh
gh api -X POST repos/<org>/svelte-saas-boilerplate/rulesets \
  --input .github/rulesets/main-merge-queue.json
```

Until then, `main` still runs the full suite on every push (verified: 32s, 22/22 test files,
timings checked) and PRs run the narrowed set plus all six jobs. The workflow already
accepts `merge_group`, so enabling the queue later needs no workflow change.

## Not done without an account, ownership or budget

- Merge queue. Requires the repository to be owned by an organization; creating a free
  organisation and transferring the repository is an account-level decision, not a code
  change. Everything else is prepared.
- Larger or self-hosted runners (waiting is already 1-3s; the win would be faster cores).
  GitHub larger runners require an organisation with billing.
- A baked runner image with Bun, PostgreSQL, Redis and Chrome preinstalled. Requires a
  container registry and an image build pipeline.
- Coupling e2e to a build artifact to shave the last ~10s. It trades job independence for
  seconds and is not worth it at a ~40s total.
