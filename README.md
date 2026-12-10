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

Run [supabase/schema.sql](supabase/schema.sql) in the Supabase SQL editor. The schema enables user-scoped RLS for saved concepts and search history. Users can continue without OTP through an anonymous Supabase guest session; the entered email or phone is not verified, linked, or stored. Guest history cannot be recovered after signing out or clearing browser data. Verified email/phone sign-in remains available when providers are configured.

Email sign-in uses Supabase Auth. The app accepts an email OTP; if the project's email template sends a magic link instead, following that one-time link also signs the user in. To send a numeric email OTP, configure custom SMTP and update the Magic Link or OTP email template to include `{{ .Token }}`. Add the production URL and local development URL to Supabase Auth's allowed redirect URLs.

Phone OTP is supported for Indian mobile numbers: enter the 10-digit number and the app adds `+91`. Supabase Phone sign-in and an SMS provider must be enabled and configured; this project currently has Phone sign-in disabled.

The project's built-in email sender is currently limited to 2 emails per hour. Custom SMTP is required to raise that limit, and the sender's own quota still applies. Respect Supabase and SMS-provider rate limits; do not bypass them.

Anonymous guest sessions are still subject to Supabase's rate limits. Enable CAPTCHA in Supabase Auth if needed to protect public guest sign-in from abuse.

Searches are stored with the signed-in user's ID, query, learning level, and timestamp. Row Level Security restricts each account to its own history. Users can review or clear their history in the app.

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
