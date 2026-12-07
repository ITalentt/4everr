-- Avoid the PostgreSQL CURRENT_ROLE special value shadowing the profile role
-- variable inside this SECURITY DEFINER trigger.
create or replace function public.vacancies_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  profile_role text;
  current_verified boolean;
  current_banned boolean;
begin
  if current_setting('app.bypass_guard', true) = '1' or public.is_site_admin() then
    return new;
  end if;
  if auth.uid() is null then raise exception 'Authentication required'; end if;

  select p.role::text, p.verified, p.banned
    into profile_role, current_verified, current_banned
  from public.profiles p where p.id = auth.uid();
  if not found or profile_role <> 'EMPLOYER' then raise exception 'Employers only'; end if;
  if coalesce(current_banned, false) then raise exception 'Account is blocked'; end if;
  if not coalesce(current_verified, false) then raise exception 'Company verification is required before posting a vacancy'; end if;

  if tg_op = 'INSERT' then
    new.moderation := 'PENDING';
    new.views := 0;
    new.employer_id := auth.uid();
    select p.company_name into new.company from public.profiles p where p.id = auth.uid();
  else
    if old.employer_id is distinct from auth.uid() then raise exception 'You can only update your own vacancies'; end if;
    if (new.title, new.city, new.format, new.salary, new.salary_from, new.salary_to, new.level,
        new.direction, new.tags, new.description, new.reqs, new.experience, new.employment,
        new.address, new.questions) is distinct from
       (old.title, old.city, old.format, old.salary, old.salary_from, old.salary_to, old.level,
        old.direction, old.tags, old.description, old.reqs, old.experience, old.employment,
        old.address, old.questions) then
      new.moderation := 'PENDING';
    else
      new.moderation := old.moderation;
    end if;
    new.views := old.views;
    new.employer_id := old.employer_id;
    new.expires_at := old.expires_at;
    new.company := old.company;
  end if;
  return new;
end; $$;
