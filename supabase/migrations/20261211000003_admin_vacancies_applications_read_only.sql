-- Administrators may inspect vacancies and applications, but only employers
-- may manage their vacancies and application statuses.

-- Disable all legacy administrator vacancy/application mutation RPCs, including
-- functions that may exist only in older installations.
do $$
declare routine record;
begin
  for routine in
    select n.nspname as schema_name,
           p.proname as function_name,
           pg_get_function_identity_arguments(p.oid) as argument_types
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = any(array[
        'admin_update_vacancy',
        'admin_set_vacancy_status',
        'admin_delete_vacancy',
        'admin_set_vacancy_moderation',
        'admin_set_app_status',
        'admin_delete_application'
      ])
  loop
    execute format(
      'revoke all on function %I.%I(%s) from public, anon, authenticated',
      routine.schema_name,
      routine.function_name,
      routine.argument_types
    );
  end loop;
end;
$$;

-- Admins need SELECT for the read-only list, never direct application edits.
revoke update, delete on public.applications from authenticated;

create or replace function public.prevent_admin_application_write()
returns trigger
language plpgsql
set search_path = public, auth
as $$
begin
  if auth.uid() is not null and public.is_site_admin() then
    raise exception 'Applications are read-only in the admin panel';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function public.prevent_admin_application_write() from public, anon, authenticated;
drop trigger if exists prevent_admin_application_write_trg on public.applications;
create trigger prevent_admin_application_write_trg
  before insert or update or delete on public.applications
  for each row execute function public.prevent_admin_application_write();

-- Changing an employer account's role must not silently change vacancy
-- moderation. Refuse the role change while it still has a public vacancy.
create or replace function public.admin_set_role(target uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_role text;
  next_role public.profiles.role%type;
  target_archived timestamptz;
  target_banned boolean;
begin
  if not public.is_site_admin() then raise exception 'Admin access required'; end if;
  if target = auth.uid() then raise exception 'You cannot change your own role'; end if;
  if upper(coalesce(new_role, '')) not in ('CANDIDATE', 'EMPLOYER') then
    raise exception 'Only candidate and employer roles can be assigned here';
  end if;

  select role::text, archived_at, banned
    into current_role, target_archived, target_banned
  from public.profiles where id = target for update;
  if not found then raise exception 'Profile not found'; end if;
  if current_role = 'ADMIN' then raise exception 'Administrator roles cannot be changed here'; end if;
  if target_archived is not null or coalesce(target_banned, false) then
    raise exception 'Restore and unblock the account before changing its role';
  end if;
  if current_role = upper(new_role) then return; end if;

  if current_role = 'EMPLOYER' and upper(new_role) <> 'EMPLOYER'
     and exists (
       select 1 from public.vacancies
       where employer_id = target and status::text = 'ACTIVE'
         and coalesce(moderation, 'APPROVED') = 'APPROVED'
     ) then
    raise exception 'The employer must pause public vacancies before changing roles';
  end if;

  next_role := (jsonb_populate_record(
    null::public.profiles,
    jsonb_build_object('role', upper(new_role))
  )).role;

  update public.profiles
  set role = next_role,
      verified = false,
      verification_requested_at = null,
      verification_checked_at = null,
      verification_checked_by = null,
      verification_reference = '',
      verification_notes = ''
  where id = target;

  insert into public.admin_log(action, target_id, details, actor_id)
  values ('CHANGE_USER_ROLE', target, current_role || ' -> ' || upper(new_role), auth.uid());
end;
$$;
revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.admin_set_role(uuid, text) to authenticated;

notify pgrst, 'reload schema';
