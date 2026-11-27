-- Repair admin visibility and ensure every auth account has a matching profile.
-- The role comes from signup metadata, but ADMIN is never accepted from a public signup.
create or replace function public.ensure_profile_for_auth_user(
  p_user_id uuid,
  p_email text,
  p_metadata jsonb
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  safe_role public.profiles.role%type;
  safe_name text;
begin
  if coalesce(p_metadata ->> 'role', '') = 'EMPLOYER' then
    safe_role := 'EMPLOYER';
  else
    safe_role := 'CANDIDATE';
  end if;

  safe_name := coalesce(
    nullif(trim(p_metadata ->> 'name'), ''),
    nullif(split_part(coalesce(p_email, ''), '@', 1), ''),
    'User'
  );

  insert into public.profiles (id, name, email, role)
  values (p_user_id, safe_name, coalesce(p_email, ''), safe_role)
  on conflict (id) do nothing;
end;
$$;

create or replace function public.handle_new_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.ensure_profile_for_auth_user(new.id, new.email, new.raw_user_meta_data);
  return new;
end;
$$;

revoke all on function public.ensure_profile_for_auth_user(uuid, text, jsonb) from public, anon, authenticated;
revoke all on function public.handle_new_auth_user_profile() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function public.handle_new_auth_user_profile();

-- Backfill accounts created before the profile trigger was installed.
do $$
declare
  auth_account record;
begin
  for auth_account in
    select u.id, u.email, u.raw_user_meta_data
    from auth.users u
    where not exists (select 1 from public.profiles p where p.id = u.id)
  loop
    perform public.ensure_profile_for_auth_user(
      auth_account.id, auth_account.email, auth_account.raw_user_meta_data
    );
  end loop;
end;
$$;

-- The client reads these tables directly in admin screens. Keep access limited to
-- authenticated admins through row-level security.
grant select on public.profiles, public.applications, public.vacancies to authenticated;

drop policy if exists "admins read all profiles" on public.profiles;
create policy "admins read all profiles" on public.profiles
  for select to authenticated using (public.is_site_admin());

drop policy if exists "admins read all applications" on public.applications;
create policy "admins read all applications" on public.applications
  for select to authenticated using (public.is_site_admin());

drop policy if exists "admins read all vacancies" on public.vacancies;
create policy "admins read all vacancies" on public.vacancies
  for select to authenticated using (public.is_site_admin());

create or replace function public.admin_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_site_admin() then raise exception 'Admin access required'; end if;

  return jsonb_build_object(
    'users', (select count(*)::integer from public.profiles),
    'employers', (select count(*)::integer from public.profiles where role::text = 'EMPLOYER'),
    'vacancies_active', (
      select count(*)::integer from public.vacancies
      where status::text = 'ACTIVE' and coalesce(moderation, 'APPROVED') = 'APPROVED'
    )
  );
end;
$$;

revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

-- Admin actions used by the vacancy and application screens.
create or replace function public.admin_set_vacancy_status(target uuid, new_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  status_value public.vacancies.status%type;
begin
  if not public.is_site_admin() then raise exception 'Admin access required'; end if;
  if new_status not in ('ACTIVE', 'PAUSED') then raise exception 'Bad vacancy status'; end if;
  status_value := new_status;
  update public.vacancies set status = status_value where id = target;
  if not found then raise exception 'Vacancy not found'; end if;
  insert into public.admin_log(action, target_id, details, actor_id)
  values ('SET_VACANCY_STATUS', target, new_status, auth.uid());
end;
$$;

create or replace function public.admin_delete_vacancy(target uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_site_admin() then raise exception 'Admin access required'; end if;
  insert into public.admin_log(action, target_id, details, actor_id)
  values ('DELETE_VACANCY', target, 'Vacancy deleted', auth.uid());
  delete from public.vacancies where id = target;
  if not found then raise exception 'Vacancy not found'; end if;
end;
$$;

create or replace function public.admin_set_app_status(target uuid, new_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  status_value public.applications.status%type;
begin
  if not public.is_site_admin() then raise exception 'Admin access required'; end if;
  if new_status not in ('NEW', 'VIEWED', 'INTERVIEW', 'HIRED', 'REJECTED') then
    raise exception 'Bad application status';
  end if;
  status_value := new_status;
  update public.applications set status = status_value where id = target;
  if not found then raise exception 'Application not found'; end if;
  insert into public.admin_log(action, target_id, details, actor_id)
  values ('SET_APPLICATION_STATUS', target, new_status, auth.uid());
end;
$$;

revoke all on function public.admin_set_vacancy_status(uuid, text) from public, anon;
grant execute on function public.admin_set_vacancy_status(uuid, text) to authenticated;
revoke all on function public.admin_delete_vacancy(uuid) from public, anon;
grant execute on function public.admin_delete_vacancy(uuid) to authenticated;
revoke all on function public.admin_set_app_status(uuid, text) from public, anon;
grant execute on function public.admin_set_app_status(uuid, text) to authenticated;
notify pgrst, 'reload schema';
