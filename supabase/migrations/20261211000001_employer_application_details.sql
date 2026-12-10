-- Expose received application details to the owning employer without granting
-- employers direct read access to the full profiles directory.
create or replace function public.employer_list_applications(target_vacancy uuid default null)
returns table (
  id uuid,
  vacancy_id uuid,
  job_title text,
  company text,
  status text,
  letter text,
  created_at timestamptz,
  name text,
  email text,
  "position" text,
  city text,
  phone text,
  about text,
  education text,
  skills jsonb,
  photo text,
  cover text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role::text = 'EMPLOYER'
      and not coalesce(p.banned, false)
      and p.archived_at is null
  ) then
    raise exception 'Active employer account required';
  end if;

  return query
  select
    a.id,
    coalesce(a.vacancy_id, a.job_id),
    coalesce(a.job_title, ''),
    coalesce(a.company, ''),
    a.status::text,
    a.letter,
    a.created_at,
    p.name,
    p.email,
    coalesce(nullif(r.content ->> 'position', ''), r.title),
    r.content ->> 'city',
    r.content ->> 'phone',
    r.content ->> 'about',
    r.content ->> 'education',
    coalesce(r.content -> 'skills', '[]'::jsonb),
    r.content ->> 'photo',
    a.letter
  from public.applications a
  join public.profiles p on p.id = a.candidate_id
  left join public.resumes r
    on r.id = a.resume_id
   and r.candidate_id = a.candidate_id
  where a.employer_id = auth.uid()
    and (target_vacancy is null or coalesce(a.vacancy_id, a.job_id) = target_vacancy)
  order by a.created_at desc;
end;
$$;

revoke all on function public.employer_list_applications(uuid) from public, anon;
grant execute on function public.employer_list_applications(uuid) to authenticated;

notify pgrst, 'reload schema';
