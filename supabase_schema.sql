-- VOX AI Supabase Schema & Row Level Security (RLS)

create table if not exists public.recordings (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  file_name text not null,
  duration text,
  status text default 'Processed',
  transcript jsonb default '[]'::jsonb,
  summary jsonb,
  created_at timestamptz default now()
);

create table if not exists public.tasks (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  recording_id text references public.recordings(id) on delete set null,
  title text not null,
  description text default '',
  assigned_to text default 'Unassigned (TBD)',
  deadline text default 'Not specified',
  priority text default 'Medium',
  status text default 'Pending',
  created_at timestamptz default now()
);

alter table public.recordings enable row level security;
alter table public.tasks enable row level security;

drop policy if exists "Users can manage their own recordings" on public.recordings;
create policy "Users can manage their own recordings"
  on public.recordings for all to authenticate
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can manage their own tasks" on public.tasks;
create policy "Users can manage their own tasks"
  on public.tasks for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Supabase Storage RLS for bucket: vox-recordings
-- Folder structure: {user.id}/{unique-filename}
insert into storage.buckets (id, name, public)
values ('vox-recordings', 'vox-recordings', false)
on conflict (id) do nothing;

drop policy if exists "Users can upload their own audio" on storage.objects;
create policy "Users can upload their own audio"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'vox-recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can read their own audio" on storage.objects;
create policy "Users can read their own audio"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'vox-recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own audio" on storage.objects;
create policy "Users can delete their own audio"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'vox-recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Phase 2: transcripts & user_preferences tables (idempotent)
create table if not exists public.transcripts (
  id text primary key,
  recording_id text references public.recordings(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  transcript_text text not null default '',
  segments jsonb default '[]'::jsonb,
  speakers jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_transcripts_recording_id on public.transcripts(recording_id);
create index if not exists idx_transcripts_user_id on public.transcripts(user_id);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  auto_extract boolean default true,
  diarization boolean default true,
  voice_enabled boolean default true,
  language text default 'en-US',
  updated_at timestamptz default now()
);

alter table public.transcripts enable row level security;
alter table public.user_preferences enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'transcripts'
      and policyname = 'Users can manage their own transcripts'
  ) then
    create policy "Users can manage their own transcripts"
      on public.transcripts for all
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_preferences'
      and policyname = 'Users can manage their own preferences'
  ) then
    create policy "Users can manage their own preferences"
      on public.user_preferences for all
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;
end $$;
