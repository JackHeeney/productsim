# Database Design

## Early MVP

No DB required: `localStorage` key `productsim.save.v1`.

## When accounts land (Supabase)

| Table             | Purpose                                      |
| ----------------- | -------------------------------------------- |
| `profiles`        | user id, display                             |
| `runs`            | save blob jsonb, content_version, updated_at |
| `analytics_alias` | optional link                                |

RLS: users read/write own runs only. No free-text secrets in telemetry tables.
