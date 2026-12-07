-- Allow site admins to verify an employer directly from the employer profile.
-- The review action still requires complete company identity details.
create or replace function public.admin_review_employer(
  target uuid,
  is_verified boolean,
  p_reference text,
  p_notes text
) returns void
language plpgsql security definer set search_path = public as $$
declare
  target_bin text;
  target_name text;
begin
  if not public.is_site_admin() then raise exception 'Admin access required'; end if;
  select bin, company_name
    into target_bin, target_name
  from public.profiles where id = target and role::text = 'EMPLOYER' for update;
  if not found then raise exception 'Employer not found'; end if;
  if is_verified and (length(trim(coalesce(target_name, ''))) < 2 or coalesce(target_bin, '') !~ '^[0-9]{12}$') then
    raise exception 'Company details are incomplete';
  end if;

  update public.profiles set
    verified = is_verified,
    verification_checked_at = now(),
    verification_checked_by = auth.uid(),
    verification_reference = case when is_verified then '' else verification_reference end,
    verification_notes = case when is_verified then '' else left(trim(coalesce(p_notes, '')), 1000) end
  where id = target;
  insert into public.admin_log(action, target_id, details, actor_id)
  values (case when is_verified then 'VERIFY_EMPLOYER' else 'REJECT_EMPLOYER' end,
          target,
          case when is_verified then 'Admin approved employer from profile' else left(trim(coalesce(p_notes, '')), 1000) end,
          auth.uid());
end; $$;
revoke all on function public.admin_review_employer(uuid, boolean, text, text) from public;
grant execute on function public.admin_review_employer(uuid, boolean, text, text) to authenticated;
