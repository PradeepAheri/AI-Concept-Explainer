# AI Concept Explainer

A React and TypeScript learning app that uses Gemini for explanations and Supabase for saved concepts.

## Environment variables

Copy `.env.example` to `.env.local` and set:

```text
GEMINI_API_KEY=your_gemini_api_key
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

For Vercel, set `GEMINI_API_KEY` as a server-side environment variable and set both `VITE_SUPABASE_*` variables for the web build.
Keep the Gemini key server-side; do not rename it to a `VITE_` variable. This project’s Gemini API requires an authorization key bound to a service account with Gemini API access. A standard API key can return `403 PERMISSION_DENIED`.

Local Vite development serves the `/api/explain` and `/api/followup` routes using the same server-side Gemini integration as Vercel.

## Supabase setup

Run [supabase/schema.sql](supabase/schema.sql) in the Supabase SQL editor. Enable Anonymous Sign-In in Supabase Authentication settings if you want saved concepts before email/password login.

The app falls back to browser local storage when Supabase is not configured.

## Local development

```powershell
npm install
npm run dev
```

## Production build

```powershell
npm run build
npm run lint
```
