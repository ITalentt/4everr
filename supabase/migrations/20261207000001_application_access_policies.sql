-- Candidates can read only their own applications. Employers can read only
-- applications sent to their own vacancies. Status changes go through a
-- checked function so neither side can edit ownership or application content.

alter table public.applications enable row level security;
grant select, insert on public.applications to authenticated;
revoke update on public.applications from authenticated;

drop policy if exists "candidates read own applications" on public.applications;
create policy "candidates read own applications"
  on public.applications for select to authenticated
  using (candidate_id = auth.uid());

drop policy if exists "employers read received applications" on public.applications;
create policy "employers read received applications"
  on public.applications for select to authenticated
  using (employer_id = auth.uid());

drop policy if exists "active candidates create applications" on public.applications;
create policy "active candidates create applications"
  on public.applications for insert to authenticated
  with check (
    candidate_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role::text = 'CANDIDATE'
        and not coalesce(p.banned, false)
        and p.archived_at is null
    )
  );

create or replace function public.employer_set_application_status(target uuid, new_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  status_value public.applications.status%type;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if new_status not in ('NEW', 'VIEWED', 'INTERVIEW', 'HIRED', 'REJECTED') then
    raise exception 'Bad application status';
  end if;
  if not exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role::text = 'EMPLOYER'
      and not coalesce(p.banned, false)
      and p.archived_at is null
  ) then raise exception 'Active employer account required'; end if;

  status_value := new_status;
  update public.applications
  set status = status_value
  where id = target and employer_id = auth.uid();
  if not found then raise exception 'Application not found'; end if;
end;
$$;

revoke all on function public.employer_set_application_status(uuid, text) from public, anon;
grant execute on function public.employer_set_application_status(uuid, text) to authenticated;

notify pgrst, 'reload schema';
