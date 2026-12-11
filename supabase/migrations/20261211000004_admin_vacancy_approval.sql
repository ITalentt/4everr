-- Re-enable only the secure admin moderation RPC. Direct admin writes and
-- application mutations remain blocked by the read-only policies/triggers.
grant execute on function public.admin_set_vacancy_moderation(uuid, text, timestamptz)
  to authenticated;

notify pgrst, 'reload schema';
