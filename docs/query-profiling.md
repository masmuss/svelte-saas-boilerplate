# Query profiling

Date: 2026-11-29

## Method

Plans were measured with `EXPLAIN (ANALYZE, BUFFERS)` on PostgreSQL 16 using a temporary database with:

- 200,000 notifications;
- 50,000 projects;
- 100,000 usage records;
- 50,000 email messages;
- 5,001 memberships.

These timings are synthetic comparisons, not production SLOs.

## Results

| Query                                  |    Before |     After |
| -------------------------------------- | --------: | --------: |
| Usage history for one organization     |  5.342 ms |  0.163 ms |
| Notification list for one user         | 31.622 ms | 12.393 ms |
| Unread notification count for one user |  7.580 ms |  1.053 ms |

The notification list previously scanned the broad `audience` index and removed 26,600 unrelated rows per worker. A partial `(user_id, created_at DESC)` index for user notifications reduced the candidate set to 200 rows.

## Added indexes

- `notification_user_created_idx`: partial index for direct user notices.
- `notification_platform_created_idx`: partial index for platform notices.
- `usage_record_org_period_idx`: organization and period ordering for usage history.
- `member_user_org_idx`: membership lookup by user and organization.
- `organizationRole_org_role_idx`: tenant role override lookup.
- `account_provider_account_idx`: provider account lookup.

## Not added

A composite project index did not produce a consistent improvement because `listProjects()` returns every project for an organization. Revisit indexing when project lists gain bounded keyset pagination.
