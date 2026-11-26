-- =====================================================================
-- Table privileges for the Data API.
-- New Supabase projects no longer grant these automatically.
-- GRANT = "this role may use the table at all"; RLS policies then decide
-- WHICH rows each user can read or change. Both layers are needed.
-- (Already included at the end of schema.sql for fresh setups.)
-- =====================================================================

grant usage on schema public to anon, authenticated;

grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;

grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to anon, authenticated;
