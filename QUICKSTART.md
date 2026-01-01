# EngageFlow - Quick Start Guide

## 🎯 What is EngageFlow?

EngageFlow is a LinkedIn engagement platform that helps teams discover and coordinate engagement with high-value content from influencers and trending topics.

## 🚀 Quick Deploy (5 minutes)

### Step 1: Clone & Install
```bash
git clone https://github.com/shbrains/engageflow.git
cd engageflow
npm install
```

### Step 2: Set Up Supabase
1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Go to SQL Editor and run: `supabase/migrations/20250101000000_initial_schema.sql`
4. (Optional) Run seed data: `supabase/seed.sql`
5. Get your credentials from Settings → API

### Step 3: Configure Environment
```bash
cp .env.local.example .env.local
# Edit .env.local with your credentials
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` - From Supabase Settings → API
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - From Supabase Settings → API
- `SUPABASE_SERVICE_ROLE_KEY` - From Supabase Settings → API (keep secret!)
- `BRIGHT_DATA_API_KEY` - From Bright Data dashboard
- `BRIGHT_DATA_PROFILE_SCRAPER_URL` - Your profile scraper endpoint
- `BRIGHT_DATA_SEARCH_SCRAPER_URL` - Your search scraper endpoint
- `CRON_SECRET` - Any random string (for securing cron endpoints)

### Step 4: Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel deploy

# Add environment variables in Vercel dashboard
# Then deploy to production
vercel --prod
```

### Step 5: Create Admin User
1. Sign up at your deployed URL
2. In Supabase SQL Editor, run:
```sql
UPDATE profiles
SET role = 'admin'
WHERE user_id = 'your-user-id';
```
(Find your user_id in Supabase → Authentication → Users)

## 🎉 You're Done!

- **Feed**: Browse posts at `/`
- **Admin**: Manage influencers/keywords at `/admin`
- **Cron**: Automatically runs at 9 AM & 5 PM UTC

## 📚 Need Help?

- Full deployment guide: [DEPLOYMENT.md](./DEPLOYMENT.md)
- Database setup: [supabase/README.md](./supabase/README.md)
- Project structure: [README.md](./README.md)

## 🔧 Development

```bash
# Run locally
npm run dev

# Build
npm run build

# Lint
npm run lint
```

Visit `http://localhost:3000`

---

Built with ❤️ using Next.js, Supabase, and Bright Data
