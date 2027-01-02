-- NÃO APLICADO. Testar antes: página pública de evento, site da igreja, convite e inscrição.
revoke execute on function public.user_church(uuid) from public, anon;
revoke execute on function public.grant_owner_admin() from public, anon, authenticated;
revoke execute on function public.grant_owner_site() from public, anon, authenticated;
revoke execute on function public.set_church_id() from public, anon, authenticated;
revoke execute on function public.check_event_audience() from public, anon, authenticated;
