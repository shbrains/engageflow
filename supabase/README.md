# Supabase Database Setup

This directory contains database migrations and seed data for the EngageFlow project.

## Setup Instructions

### Option 1: Using Supabase CLI (Recommended)

1. Install Supabase CLI:
```bash
npm install -g supabase
```

2. Login to Supabase:
```bash
supabase login
```

3. Link to your project:
```bash
supabase link --project-ref your-project-ref
```

4. Apply migrations:
```bash
supabase db push
```

5. (Optional) Seed the database:
```bash
supabase db reset --db-url "your-database-url"
```

### Option 2: Manual Setup via Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the migration file: `migrations/20250101000000_initial_schema.sql`
4. (Optional) Run the seed file: `seed.sql`

## Database Schema

### Tables

- **profiles**: User profiles with roles (admin, member)
- **influencers**: LinkedIn influencers to track
- **keywords**: Keywords/topics to monitor
- **posts**: Fetched LinkedIn posts
- **claims**: User claims on posts for engagement
- **fetch_logs**: Logs of data fetching operations

### Indexes

Optimized indexes on:
- `posts.published_at` - For chronological queries
- `posts.hash` - For deduplication
- `posts.source` - For filtering by source type
- `claims.post_id` and `claims.user_id` - For claim lookups
- `fetch_logs.created_at` - For log queries

### Row Level Security (RLS)

All tables have RLS enabled with policies that:
- Allow authenticated users to read most data
- Restrict write operations to admins (for influencers/keywords)
- Allow users to manage their own claims
- Use service role for ingestion operations

## Updating the Schema

To make changes:

1. Create a new migration file with timestamp:
```bash
supabase migration new your_migration_name
```

2. Write your SQL changes in the new file

3. Apply the migration:
```bash
supabase db push
```

## Generating TypeScript Types

After schema changes, regenerate types:

```bash
supabase gen types typescript --project-id your-project-ref > lib/supabase/database.types.ts
```
