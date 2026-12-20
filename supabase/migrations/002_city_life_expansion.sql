-- Phase 5: City Life Expansion (Optional Quests, FPT Skills, Crafted Pottery/Gallery Items)
-- Every table enforces Row Level Security (RLS) per Harness Engineering rules.

create table if not exists public.player_quests (
  player_id uuid not null references public.players(id) on delete cascade,
  quest_id text not null,
  progress integer not null default 0,
  claimed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (player_id, quest_id)
);

alter table public.player_quests enable row level security;

create policy "player_quests_select_own"
  on public.player_quests for select
  using (auth.uid() = player_id);

create policy "player_quests_upsert_own"
  on public.player_quests for insert
  with check (auth.uid() = player_id);

create policy "player_quests_update_own"
  on public.player_quests for update
  using (auth.uid() = player_id);

create table if not exists public.player_skills (
  player_id uuid not null references public.players(id) on delete cascade,
  skill_level integer not null default 0,
  classes_completed integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (player_id)
);

alter table public.player_skills enable row level security;

create policy "player_skills_select_own"
  on public.player_skills for select
  using (auth.uid() = player_id);

create policy "player_skills_upsert_own"
  on public.player_skills for insert
  with check (auth.uid() = player_id);

create policy "player_skills_update_own"
  on public.player_skills for update
  using (auth.uid() = player_id);

create table if not exists public.player_crafts (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  craft_kind text not null,
  title text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.player_crafts enable row level security;

create policy "player_crafts_select_own"
  on public.player_crafts for select
  using (auth.uid() = player_id);

create policy "player_crafts_insert_own"
  on public.player_crafts for insert
  with check (auth.uid() = player_id);
