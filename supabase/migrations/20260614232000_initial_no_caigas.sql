create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'moderator', 'admin')),
  is_blocked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reported_numbers (
  id uuid primary key default gen_random_uuid(),
  phone_raw text not null,
  phone_normalized text not null unique,
  country_code text not null default 'CU',
  risk_level text not null default 'none' check (risk_level in ('none', 'low', 'medium', 'high')),
  total_reports int not null default 0,
  approved_reports_count int not null default 0,
  main_report_type text,
  last_report_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reported_number_id uuid not null references public.reported_numbers(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  report_type text not null check (
    report_type in (
      'fake_sale',
      'fake_ticket_sale',
      'fake_rental',
      'suspicious_transfer',
      'fake_profile',
      'identity_impersonation',
      'whatsapp_scam',
      'money_request',
      'other'
    )
  ),
  description text not null check (char_length(description) between 20 and 1000),
  moderated_description text,
  evidence_path text,
  evidence_name text,
  has_evidence boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'hidden', 'needs_review')),
  useful_votes_count int not null default 0,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  rejection_reason text
);

create table if not exists public.useful_votes (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(report_id, user_id)
);

create table if not exists public.moderation_logs (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  moderator_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('approved', 'rejected', 'hidden', 'edited_description', 'marked_needs_review')),
  previous_status text,
  new_status text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.abuse_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists reported_numbers_phone_idx on public.reported_numbers(phone_normalized);
create index if not exists reports_number_status_idx on public.reports(reported_number_id, status, created_at desc);
create index if not exists reports_created_by_idx on public.reports(created_by, created_at desc);
create index if not exists useful_votes_report_idx on public.useful_votes(report_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'user');
$$;

create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() in ('moderator', 'admin');
$$;

create or replace function public.recalculate_number_stats(target_number_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  approved_count int;
  total_count int;
  top_type text;
  last_approved timestamptz;
  next_risk text;
begin
  select count(*) into total_count
  from public.reports
  where reported_number_id = target_number_id;

  select count(*), max(created_at)
    into approved_count, last_approved
  from public.reports
  where reported_number_id = target_number_id
    and status = 'approved';

  select report_type into top_type
  from public.reports
  where reported_number_id = target_number_id
    and status = 'approved'
  group by report_type
  order by count(*) desc, max(created_at) desc
  limit 1;

  next_risk := case
    when approved_count >= 5 then 'high'
    when approved_count >= 2 then 'medium'
    when approved_count = 1 then 'low'
    else 'none'
  end;

  update public.reported_numbers
  set total_reports = total_count,
      approved_reports_count = approved_count,
      main_report_type = top_type,
      last_report_at = last_approved,
      risk_level = next_risk,
      updated_at = now()
  where id = target_number_id;
end;
$$;

create or replace function public.recalculate_number_stats_from_report()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.recalculate_number_stats(coalesce(new.reported_number_id, old.reported_number_id));
  return coalesce(new, old);
end;
$$;

drop trigger if exists reports_recalculate_number_stats on public.reports;
create trigger reports_recalculate_number_stats
after insert or delete or update of status, report_type on public.reports
for each row execute function public.recalculate_number_stats_from_report();

create or replace function public.increment_useful_votes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.reports
  set useful_votes_count = useful_votes_count + 1
  where id = new.report_id;
  return new;
end;
$$;

drop trigger if exists useful_votes_increment_count on public.useful_votes;
create trigger useful_votes_increment_count
after insert on public.useful_votes
for each row execute function public.increment_useful_votes();

create or replace view public.public_number_summary as
select
  phone_normalized,
  risk_level,
  approved_reports_count,
  main_report_type,
  last_report_at
from public.reported_numbers
where approved_reports_count > 0;

create or replace view public.public_approved_reports as
select
  r.id as report_id,
  rn.phone_normalized,
  r.report_type,
  coalesce(nullif(r.moderated_description, ''), r.description) as moderated_description,
  r.useful_votes_count,
  r.created_at,
  r.has_evidence
from public.reports r
join public.reported_numbers rn on rn.id = r.reported_number_id
where r.status = 'approved';

alter table public.profiles enable row level security;
alter table public.reported_numbers enable row level security;
alter table public.reports enable row level security;
alter table public.useful_votes enable row level security;
alter table public.moderation_logs enable row level security;
alter table public.abuse_events enable row level security;

create policy "Profiles can read own profile"
on public.profiles for select
using (id = auth.uid() or public.is_moderator());

create policy "Moderators can update profiles"
on public.profiles for update
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

create policy "Anyone can read reported number summaries"
on public.reported_numbers for select
using (approved_reports_count > 0 or public.is_moderator());

create policy "Users can read approved reports"
on public.reports for select
using (status = 'approved' or created_by = auth.uid() or public.is_moderator());

create policy "Users can create pending reports"
on public.reports for insert
with check (
  created_by = auth.uid()
  and status = 'pending'
  and exists (
    select 1 from public.profiles
    where id = auth.uid()
      and is_blocked = false
  )
);

create policy "Moderators can update reports"
on public.reports for update
using (public.is_moderator())
with check (public.is_moderator());

create policy "Anyone can read useful votes"
on public.useful_votes for select
using (true);

create policy "Users can vote once on approved reports"
on public.useful_votes for insert
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.reports
    where id = report_id
      and status = 'approved'
  )
);

create policy "Moderators can read moderation logs"
on public.moderation_logs for select
using (public.is_moderator());

create policy "Moderators can create moderation logs"
on public.moderation_logs for insert
with check (public.is_moderator());

create policy "Users can create own abuse events"
on public.abuse_events for insert
with check (user_id = auth.uid() or public.is_moderator());

create policy "Moderators can read abuse events"
on public.abuse_events for select
using (public.is_moderator());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-evidence',
  'report-evidence',
  false,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can upload own report evidence"
on storage.objects for insert
with check (
  bucket_id = 'report-evidence'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can read own uploaded evidence"
on storage.objects for select
using (
  bucket_id = 'report-evidence'
  and (
    auth.uid()::text = (storage.foldername(name))[1]
    or public.is_moderator()
  )
);
