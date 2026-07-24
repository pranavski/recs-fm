# recs.fm

A Next.js web app that generates personalized music recommendations by pulling your Spotify listening data, reasoning about it with Claude Opus 4.7, and persisting the results in Supabase/Postgres. Neo-brutalist UI.

## Stack

- **Next.js 15** (App Router, Route Handlers, Server Components, `next/font`)
- **Spotify Web API** — Authorization Code flow, HttpOnly signed-cookie sessions with automatic token refresh
- **Anthropic Claude** — `claude-opus-4-7` with adaptive thinking and structured JSON output via `output_config.format` (Zod-validated); prompt caching on the stable system prompt
- **Supabase / Postgres** — users, listening snapshots, recommendation sets
- **Tailwind v4** — CSS-first theme with design tokens

## Getting started

### 1. Credentials

You need three things:

1. **Spotify app** — create at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard). Set the redirect URI to `http://127.0.0.1:3000/api/auth/callback` exactly (Spotify no longer accepts `localhost` — must be `127.0.0.1` or HTTPS).
2. **Anthropic API key** — from [console.anthropic.com](https://console.anthropic.com).
3. **Supabase project** — create at [supabase.com](https://supabase.com), grab the project URL, anon key, and service role key from **Settings → API**.

### 2. Install

```sh
npm install
cp .env.example .env.local
```

Fill in `.env.local`. For `SESSION_SECRET`, generate a value:

```sh
openssl rand -base64 32
```

### 3. Database

In the Supabase SQL editor, run `db/schema.sql`. This creates `users`, `listening_snapshots`, and `recommendation_sets` tables and enables Row-Level Security (with no policies — all access is server-side via the service role key).

### 4. Run

```sh
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) (not `localhost` — the Spotify redirect URI must match exactly).

## Architecture

```
app/
├── page.tsx                    landing / connect
├── recs/page.tsx               server component: reads latest set from Supabase
├── layout.tsx                  fonts (Space Grotesk + JetBrains Mono)
├── globals.css                 Tailwind v4 tokens, brutalist utilities
└── api/
    ├── auth/{login,callback,logout}/route.ts   Spotify OAuth
    └── recs/route.ts                            POST: orchestrates the pipe
lib/
├── env.ts                      Zod-validated env
├── session.ts                  HMAC-signed HttpOnly cookie sessions
├── spotify.ts                  Spotify client with auto refresh, Zod schemas
├── claude.ts                   reasoning prompt + zodOutputFormat
└── supabase.ts                 server-side client using service role
db/schema.sql                   Postgres migration
components/
├── brutalist/{Button,Card,Badge}.tsx
└── GenerateButton.tsx          client component that POSTs to /api/recs
```

## Notable design decisions

- **HttpOnly cookie sessions.** The predecessor stored the Spotify token in React state per an explicit choice, made sensible by the stateless Express server. With Next.js Route Handlers we have a real server, so tokens now live in an HttpOnly, HMAC-signed cookie: they never touch client JavaScript, survive page refresh, and eliminate the URL-hash handoff.
- **CSRF state on OAuth.** The `state` param is issued as a short-lived HttpOnly cookie and verified with a timing-safe compare in the callback.
- **No deprecated Spotify endpoints.** As of late 2024 Spotify removed `/recommendations`, `/audio-features`, `/related-artists`, and `/audio-analysis` for new apps. Since the whole point here is to *replace* Spotify's algo with a Claude reasoning layer, we only pull raw signal (top tracks / artists / recent plays) and let the model interpret it.
- **Structured outputs via `output_config.format`.** The Anthropic response is validated against a Zod schema — the endpoint can never return a malformed recommendation set.
- **Prompt caching on the system prompt.** The reasoning prompt is stable across users; only the per-user listening data varies, so we get a cache read on every subsequent call.

## Data flow

```
POST /api/recs
  ├─ 1. get session, refresh Spotify token if expired
  ├─ 2. fetch top tracks + top artists + recent plays in parallel
  ├─ 3. insert listening_snapshots row (jsonb)
  ├─ 4. call Claude with the compacted listening data + Zod-validated schema
  ├─ 5. insert recommendation_sets row (jsonb)
  └─ 6. return { id, tasteSummary, recommendations }
```
