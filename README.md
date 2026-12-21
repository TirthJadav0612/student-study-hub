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
