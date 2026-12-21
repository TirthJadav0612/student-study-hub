# Studyspace — Student Study Hub

A calm, aesthetic student workspace with a responsive liquid-glass interface.

## Features in this starter
- Responsive dashboard with study overview and weekly activity
- Subject list and add-subject interaction
- Study planner, revision room, question bank and analytics views
- PDF upload with in-browser text extraction and starter flashcard/viva prompts
- Dark/light theme toggle and interactive daily checklist

## Stack
React, TypeScript, Vite, Lucide icons, PDF.js and Supabase (authentication/cloud sync configuration is the next integration step).

## Run locally
```bash
npm install
npm run dev
```

## Important status
This initial UI is a prototype using sample data and browser-only state. Login, secure per-student cloud storage, live study-time tracking and AI-generated study materials are not active yet. Configure Supabase Auth, database tables and row-level security before inviting students. Never expose a Supabase service-role key in browser code.

## Deploy
Use Vercel or Cloudflare Pages. Build command: `npm run build`; output directory: `dist`.

## Authentication setup
The login/register screen is wired to Supabase Auth. Supabase client sessions use persistent browser storage and automatic token refresh, so students generally remain signed in when reopening the site until they sign out or the session is invalidated.

To enable it:
1. Create a Supabase project.
2. In the project API settings, copy the Project URL and anon/public key.
3. Add them as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your local `.env.local` and in your deployment's environment settings.
4. Enable Email auth in Supabase and configure your site's allowed redirect URLs.
5. Never put a service-role key in frontend environment variables.

Until these values are configured, the login form displays setup guidance and does not pretend to authenticate users.

## Still to build before a public launch
- Google OAuth and password-reset flow
- Per-user database schema and Row Level Security policies for subjects, study logs, revisions, attendance and uploads
- Persist dashboard interactions to Supabase (the current dashboard uses sample data and local component state)
- Real study timer, attendance calendar and editable PYQ collections
- AI-backed flashcard/viva generation (current PDF feature extracts text locally and creates simple sentence prompts)
- Production build verification and deployment
