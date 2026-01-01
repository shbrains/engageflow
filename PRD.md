### Product Requirements Document (PRD): LinkedIn Engagement Feed Tool

#### 1. Product Overview
**Product Name**: LinkedIn Engagement Hub (internal tool)  
**Goal**: Build a **pure-feed-only** internal web app that aggregates recent LinkedIn posts from a curated list of specific influencers/profiles AND top-performing posts in a defined niche (e.g., sales, SaaS founders) into a single, centralized dashboard.  
This enables a small team (5-10 members) to spend ~30 minutes/day browsing high-value posts in one pane, then manually commenting from their **individual LinkedIn profiles** (different team members comment on different posts to distribute activity naturally and boost impression share via Justin Welsh-style value-add comments).  

**Key Principle**: Fully manual commenting – no automation, pods, or auto-posting. Pure aggregation for discovery and coordination.  
**Inspiration**: Replicate the core "Engage Lists" feature of Supergrow/Taplio/Aware, but customized and self-hosted for control/privacy.

#### 2. Target Users & Use Cases
- **Users**: Founder + small team (e.g., sales/marketing members with their own LinkedIn profiles).  
- **Primary Use Case**:  
  - Admin creates/shared "Influencer Lists" (e.g., 20-50 sales influencers) and niche keywords (e.g., "sales leadership", "SaaS growth").  
  - Daily: Team logs in → Views unified feed (sorted by recency + engagement).  
  - Assign/claim posts (optional) → Different team members open post URLs in their browser → Leave thoughtful manual comments.  
- **Secondary**: Track basic metrics (e.g., posts fetched/day) to monitor strategy impact.

#### 3. Core Features (MVP Scope)
- **Custom Influencer Feeds**:
  - Admin uploads/manages list of LinkedIn profile URLs (e.g., /in/justinwelsh).
  - Daily automated fetch of recent posts (last 24-48 hours) from each profile.
  - Display: Unified chronological feed with post text preview, images, engagement metrics (likes/comments), author, timestamp, and direct link to open on LinkedIn.
- **Niche Trend Feed**:
  - Admin defines 5-10 keyword searches (e.g., "sales tips" OR "founder growth" filter:has_engagement min_replies:10).
  - Daily fetch top-performing posts matching keywords (sorted by engagement/recency).
  - Separate tab or combined feed with filters.
- **Team Coordination**:
  - User authentication (simple login, e.g., email/password or Google OAuth).
  - Per-post "Claimed by" tag (optional, to avoid duplicates – e.g., "Commented by @user").
  - Different users see the same feed but comment from their own profiles (manual open in browser).
- **Dashboard**:
  - Single-page app: Tabs for "Influencers", "Niche Trends", "All Combined".
  - Sorting: Recency (default), Engagement high-to-low.
  - Pagination/infinite scroll for 50-200 posts/day.
  - Refresh button + auto-daily update.
- **Admin Panel**:
  - Manage influencer lists and keyword searches.
  - View fetch logs/errors.

**Non-Features (Out of Scope for MVP)**:
- AI comment suggestions (add later if needed).
- Analytics (impressions/followers – track manually via LinkedIn).
- Scheduling or auto-commenting.
- Mobile app (web responsive first).

#### 4. Technical Architecture & Data Fetching
**Data Source**: Bright Data's LinkedIn Scraper APIs (leading compliant option post-2025 shutdowns; public data only, no logged-in sessions needed).

**Specific Bright Data APIs**:
- **LinkedIn Profiles Scraper API**: Input profile URL → Outputs recent posts/activity (includes post URLs, text, media, engagement).
  - Use this as primary for influencer feeds (loop over list of profile URLs daily).
- **LinkedIn Posts Scraper API**: For individual post enrichment (if needed for previews) or validating URLs.
- **General Web Scraper IDE/Custom**: Fallback for niche searches – simulate LinkedIn search URLs (e.g., https://www.linkedin.com/search/results/content/?keywords=sales%20leadership&sortBy=engagement) and parse results.
  - Note: No dedicated "Search API" for posts, so custom scraper for keyword-based top posts (sort by "Top" or recent + high engagement).

**Fetching Workflow**:
- Backend cron job (daily or every 6-12 hours):
  1. Fetch posts from each influencer profile URL via Profiles Scraper.
  2. For trends: Trigger custom search scrapers with keywords, filter/sort by engagement.
  3. Deduplicate, store in DB with metadata.
- Rate: 50 influencers → ~500-1000 posts/day feasible (monitor costs).
- Handling Changes: Posts are public; recency via timestamps.

**Tech Stack**:
- **Backend**: Python (FastAPI or Flask) + Celery/RQ for scheduled jobs.
- **Database**: PostgreSQL or SQLite (store post ID, text preview, URL, author, engagement, fetched_at).
- **Frontend**: React/Next.js or simple Streamlit/Vue for quick internal dashboard.
- **Hosting**: Vercel/Heroku/AWS for cheap scale; internal VPN if privacy-critical.
- **Auth**: NextAuth or Firebase Auth.

**Estimated Effort**: 2-4 weeks for MVP (if 1-2 developers); focus on reliable fetching first.

#### 5. Risks & Compliance
- **Legal/TOS**: Bright Data focuses on public data and has won court cases (e.g., vs. Meta); lower risk than DIY scraping. Still, LinkedIn prohibits unauthorized scraping – use for internal non-commercial engagement only.
- **Blocks/Reliability**: Bright Data handles proxies/CAPTCHAs (99.99% uptime claimed).
- **Costs**: Pay-per-record (~$0.79-1.50/1K records on higher plans); start with trial. Estimate $100-500/month for 50K records.
- **Fallback**: If issues, manual RSS/notifications or switch to alternatives (e.g., ScrapIn, Thordata, Apify LinkedIn Actors).

#### 6. Success Metrics & Roadmap
- **MVP Success**: Team uses daily for 30-min sessions; 20-50 comments/day distributed across profiles.
- **Future Enhancements**: Email/Slack daily digest of top posts; basic assignment queue; integrate optional AI drafts.

This PRD keeps it minimal and focused on your exact need: safe aggregation for manual, team-distributed commenting. Start with Bright Data trial + a simple script to validate post fetching from sample influencers. If you share sample influencer URLs or niche keywords, I can suggest exact API calls or prototype code snippets!