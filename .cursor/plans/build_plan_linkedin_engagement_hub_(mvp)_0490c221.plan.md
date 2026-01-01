---
name: "Build Plan: LinkedIn Engagement Hub (MVP)"
overview: ""
todos:
  - id: setup-stack
    content: Bootstrap Next.js+Tailwind+Supabase env config
    status: pending
  - id: design-schema
    content: Define tables, indexes, RLS for posts/claims
    status: pending
  - id: ingest-service
    content: Implement Bright Data fetcher, normalize, dedupe, upsert
    status: pending
    dependencies:
      - design-schema
  - id: schedule-jobs
    content: Wire cron (Vercel/pg_cron) to run ingestion
    status: pending
    dependencies:
      - ingest-service
  - id: feed-ui
    content: Build feed pages, filters, claim UX
    status: pending
    dependencies:
      - setup-stack
      - design-schema
  - id: admin-panel
    content: Admin screens for influencers/keywords/logs
    status: pending
    dependencies:
      - setup-stack
      - design-schema
  - id: harden-ops
    content: Add rate limits, validation, tests for pipeline/API
    status: pending
    dependencies:
      - ingest-service
      - feed-ui
---

# Build Plan: LinkedIn Engagement Hub (MVP)

## Stack Vetting

- Keep proposed stack: Next.js (App Router) + React + Tailwind on Vercel for fast SPA + API routes; Supabase for Auth, Postgres, Row Level Security, storage, and scheduled jobs (pg_cron or Edge Functions via cron trigger).
- Alternative considered: Full Supabase Edge-only backend or FastAPI service; rejected for now—Next.js API routes + Supabase handles needs and keeps deployment simple on Vercel.

## Architecture

- Frontend: Next.js App Router, server actions/API routes for secure Bright Data calls, Tailwind UI.
- Backend: Supabase Postgres with RLS; Edge Functions for ingestion hooks if needed; Vercel cron or Supabase pg_cron for scheduled fetch.
- Data fetch: Server-side job hits Bright Data Profile Scraper + Search scraper; dedupe/store posts.
- Auth: Supabase email/password or SSO; roles (admin, member) in Postgres.
- Hosting: Vercel for web/app; Supabase for DB/auth; environment secrets for Bright Data.
```mermaid
flowchart TD
  user[User]
  webapp[Next.js Web]
  api[API Routes / Edge Functions]
  bright[BrightData APIs]
  db[Supabase Postgres]
  cron[Vercel Cron / pg_cron]

  user --> webapp
  webapp --> api
  api --> db
  api --> bright
  bright --> api
  cron --> api
  webapp --> db
```




## Implementation Steps

1) Bootstrap & Env

- Init Next.js (App Router, TypeScript, Tailwind), configure Supabase client (service role server-side, anon client browser), set env vars (Supabase keys, Bright Data creds). Add protected API route for health.

2) Auth & Roles

- Supabase Auth UI or custom forms; store roles in Postgres table `profiles` (user_id, role, display_name). Add middleware to gate admin routes. Create RLS policies for posts and claims (team-wide readable, writable by team only).

3) Data Model

- Tables: `posts` (id, source, author, url, text_preview, media, likes, comments, fetched_at, published_at, hash), `keywords` (id, term, active), `influencers` (id, profile_url, display_name, active), `claims` (id, post_id, user_id, status, noted_at), `fetch_logs`.
- Indexes on `published_at`, `hash`, `source`.

4) Ingestion Pipeline

- Implement server-side fetcher (API route or Edge Function) that:
- Pulls active influencers and keywords.
- Calls Bright Data Profile Scraper and search scraper endpoints.
- Normalizes, dedupes by URL/hash, upserts into `posts`, records `fetch_logs`.
- Add cron trigger (Vercel Cron hitting a signed API route, or Supabase pg_cron) for 2x/day runs. Add backfill script for manual run.

5) Feed & UI

- Pages: `/` combined feed; tabs/filters for Influencers vs Trends; sort by recency/engagement.
- Components: PostCard (metrics, author, timestamp, CTA to open LinkedIn), Filters (sort, source, keyword), Pagination/Infinite scroll.
- Claiming: button to claim/mark commented; show claimed-by badge per post.

6) Admin Panel

- Pages: manage influencers, keywords; view fetch logs/errors; test-run fetch for a single influencer/keyword.
- Simple role check (admin only).

7) Observability & Guardrails

- Add request quotas/timeouts for Bright Data calls; log failures to `fetch_logs`.
- Basic rate limiting on API routes; input validation with Zod.
- Add minimal metrics (posts fetched/day, success/fail) surfaced in admin.

8) Deployment & QA

- Vercel project with protected envs; Supabase migrations for schema & RLS; seed data for staging.
- Tests: unit for normalizer/dedupe; integration for API route auth; e2e smoke on feed render.

## Initial TODOs

- setup-stack: Bootstrap Next.js + Tailwind + Supabase config and env wiring.
- design-schema: Define SQL schema, indexes, RLS policies for posts/claims.
- ingest-service: Build Bright Data fetcher + dedupe/upsert + logging.