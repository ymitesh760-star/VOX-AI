-- Idempotent migration for public.transcripts + PostgREST schema cache reload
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

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.transcripts to authenticated;

alter table public.transcripts enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'transcripts'
      and policyname = 'Users can manage their own transcripts'
  ) then
    create policy "Users can manage their own transcripts"
      on public.transcripts for all to authenticated
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;
end $$;

-- Refresh PostgREST schema cache
notify pgrst, 'reload schema';
