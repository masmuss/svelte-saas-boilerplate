# UI/UX Audit — Svelte SaaS Boilerplate

Date: 2026-11-22

## Scope

Audited the public auth flow and the authenticated dashboard routes using the in-app browser, Lighthouse, DOM measurements at desktop and 390×844 mobile, and the `ui-ux-pro-max` UX guideline database.

Routes measured: `/`, `/auth/login`, `/dashboard`, `/dashboard/projects`, `/dashboard/members`, `/dashboard/billing`, `/dashboard/notifications`, `/dashboard/organization`.

## Lighthouse results

| Route                      | Before (A11y / BP / SEO) | After (A11y / BP / SEO) |
| -------------------------- | ------------------------ | ----------------------- |
| `/`                        | 1.00 / 1.00 / 1.00       | 1.00 / 1.00 / 1.00      |
| `/auth/login`              | 0.98 / 1.00 / 1.00       | 1.00 / 1.00 / 1.00      |
| `/dashboard`               | 0.99 / 1.00 / 1.00       | 1.00 / 1.00 / 1.00      |
| `/dashboard/projects`      | 0.99 / 1.00 / 1.00       | 1.00 / 1.00 / 1.00      |
| `/dashboard/members`       | 0.94 / 1.00 / 1.00       | 1.00 / 1.00 / 1.00      |
| `/dashboard/billing`       | 0.99 / 1.00 / 1.00       | 1.00 / 1.00 / 1.00      |
| `/dashboard/notifications` | 0.99 / 1.00 / 1.00       | 1.00 / 1.00 / 1.00      |
| `/dashboard/organization`  | 0.99 / 1.00 / 1.00       | 1.00 / 1.00 / 1.00      |

Best Practices and SEO stayed at 1.00 throughout. Scores were taken against the dev server; production scores should be rechecked after deployment.

## Findings fixed

1. **No main landmark on auth pages** — `AuthShell` now renders `<main id="main-content">`.
2. **Decorative SVG icons exposed to screen readers** — phosphor icons rendered `role="img"` with no text alternative. All icon usages now set `aria-hidden`, including dynamic navigation and organization logo components.
3. **Unnamed role combobox on Members** — invite form `Select.Trigger` now has `aria-label="Role"`.
4. **No skip link** — root layout now has a visible-on-focus "Skip to content" link, and each main region has `id="main-content"`.
5. **Mobile touch targets** — sidebar menu buttons use 44px height on mobile and keep the dense 32px height from `md` upward. Sidebar trigger uses 44px on mobile.

## Benchmark comparison

| Area                     | Reference pattern                                                                               | Current state                                                                  | Gap                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Sidebar IA               | Vercel dashboard separates Projects, Team, Billing and Settings under a clear account switcher. | Single sidebar with active org switcher and role-gated sections.               | Close. Could group sections under headings when nav grows.      |
| Density and keyboard use | Linear uses dense lists, active state and visible shortcuts.                                    | Active state exists; sidebar shortcut `Cmd/Ctrl+B` exists but is undocumented. | Add shortcut hints and a `?` help panel.                        |
| Billing                  | Stripe presents plan, usage meters and invoice history in tables.                               | Plan, seats, features and limits summary.                                      | No invoices/usage history yet.                                  |
| Auth and IAM             | Clerk gives polished recovery, invitation and member management flows.                          | Signup, verification, password reset, invite acceptance, member roles.         | No invite resend/cancel UI yet.                                 |
| Component consistency    | shadcn-svelte docs use semantic tokens and consistent field/form composition.                   | Semantic tokens, Field/Form wrappers, phosphor subpath icons.                  | Strong. Keep token-only styling.                                |
| Destructive actions      | Most admin systems confirm delete/remove actions.                                               | Project delete and member remove act immediately.                              | Add confirmation dialogs.                                       |
| Feedback                 | Vercel/Stripe use toasts for async action results.                                              | Inline form messages only.                                                     | Add toast feedback for create/delete/role/notification actions. |

