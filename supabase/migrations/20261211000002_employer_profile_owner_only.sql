-- Company identity and company contact fields can only be maintained by the
-- employer account that owns the profile. Admins may review verification, but
-- cannot rewrite the supplied company details or BIN.

create or replace function public.guard_employer_profile_owner_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.role::text = 'EMPLOYER'
     and auth.uid() is not null
     and auth.uid() is distinct from old.id
     and (
       new.company_name is distinct from old.company_name
       or new.company_industry is distinct from old.company_industry
       or new.company_size is distinct from old.company_size
       or new.company_website is distinct from old.company_website
       or new.company_about is distinct from old.company_about
       or new.contact_phone is distinct from old.contact_phone
       or new.bin is distinct from old.bin
       or new.city is distinct from old.city
     ) then
    raise exception 'Only the employer can update company details and BIN';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_employer_profile_owner_fields_trg on public.profiles;
create trigger guard_employer_profile_owner_fields_trg
before update on public.profiles
for each row execute function public.guard_employer_profile_owner_fields();

-- Remove the old admin RPC signature, which accepted employer company fields.
drop function if exists public.admin_update_profile_details(uuid, text, text, text, text, text, text, text);

create or replace function public.admin_update_profile_details(
  target uuid,
  p_name text,
  p_phone text,
  p_city text
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_role text;
begin
  if not public.is_site_admin() then raise exception 'Admin access required'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Name must contain at least 2 characters'; end if;

  select role::text into target_role from public.profiles where id = target for update;
  if not found then raise exception 'Profile not found'; end if;

  update public.profiles
  set name = trim(p_name),
      phone = nullif(trim(coalesce(p_phone, '')), ''),
      city = case when upper(trim(target_role)) = 'EMPLOYER' then city else nullif(trim(coalesce(p_city, '')), '') end
  where id = target;

  insert into public.admin_log(action, target_id, details, actor_id)
  values ('UPDATE_PROFILE', target, 'Account details updated', auth.uid());
end;
$$;
revoke all on function public.admin_update_profile_details(uuid, text, text, text) from public;
grant execute on function public.admin_update_profile_details(uuid, text, text, text) to authenticated;

-- Company details may be saved progressively. Only the registered company
-- name is required here; a valid BIN is required when verification is requested.
create or replace function public.update_my_company_profile(
  p_name text,
  p_industry text,
  p_city text,
  p_size text,
  p_website text,
  p_about text,
  p_phone text,
  p_bin text
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  profile_role text;
  old_name text;
  old_bin text;
  changed_identity boolean;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;

  select role::text, company_name, bin
    into profile_role, old_name, old_bin
  from public.profiles where id = auth.uid() for update;
  if not found or upper(trim(coalesce(profile_role, ''))) <> 'EMPLOYER' then
    raise exception 'Company profile can only be edited by its employer account';
  end if;

  if length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Registered company name is required'; end if;
  if nullif(trim(coalesce(p_bin, '')), '') is not null
     and trim(p_bin) !~ '^[0-9]{12}$' then
    raise exception 'BIN must contain 12 digits';
  end if;
  if length(trim(coalesce(p_website, ''))) > 200 then raise exception 'Website is too long'; end if;

  changed_identity := old_name is distinct from trim(p_name)
    or old_bin is distinct from nullif(trim(coalesce(p_bin, '')), '');

  update public.profiles set
    company_name = trim(p_name),
    company_industry = trim(coalesce(p_industry, '')),
    city = trim(coalesce(p_city, '')),
    company_size = trim(coalesce(p_size, '')),
    company_website = trim(coalesce(p_website, '')),
    company_about = trim(coalesce(p_about, '')),
    contact_phone = nullif(trim(coalesce(p_phone, '')), ''),
    bin = nullif(trim(coalesce(p_bin, '')), ''),
    verified = case when changed_identity then false else verified end,
    verification_requested_at = case when changed_identity then null else verification_requested_at end,
    verification_checked_at = case when changed_identity then null else verification_checked_at end,
    verification_checked_by = case when changed_identity then null else verification_checked_by end,
    verification_reference = case when changed_identity then '' else verification_reference end,
    verification_notes = case when changed_identity then '' else verification_notes end
  where id = auth.uid();

  if changed_identity then
    update public.vacancies set company = trim(p_name), moderation = 'PENDING'
    where employer_id = auth.uid();
  end if;

  insert into public.admin_log(action, target_id, details, actor_id)
  values ('UPDATE_COMPANY', auth.uid(), 'Company profile updated', auth.uid());
end;
$$;
revoke all on function public.update_my_company_profile(text, text, text, text, text, text, text, text) from public;
grant execute on function public.update_my_company_profile(text, text, text, text, text, text, text, text) to authenticated;

create or replace function public.request_my_employer_verification() returns void
language plpgsql
security definer
set search_path = public
as $$
declare current_name text; current_bin text; profile_role text;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select company_name, bin, role::text into current_name, current_bin, profile_role
  from public.profiles where id = auth.uid() for update;
  if not found or upper(trim(coalesce(profile_role, ''))) <> 'EMPLOYER' then
    raise exception 'Company profile can only be submitted by its employer account';
  end if;
  if length(trim(coalesce(current_name, ''))) < 2 then raise exception 'Company details are incomplete'; end if;
  if coalesce(current_bin, '') !~ '^[0-9]{12}$' then raise exception 'A valid 12-digit BIN is required'; end if;
  if exists (select 1 from public.profiles where bin = current_bin and id <> auth.uid()) then
    raise exception 'This BIN is already linked to another account';
  end if;

  update public.profiles set verification_requested_at = now(), verification_notes = ''
  where id = auth.uid() and verified = false;
  if not found then raise exception 'Company is already verified'; end if;
  insert into public.admin_log(action, target_id, details, actor_id)
  values ('REQUEST_EMPLOYER_VERIFICATION', auth.uid(), 'Employer requested company verification', auth.uid());
end;
$$;
revoke all on function public.request_my_employer_verification() from public;
grant execute on function public.request_my_employer_verification() to authenticated;
