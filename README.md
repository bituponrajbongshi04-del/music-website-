# Independent Sound Marketplace

A fresh, mobile-first marketplace for independent producers and artists. This repository is separate from the previous Soniqra frontend.

## Stack
- React + Vite
- Supabase Auth, Postgres, Row Level Security and Storage
- GitHub Actions + GitHub Pages (no Vercel dependency)

## Included
- Email/password sign-up and sign-in
- Server-validated session restore and local stale-session cleanup
- Public marketplace feed, search and genre filters
- Audio previews, saved tracks and creator profiles
- Creator studio with private master upload, public preview/cover upload, draft listing and publish action
- Standard licence listing and pending licence request records
- Owner-scoped row-level security and storage policies

## Local development
```bash
npm install
npm run dev
npm run build
```

## Backend
The Supabase publishable key is intentionally used in the browser client; it is not a service-role secret. Database access is protected by RLS. The marketplace uses the existing `track-previews`, `track-covers` and `track-originals` storage buckets.

Before testing email signup, add `https://bituponrajbongshi04-del.github.io/music-website-/` to Supabase Authentication → URL Configuration → Redirect URLs, and set it as the Site URL. Email confirmation must be enabled/configured for the intended account flow.

## Not yet enabled
- Live payments and automatic paid-master delivery (requires a payment provider account and verified webhook)
- Automated copyright/AI screening
- Admin moderation and payout operations
- Final brand name/domain clearance
