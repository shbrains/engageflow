# EngageFlow - LinkedIn Engagement Hub 🚀

A powerful tool to discover and engage with high-value LinkedIn content from influencers and trending topics. Built as a fully functional MVP ready for deployment.

## ✨ Features

- **Smart Feed**: Browse LinkedIn posts from influencers and trending keywords
- **Team Collaboration**: Claim posts to coordinate engagement across your team
- **Admin Dashboard**: Manage influencers, keywords, and monitor fetch operations
- **Automated Ingestion**: Scheduled cron jobs fetch fresh content twice daily
- **Role-Based Access**: Secure admin and member permissions with RLS

## 🛠 Tech Stack

- **Frontend**: Next.js 15 (App Router) + React 19 + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Data Ingestion**: Bright Data API (Profile + Search Scrapers)
- **Hosting**: Vercel
- **Scheduling**: Vercel Cron
- **Validation**: Zod schemas
- **Rate Limiting**: Built-in protection

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your credentials:

```bash
cp .env.local.example .env.local
```

Required environment variables:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key
- `BRIGHT_DATA_API_KEY` - Your Bright Data API key
- `BRIGHT_DATA_PROFILE_SCRAPER_URL` - Bright Data profile scraper endpoint
- `BRIGHT_DATA_SEARCH_SCRAPER_URL` - Bright Data search scraper endpoint
- `CRON_SECRET` - Random secret for securing cron endpoints

### 3. Set Up Supabase Database

Run the migrations in the `supabase/migrations` directory to set up your database schema.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

```
engageflow/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── admin/             # Admin panel pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── lib/                   # Shared utilities
│   └── supabase/          # Supabase client configuration
├── components/            # React components
├── supabase/             # Database migrations and types
└── middleware.ts          # Auth middleware

```

## Features

- **Feed Management**: View posts from influencers and trending keywords
- **Claim System**: Team members can claim posts to comment on
- **Admin Panel**: Manage influencers, keywords, and view fetch logs
- **Automated Ingestion**: Scheduled jobs fetch new content from LinkedIn
- **Role-Based Access**: Admin and member roles with RLS policies

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Deployment

Deploy to Vercel:

```bash
vercel deploy
```

Make sure to configure all environment variables in your Vercel project settings.
