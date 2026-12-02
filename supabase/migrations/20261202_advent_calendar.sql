-- Calendrier de l'Avent "Winter Wonderland" : tout est préfixé advent_ pour rester isolé.
-- (Déjà appliqué sur le projet Supabase "affiliates" ; conservé ici pour pouvoir le recréer.)

create table public.advent_settings (
  id int primary key default 1 check (id = 1),
  year int not null,
  time_zone text not null default 'Europe/Paris'
);
insert into public.advent_settings (year) values (2026);

create table public.advent_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.advent_surprises (
  day int primary key check (day between 1 and 25),
  type text not null default 'digital' check (type in ('video', 'candy', 'physical_gift', 'digital')),
  mode text not null default 'direct' check (mode in ('direct', 'hint')),
  title text,
  message text,
  hint text,
  hint_title text,
  emoji text,
  signature text,
  letter text,
  link text,
  link_label text,
  clue text,
  video text,              -- chemin dans le bucket "advent"
  thumbnail text,          -- chemin dans le bucket "advent"
  images jsonb not null default '[]'::jsonb,  -- [{ "path": "...", "caption": "..." }]
  updated_at timestamptz not null default now()
);

-- Jour débloqué côté serveur (heure de Paris) : 0 avant le 1er décembre, 25 après Noël.
create or replace function public.advent_unlocked_day()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when extract(year from l) < s.year then 0
    when extract(year from l) > s.year then 25
    when extract(month from l) < 12 then 0
    else least(extract(day from l)::int, 25)
  end
  from public.advent_settings s,
       lateral (select (now() at time zone s.time_zone) as l) x
  where s.id = 1
$$;

create or replace function public.advent_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.advent_admins a where a.user_id = (select auth.uid()))
$$;

revoke execute on function public.advent_is_admin() from public;
revoke execute on function public.advent_unlocked_day() from public;
grant execute on function public.advent_is_admin() to anon, authenticated;
grant execute on function public.advent_unlocked_day() to anon, authenticated;

alter table public.advent_settings enable row level security;
alter table public.advent_admins enable row level security;
alter table public.advent_surprises enable row level security;

create policy "advent_settings lecture" on public.advent_settings
  for select to anon, authenticated using (true);
create policy "advent_settings admin" on public.advent_settings
  for update to authenticated using ((select public.advent_is_admin())) with check ((select public.advent_is_admin()));

create policy "advent_admins soi-meme" on public.advent_admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Une surprise n'est lisible qu'à partir de son jour (ou par l'admin).
create policy "advent_surprises lecture" on public.advent_surprises
  for select to anon, authenticated
  using (day <= (select public.advent_unlocked_day()) or (select public.advent_is_admin()));
create policy "advent_surprises ajout admin" on public.advent_surprises
  for insert to authenticated with check ((select public.advent_is_admin()));
create policy "advent_surprises modif admin" on public.advent_surprises
  for update to authenticated using ((select public.advent_is_admin())) with check ((select public.advent_is_admin()));
create policy "advent_surprises suppression admin" on public.advent_surprises
  for delete to authenticated using ((select public.advent_is_admin()));

-- Médias : bucket privé, dossiers "01" à "25". Lecture (URL signée) seulement à partir du jour.
insert into storage.buckets (id, name, public)
values ('advent', 'advent', false)
on conflict (id) do nothing;

create policy "advent media lecture" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'advent' and (
      (select public.advent_is_admin())
      or (
        (storage.foldername(name))[1] ~ '^[0-9]{1,2}$'
        and ((storage.foldername(name))[1])::int <= (select public.advent_unlocked_day())
      )
    )
  );
create policy "advent media ajout admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'advent' and (select public.advent_is_admin()));
create policy "advent media modif admin" on storage.objects
  for update to authenticated using (bucket_id = 'advent' and (select public.advent_is_admin()));
create policy "advent media suppression admin" on storage.objects
  for delete to authenticated using (bucket_id = 'advent' and (select public.advent_is_admin()));