References used as pattern benchmarks: [shadcn-svelte sidebar](https://shadcn-svelte.com/docs/components/sidebar), [Vercel dashboard](https://vercel.com/dashboard), [Linear](https://linear.app), [Stripe dashboard](https://dashboard.stripe.com), [Clerk](https://clerk.com).

## Remaining backlog

Implemented after the audit:

- Confirmation dialogs for project delete and member remove.
- Toast feedback for create, invite, role, delete and notification mutations.
- Navigation skeletons on Projects, Members, Notifications and Billing.
- Billing usage history from `usage_record`.
- Keyboard shortcut help and a richer Projects empty state.
- Invitation decline confirmation plus resend/cancel actions.

Priority order for what remains:

1. **P2** — Invoice history once a billing provider is integrated.
2. **P3** — Full mobile device matrix for dark mode and popover/dialog behavior.
3. **P3** — Additional empty states across settings and notifications.

## 2026-11-29 UI/UX polish

Audited again in the in-app browser and Playwright after the Bun and query-index work. The pass covered the public home/auth flow, all dashboard routes, light and dark themes, keyboard interaction, and viewport widths 320, 390, 768, 1024 and 1440.

### Fixed

- Authentication failures now populate the superforms message and are announced by the form. Rate-limit failures keep the form payload.
- Added email/password autocomplete hints, shared submit spinners, and consistent success/error feedback.
- Added shadcn-svelte `Empty` and `Spinner`. Projects, members, notifications and billing now use purposeful empty states.
- Increased mobile Button, Input and Select targets to 44px. Verified no horizontal overflow at 320px and 390px.
- Fixed Lighthouse contrast failures for avatar initials and destructive buttons.
- Replaced the placeholder dashboard blocks with the active workspace and permission-aware quick links.
- A user with exactly one organization now gets it activated automatically. Deep links preserve their return destination through login.
- Mobile sidebar now has a visible 44px close control, a named navigation landmark, and closes after navigation or successful organization selection.
- Removed dead user-menu items and unimplemented organization shortcut hints. Added target-specific accessible names to repeated row actions.
- Fixed long-content clipping in project, member, invitation and notification cards.
- Billing now states that checkout is not connected and formats plan, feature and metric keys for display.
- Added reduced-motion handling for spinners and skeletons, loading-region status semantics, and a single main landmark.

### Browser evidence

- Invalid login shows `Invalid email or password` in an alert.
- Single-organization login opens the dashboard with the full navigation already available.
- Mobile Projects navigation closes the sidebar and leaves no sub-44px controls at 390px.
- Delete confirmation opens with an accessible title, closes with Escape, and returns focus to its trigger.
- A long project name reflows inside its mobile card without page overflow.
- Lighthouse accessibility, best practices and SEO scored 1.00 on Projects after the contrast fixes.

Screenshots:

- [Home, light](ui-ux-audit-2026-11-29/home-light.png)
- [Dashboard, light](ui-ux-audit-2026-11-29/dashboard-light.png)
- [Dashboard, dark](ui-ux-audit-2026-11-29/dashboard-dark.png)
- [Dashboard, mobile](ui-ux-audit-2026-11-29/dashboard-mobile-light.png)
- [Projects, mobile](ui-ux-audit-2026-11-29/projects-mobile-light.png)
- [Login, mobile](ui-ux-audit-2026-11-29/login-mobile-light.png)

## Studio Admin reference adaptation

Reviewed `next-shadcn-admin-dashboard` and the live Studio Admin demo on 2026-11-29. The default neutral shadcn theme is close to this project, so the useful part is the information architecture rather than a full visual clone.

Adopted patterns:

- Members uses a searchable, filterable table with role/status badges, row actions, tabs and pagination.
- Invitations use a dedicated table instead of nested cards.
- Organization uses an entity header, compact tabs, a detail grid, workspace status and a roles/permissions table.
- Notifications use a grouped inbox list with unread state, search, filters and a desktop detail pane. Mobile opens the same detail in a Sheet.
- Added shadcn-svelte Table, Tabs, InputGroup, Pagination, Item and ScrollArea primitives.

Deliberately not adopted:

- React/Next.js code, TanStack Table, Lucide icons or the reference colocation architecture.
- Fictional metrics, charts, customer records and invoice flows.
- The reference's 28px mobile controls. This project keeps 44px touch targets.
- Font changes. Geist and Space Grotesk remain unchanged.

Screenshots:

- [Members, desktop](ui-ux-audit-2026-11-29/studio-members-desktop.png)
- [Organization, desktop](ui-ux-audit-2026-11-29/studio-organization-desktop.png)
- [Notifications, desktop](ui-ux-audit-2026-11-29/studio-notifications-desktop.png)
- [Notifications, mobile](ui-ux-audit-2026-11-29/studio-notifications-mobile.png)

## Atomic component cleanup

Follow-up refactor after implementation:

- Notifications split into toolbar, group, item, detail, empty state, and inbox components. Date, audience, href, filter, and grouping logic moved to a pure `notification-format.ts` module.
- Members split into toolbar, table, empty state, pagination, row actions, and invite sheet components. Search, role filtering, and initials moved to pure helpers.
- Organization page split into header, overview, details, members, billing, roles table, and create card components. Initials, permission labels, and access level moved to a pure formatter.
- Shared pure helpers for short dates and pagination live in `src/lib/format.ts` and `src/lib/pagination.ts`.
- Added unit tests for the pure helpers. No page behavior or visual layout changed.

## Verification

```bash
bun run check
bun run lint
bun run test
bun run test:e2e
bun run --bun build
```

All passed after the fixes. Lighthouse was re-run on every audited route with the results above.
