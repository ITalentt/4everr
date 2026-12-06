create table if not exists public.it_opportunities (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('NEWS', 'COURSE', 'HACKATHON', 'INTERNSHIP')),
  status text not null default 'DRAFT' check (status in ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  title_kk text not null check (length(trim(title_kk)) > 0),
  title_ru text,
  title_en text,
  summary_kk text not null check (length(trim(summary_kk)) > 0),
  summary_ru text,
  summary_en text,
  organizer text not null check (length(trim(organizer)) > 0),
  city text,
  format text check (format is null or format in ('ONLINE', 'OFFLINE', 'HYBRID')),
  starts_at timestamptz,
  ends_at timestamptz,
  registration_deadline timestamptz,
  registration_url text not null check (registration_url ~ '^https://'),
  source_url text check (source_url is null or source_url ~ '^https://'),
  tags text[] not null default '{}',
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint it_opportunities_date_order check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

create index if not exists it_opportunities_public_order_idx
  on public.it_opportunities (published_at desc, created_at desc)
  where status = 'PUBLISHED';
create index if not exists it_opportunities_kind_status_idx
  on public.it_opportunities (kind, status);

alter table public.it_opportunities enable row level security;
grant select on public.it_opportunities to anon, authenticated;
grant insert, update on public.it_opportunities to authenticated;

drop policy if exists "public read published IT opportunities" on public.it_opportunities;
create policy "public read published IT opportunities"
  on public.it_opportunities for select to anon, authenticated
  using (status = 'PUBLISHED');

drop policy if exists "site admins manage IT opportunities" on public.it_opportunities;
create policy "site admins manage IT opportunities"
  on public.it_opportunities for all to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

create or replace function public.touch_it_opportunity_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  if new.status = 'PUBLISHED' and old.status <> 'PUBLISHED' then
    new.published_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists it_opportunities_updated_at on public.it_opportunities;
create trigger it_opportunities_updated_at
  before update on public.it_opportunities
  for each row execute function public.touch_it_opportunity_updated_at();

notify pgrst, 'reload schema';
