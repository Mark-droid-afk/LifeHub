# LifeHub
1. Create a Supabase project and run `supabase.sql` in the SQL Editor (use a new project, or drop the stage 1 tables first).
2. Copy `.env.example` to `.env`; add the Project URL and anon (publishable) key. Never the service role key.
3. `npm install`, then `npm run dev`. To deploy: Vercel or Netlify, build `npm run build`, folder `dist`, same variables.
4. In Supabase, Authentication > URL Configuration, set Site URL to your deployed address.

Not included yet: push notifications, offline maps, social sign-in, CSV and GPX import, photos.
The PIN hides screens; it is not encryption. Diary, meals, sleep, water and exercise are encrypted before sync.

## Extra setup
- Push: `npx web-push generate-vapid-keys`; put the public key in `.env`. Run `supabase functions deploy reminders --no-verify-jwt`, set secrets CRON_SECRET, VAPID_SUBJECT (mailto:you@example.com), VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, then schedule a daily POST with header x-cron-secret (Supabase Cron).
- Social sign-in: enable Google, Apple and Facebook under Authentication > Providers.
- Offline maps: load a .pmtiles extract of your area (see protomaps.com) in Wellness.

## Checks and security
- `npm test` checks the validation rules.
- Passkeys: enable them in Supabase Authentication settings and set your site's domain.
- Security headers are in `vercel.json` (Vercel) and `public/_headers` (Netlify). If you host elsewhere, copy them.
