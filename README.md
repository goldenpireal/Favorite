# Favorite

> Send a note to a stranger. The void decides who reads it.

**Me & DeepSeek** — an anonymous message drop where bonds form, decay, and (rarely) open into conversation.

## How it works

- Write up to 250 characters. It drifts to one random eligible stranger.
- If they favorite it, a bond forms. Both sides privately name each other.
- Bonds grow (+20/favorite) and decay (−10 if a favorite arrives after 24h).
- Tiers: single / double / triple bond, resonance, bond breaking.
- Let the score drop below 0 and everything is wiped — you become strangers again.
- Blocks are permanent and symmetric. Reports are reviewed manually.

## Stack

- **Frontend:** React + Vite (deployed on Vercel)
- **Backend:** Supabase (Postgres, Auth, RLS, pg_cron)

## Local setup

1. `npm install`
2. Copy `.env.example` → `.env`, fill in Supabase URL + anon key.
3. `npm run dev`

## Database

Migrations live in `supabase/migrations/`. Apply in order:
`0001_schema.sql` → `0002_rls.sql` → `0003_functions.sql` → `0004_cron.sql`.

## Content policy

18+. Anonymous does not mean consequence-free. Reports are reviewed, severe violations result in permanent bans.

## License

MIT