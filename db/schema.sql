-- Spotify recs schema.
-- Run in Supabase SQL editor once your project is created.

create table if not exists users (
  spotify_user_id text primary key,
  display_name text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists listening_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references users(spotify_user_id) on delete cascade,
  captured_at timestamptz not null default now(),
  top_tracks jsonb not null,
  top_artists jsonb not null,
  recent jsonb not null
);

create index if not exists listening_snapshots_user_captured_idx
  on listening_snapshots (user_id, captured_at desc);

create table if not exists recommendation_sets (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references users(spotify_user_id) on delete cascade,
  snapshot_id uuid references listening_snapshots(id) on delete set null,
  model text not null,
  taste_summary text not null,
  recommendations jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists recommendation_sets_user_created_idx
  on recommendation_sets (user_id, created_at desc);

-- RLS: enable but leave without policies. All access is service-role from
-- server-side code; anon key is never used for these tables.
alter table users enable row level security;
alter table listening_snapshots enable row level security;
alter table recommendation_sets enable row level security;
