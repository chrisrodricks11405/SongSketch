# SongSketch cloud setup

The cloud foundation is committed on `feature/cloud-auth-storage`. Local JSON import/export and the existing Studio remain in place.

## Supabase project
1. Create a project at https://supabase.com/dashboard.
2. Open Project Settings → API and copy the Project URL and publishable/anon key.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Never use a service-role key or database password in browser code or a VITE-prefixed variable.

## Database migration
Apply `supabase/migrations/202612230001_initial_cloud_projects.sql` using Supabase CLI or the SQL Editor. It creates profiles/projects tables, enables RLS, and limits project reads/writes to the authenticated owner.

## Authentication
In Supabase → Authentication → URL Configuration, set the deployed site origin and add the local origin `http://localhost:5173` to Redirect URLs. Enable email/password and configure production email delivery.

For Google: enable the Google provider in Supabase; create an OAuth client in Google Cloud; add the callback URL displayed by Supabase to Google authorized redirect URIs; then enter the client ID/secret in Supabase provider settings. Keep provider secrets out of this repository.

## Local run
```bash
npm install
npm run dev
npm test
npm run build
```

## Vercel
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel project environment variables for Preview and Production, then redeploy. Vite is configured to build the existing static application.

## Current scope and production checklist
- Email/password sign-up, sign-in, reset request, Google OAuth initiation, project create/list/load/delete.
- Existing local JSON import/export remains available.
- Cloud autosave is not enabled by default; explicit cloud save is available. Version history, share permissions, and offline conflict resolution are future milestones.
- Test RLS with two separate accounts before launch. Verify that one account cannot read, update, or delete another account's project.
- Configure backups, email delivery, OAuth consent, monitoring, rate limits, and a privacy policy before public registration.
- This foundation has not been penetration-tested or production-certified.
