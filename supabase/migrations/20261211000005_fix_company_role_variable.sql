-- `current_role` is a PostgreSQL special value (the executing DB role), so it
-- must not be used as a PL/pgSQL variable for the profile's application role.
do $fix$
declare
  function_sql text;
begin
  function_sql := pg_get_functiondef(
    'public.update_my_company_profile(text,text,text,text,text,text,text,text)'::regprocedure
  );
  if position('current_role' in function_sql) > 0 then
    function_sql := replace(function_sql, 'current_role', 'profile_role');
    execute function_sql;
  end if;

  function_sql := pg_get_functiondef(
    'public.request_my_employer_verification()'::regprocedure
  );
  if position('current_role' in function_sql) > 0 then
    function_sql := replace(function_sql, 'current_role', 'profile_role');
    execute function_sql;
  end if;
end
$fix$;

notify pgrst, 'reload schema';
