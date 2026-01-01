# Deployment Guide

## Prerequisites

1. Vercel account (for hosting)
2. Supabase account (for database)
3. Bright Data account with API access

## Step 1: Set Up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)

2. Run the database migration:
   - Go to SQL Editor in your Supabase dashboard
   - Copy and run the contents of `supabase/migrations/20250101000000_initial_schema.sql`

3. (Optional) Seed the database:
   - Run the contents of `supabase/seed.sql` in the SQL Editor

4. Get your Supabase credentials:
   - Project URL: Settings → API → Project URL
   - Anon Key: Settings → API → Project API keys → anon public
   - Service Role Key: Settings → API → Project API keys → service_role (keep this secret!)

## Step 2: Configure Bright Data

1. Log in to your Bright Data account

2. Set up LinkedIn scrapers:
   - Create a Profile Scraper for fetching influencer posts
   - Create a Search Scraper for keyword-based posts

3. Get your API endpoints and key:
   - API Key from your Bright Data dashboard
   - Profile Scraper URL
   - Search Scraper URL

## Step 3: Deploy to Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy the project:
```bash
vercel deploy
```

4. Configure environment variables in Vercel dashboard:
   - Go to your project settings
   - Navigate to Environment Variables
   - Add all variables from `.env.example`:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
BRIGHT_DATA_API_KEY=your_bright_data_key
BRIGHT_DATA_PROFILE_SCRAPER_URL=your_profile_scraper_url
BRIGHT_DATA_SEARCH_SCRAPER_URL=your_search_scraper_url
CRON_SECRET=generate_a_random_secret_here
```

5. Deploy to production:
```bash
vercel --prod
```

## Step 4: Configure Cron Jobs

The cron job is automatically configured via `vercel.json` and will run:
- **9:00 AM UTC** (4:00 AM EST / 1:00 AM PST)
- **5:00 PM UTC** (12:00 PM EST / 9:00 AM PST)

To verify the cron is working:
1. Go to your Vercel dashboard
2. Navigate to your project → Deployments → [your deployment] → Functions
3. Check the cron execution logs

## Step 5: Create Your First Admin User

1. Sign up through your deployed app at `your-app.vercel.app`

2. In Supabase SQL Editor, promote yourself to admin:
```sql
UPDATE profiles
SET role = 'admin'
WHERE user_id = 'your-user-id';
```

3. You can find your user_id in the Supabase Authentication dashboard

## Step 6: Add Influencers and Keywords

1. Log in to your app as an admin
2. Navigate to `/admin/influencers` to add LinkedIn profiles
3. Navigate to `/admin/keywords` to add trending topics

## Testing the Ingestion

You can manually trigger ingestion:

```bash
curl -X POST https://your-app.vercel.app/api/ingest \
  -H "Authorization: Bearer your-cron-secret"
```

Or test a single influencer/keyword from the admin panel.

## Monitoring

### Check Fetch Logs

View ingestion logs in the admin panel at `/admin/logs` to monitor:
- Success/failure rates
- Number of posts fetched
- Execution duration
- Error messages

### Vercel Logs

Check function execution logs in Vercel dashboard:
- Navigate to your project
- Go to Deployments → [deployment] → Functions
- Click on `/api/ingest` to see execution logs

## Troubleshooting

### Cron Not Running

1. Verify `vercel.json` is deployed
2. Check that your Vercel plan supports cron (Hobby plan or higher)
3. Verify environment variables are set correctly

### Authentication Issues

1. Ensure Supabase URL and keys are correct
2. Check RLS policies are enabled
3. Verify user has correct role in `profiles` table

### Bright Data Errors

1. Check API key is valid
2. Verify scraper endpoints are correct
3. Check rate limits aren't exceeded
4. Review error messages in fetch_logs table

## Scaling Considerations

### Rate Limiting

Bright Data has rate limits. Consider:
- Reducing fetch frequency
- Limiting max posts per fetch
- Implementing exponential backoff

### Database Performance

As data grows:
- Monitor query performance
- Consider archiving old posts
- Add indexes for common queries

### Cost Optimization

- Monitor Vercel function execution time
- Optimize Bright Data requests (fewer calls, smarter caching)
- Use Supabase free tier wisely (check usage limits)
