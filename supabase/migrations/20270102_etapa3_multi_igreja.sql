-- Etapa 3: filhos, remoção de ingressos, atividades, primeiro acesso e mídia de evento (por igreja)
alter table public.events add column if not exists allow_child_registration boolean not null default false,
  add column if not exists child_registration_notice text, add column if not exists media_type text,
  add column if not exists media_path text, add column if not exists media_url text;
alter table public.events add constraint events_media_check check (
  (media_type is null and media_path is null and media_url is null)
  or (media_type in ('image','video') and media_path is not null and media_url is null)
  or (media_type='instagram' and media_path is null and media_url ~ '^https://(www\.)?instagram\.com/'));
alter table public.event_registrations add column if not exists is_child boolean not null default false,
  add column if not exists child_age int, add column if not exists guardian_name text;
create unique index if not exists event_registrations_child_cpf_key on public.event_registrations(event_id,attendee_cpf) where is_child and status<>'cancelled';

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('event-media','event-media',true,52428800,array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;
create policy "event media insert" on storage.objects for insert to authenticated
  with check (bucket_id='event-media' and public.has_permission(auth.uid(),'manage_events'));
create trigger trash_files after delete or update of media_path on public.events
  for each row execute function public.trash_file_trigger('event-media','media_path');
create or replace function public.storage_path_in_use(_bucket text,_path text) returns boolean language sql stable security definer set search_path=public as $f$
 select case _bucket
  when 'member-photos' then exists(select 1 from members where photo_path=_path)
  when 'receipts' then exists(select 1 from financial_transactions where receipt_path=_path)
  when 'event-proofs' then exists(select 1 from event_payments where proof_path=_path)
  when 'event-assets' then exists(select 1 from event_payment_info where pix_qr_path=_path)
  when 'event-media' then exists(select 1 from events where media_path=_path)
  when 'site-assets' then exists(select 1 from site_content where strpos(content::text,'/site-assets/'||_path)>0)
  else true end $f$;

drop function public.public_events(text);
create function public.public_events(_church text default null)
returns table(id uuid,slug text,title text,description text,location text,starts_at timestamptz,ends_at timestamptz,registration_opens_at timestamptz,registration_closes_at timestamptz,audience text,payment_enabled boolean,min_price numeric,spots_left int,registration_open boolean,media_type text,media_path text,media_url text)
language sql stable security definer set search_path=public as $f$
 select e.id,e.slug,e.title,e.description,e.location,e.starts_at,e.ends_at,e.registration_opens_at,e.registration_closes_at,e.audience,e.payment_enabled,
  (select min(l.price) from event_lots l where l.event_id=e.id),
  case when exists(select 1 from event_lots l where l.event_id=e.id and l.capacity is null) then null
   else (select coalesce(sum(greatest(l.capacity-lot_taken(l.id),0)),0)::int from event_lots l where l.event_id=e.id) end,
  (coalesce(e.registration_opens_at,'-infinity')<=now() and coalesce(e.registration_closes_at,'infinity')>=now()),
  e.media_type,e.media_path,e.media_url
 from events e where e.published and coalesce(e.ends_at,e.starts_at)>=now()-interval '1 day'
  and e.church_id=case when _church is null then current_church_id() else (select c.id from churches c where lower(c.slug)=lower(_church)) end
 order by e.starts_at $f$;
grant execute on function public.public_events(text) to anon, authenticated;

create function public.register_child_for_event(_event uuid,_lot uuid,_child_name text,_child_cpf text,_child_age int,_installments int default 1,_image_consent boolean default false)
returns uuid language plpgsql security definer set search_path=public as $f$
declare uid uuid:=auth.uid(); ev events%rowtype; lt event_lots%rowtype; m members%rowtype; d text; v text; reg uuid; pay boolean; n int; base numeric; i int; consent boolean;
begin
  if uid is null then raise exception 'login_required'; end if;
  select * into ev from events where id=_event and published;
  if not found then raise exception 'event_not_found'; end if;
  if not ev.allow_child_registration then raise exception 'child_registration_disabled'; end if;
  if now()<coalesce(ev.registration_opens_at,'-infinity') or now()>coalesce(ev.registration_closes_at,'infinity') then raise exception 'registration_closed'; end if;
  consent:=ev.require_image_consent and coalesce(_image_consent,false);
  if ev.require_image_consent and not consent then raise exception 'image_consent_required'; end if;
  select * into lt from event_lots where id=_lot and event_id=_event for update;
  if not found then raise exception 'lot_not_found'; end if;
  if (lt.opens_at is not null and now()<lt.opens_at) or (lt.closes_at is not null and now()>lt.closes_at) then raise exception 'lot_closed'; end if;
  select * into m from members where user_id=uid;
  if not found then raise exception 'profile_required'; end if;
  if ev.audience='members' and not lt.public_access and not (m.approval_status='aprovado' and m.status<>'visitante' and m.church_id is not distinct from ev.church_id) then raise exception 'members_only'; end if;
  v:=regexp_replace(btrim(coalesce(_child_name,'')),'\s+',' ','g');
  if coalesce(array_length(string_to_array(v,' '),1),0)<2 or length(v)>120 then raise exception 'invalid_child_name'; end if;
  if _child_age is null or _child_age not between 0 and 13 then raise exception 'invalid_child_age'; end if;
  d:=regexp_replace(coalesce(_child_cpf,''),'\D','','g');
  if not is_valid_cpf(d) then raise exception 'invalid_child_cpf'; end if;
  if d=regexp_replace(coalesce(m.cpf,''),'\D','','g') then raise exception 'child_cpf_same_as_guardian'; end if;
  if exists(select 1 from event_registrations r where r.event_id=_event and r.is_child and r.status<>'cancelled' and r.attendee_cpf=d) then raise exception 'child_already_registered'; end if;
  if lt.capacity is not null and lot_taken(lt.id)+1>lt.capacity then raise exception 'sold_out'; end if;
  pay:=ev.payment_enabled and lt.price>0;
  n:=case when pay and coalesce(_installments,1)>1 then _installments else 1 end;
  if n>1 and (not ev.allow_installments or n>ev.max_installments) then raise exception 'invalid_installments'; end if;
  insert into event_registrations(event_id,lot_id,user_id,member_id,attendee_name,attendee_cpf,attendee_id_type,attendee_id_number,attendee_phone,attendee_email,quantity,unit_price,total,installments,status,image_consent,image_consent_at,is_child,child_age,guardian_name)
  values(_event,_lot,uid,m.id,v,d,'cpf',d,m.phone,coalesce(m.email,(select u.email from auth.users u where u.id=uid)),1,lt.price,lt.price,n,case when pay then 'pending' else 'confirmed' end,consent,case when consent then now() end,true,_child_age,m.full_name)
  returning id into reg;
  if pay then base:=round(lt.price/n,2);
    for i in 1..n loop insert into event_payments(registration_id,installment_no,amount) values(reg,i,case when i=n then lt.price-base*(n-1) else base end); end loop;
  else perform issue_event_tickets(reg); end if;
  return reg;
end $f$;
revoke all on function public.register_child_for_event(uuid,uuid,text,text,int,int,boolean) from public,anon;
grant execute on function public.register_child_for_event(uuid,uuid,text,text,int,int,boolean) to authenticated,service_role;

-- o limite por pessoa não conta as inscrições dos filhos
do $x$ begin
  execute replace(pg_get_functiondef('public.register_for_event(uuid,uuid,integer,text,integer,boolean,text,text,text,text)'::regprocedure),
   'r.status<>''cancelled''', 'r.status<>''cancelled'' and not r.is_child');
end $x$;

create table public.event_ticket_removals(
  id uuid primary key default gen_random_uuid(), church_id uuid not null references public.churches(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade, registration_id uuid not null references public.event_registrations(id) on delete cascade,
  tickets_removed int not null check(tickets_removed>=1), holder_names text[] not null default '{}',
  reason text not null check(char_length(btrim(reason)) between 3 and 500), registration_cancelled boolean not null default false,
  refund_due numeric(12,2) not null default 0, removed_by uuid, removed_at timestamptz not null default now());
alter table public.event_ticket_removals enable row level security;
create policy read on public.event_ticket_removals for select to authenticated using (
  (church_id=public.current_church_id() and public.has_any_event_permission(auth.uid()))
  or exists(select 1 from public.event_registrations r where r.id=registration_id and r.user_id=auth.uid()));
revoke all on public.event_ticket_removals from anon,authenticated;
grant select on public.event_ticket_removals to authenticated;
alter table public.event_tickets add column if not exists removal_id uuid references public.event_ticket_removals(id) on delete set null;

create function public.remove_event_tickets(_reg uuid,_ticket_ids uuid[],_quantity int,_reason text) returns jsonb language plpgsql security definer set search_path=public as $f$
declare uid uuid:=auth.uid(); r event_registrations%rowtype; why text:=regexp_replace(btrim(coalesce(_reason,'')),'\s+',' ','g');
  has boolean; ids uuid[]; k int; names text[]:='{}'; qty int; tot numeric; paid numeric; refund numeric; unpaid uuid[]; base numeric; i int; rid uuid;
begin
  if uid is null then raise exception 'login_required'; end if;
  if not (has_permission(uid,'verify_event_payments') or has_permission(uid,'manage_events')) then raise exception 'Acesso negado'; end if;
  if char_length(why) not between 3 and 500 then raise exception 'invalid_removal_reason'; end if;
  select * into r from event_registrations where id=_reg and church_id=current_church_id() for update;
  if not found then raise exception 'not_found'; end if;
  if r.status='cancelled' then raise exception 'registration_cancelled'; end if;
  has:=exists(select 1 from event_tickets where registration_id=_reg);
  if has then
    select coalesce(array_agg(distinct x),'{}') into ids from unnest(coalesce(_ticket_ids,'{}')) x;
    k:=cardinality(ids);
    if k=0 or k<>(select count(*) from event_tickets t where t.registration_id=_reg and t.id=any(ids)) then raise exception 'invalid_removal_selection'; end if;
    if exists(select 1 from event_tickets where id=any(ids) and status='checked_in') then raise exception 'ticket_checked_in'; end if;
    if exists(select 1 from event_tickets where id=any(ids) and status<>'valid') then raise exception 'ticket_not_removable'; end if;
    select array_agg(holder_name order by seq) into names from event_tickets where id=any(ids);
  else k:=coalesce(_quantity,0); end if;
  if k<1 or k>r.quantity then raise exception 'invalid_removal_selection'; end if;
  select coalesce(sum(amount),0) into paid from event_payments where registration_id=_reg and status='paid';
  qty:=r.quantity-k; tot:=round(r.unit_price*qty,2); refund:=greatest(paid-tot,0);
  insert into event_ticket_removals(church_id,event_id,registration_id,tickets_removed,holder_names,reason,registration_cancelled,refund_due,removed_by)
  values(r.church_id,r.event_id,_reg,k,names,why,qty=0,refund,uid) returning id into rid;
  if has then update event_tickets set status='cancelled',removal_id=rid where id=any(ids); end if;
  if qty=0 then
    update event_registrations set status='cancelled',cancelled_at=now() where id=_reg;
    update event_payments set proof_path=null where registration_id=_reg and proof_path is not null;
  else
    if paid>=tot then delete from event_payments where registration_id=_reg and status='pending';
    else
      select array_agg(id order by installment_no) into unpaid from event_payments where registration_id=_reg and status<>'paid';
      if cardinality(unpaid)>0 then base:=round((tot-paid)/cardinality(unpaid),2);
        for i in 1..cardinality(unpaid) loop
          update event_payments set amount=case when i=cardinality(unpaid) then tot-paid-base*(cardinality(unpaid)-1) else base end where id=unpaid[i];
        end loop;
      end if;
    end if;
    update event_registrations set quantity=qty,total=tot where id=_reg;
    perform refresh_event_registration(_reg);
  end if;
  return jsonb_build_object('removed',k,'registration_cancelled',qty=0,'new_quantity',qty,'new_total',tot,'paid',paid,'refund_due',refund);
end $f$;
create function public.delete_ticket_removal_log(_id uuid) returns void language plpgsql security definer set search_path=public as $f$
begin
  if not (has_permission(auth.uid(),'manage_events') or has_permission(auth.uid(),'verify_event_payments')) then raise exception 'Acesso negado'; end if;
  delete from event_ticket_removals where id=_id and church_id=current_church_id();
end $f$;
revoke all on function public.remove_event_tickets(uuid,uuid[],int,text), public.delete_ticket_removal_log(uuid) from public,anon;
grant execute on function public.remove_event_tickets(uuid,uuid[],int,text), public.delete_ticket_removal_log(uuid) to authenticated,service_role;

create table public.member_activity(
  id uuid primary key default gen_random_uuid(), church_id uuid not null references public.churches(id) on delete cascade,
  kind text not null check(kind in ('member_created','account_created','account_linked')),
  member_id uuid references public.members(id) on delete cascade, user_id uuid references auth.users(id) on delete cascade,
  account_name text, account_email text, created_at timestamptz not null default now());
create index on public.member_activity(church_id,created_at desc);
alter table public.member_activity enable row level security;
create policy read on public.member_activity for select to authenticated using (church_id=public.current_church_id() and public.has_permission(auth.uid(),'view_members'));
revoke all on public.member_activity from anon,authenticated;
grant select on public.member_activity to authenticated;
create function public.trg_member_activity_member() returns trigger language plpgsql security definer set search_path=public as $f$
begin
  begin
    if new.church_id is not null then
      if tg_op='INSERT' then insert into member_activity(church_id,kind,member_id,user_id,account_name,account_email) values(new.church_id,'member_created',new.id,new.user_id,new.full_name,new.email); end if;
      if new.user_id is not null and (to_jsonb(old)->>'user_id') is null then
        insert into member_activity(church_id,kind,member_id,user_id,account_name,account_email) values(new.church_id,'account_linked',new.id,new.user_id,new.full_name,new.email); end if;
    end if;
  exception when others then raise warning 'member_activity: %', sqlerrm;
  end;
  return null;
end $f$;
revoke all on function public.trg_member_activity_member() from public,anon,authenticated;
create trigger member_activity after insert or update of user_id on public.members for each row execute function public.trg_member_activity_member();

-- primeiro acesso: só procura dentro da igreja já associada à conta
create function public.needs_member_onboarding() returns boolean language sql stable security definer set search_path=public as $f$
  select auth.uid() is not null and current_church_id() is not null
    and not exists(select 1 from churches where owner_id=auth.uid())
    and not exists(select 1 from members where user_id=auth.uid())
    and not exists(select 1 from user_roles where user_id=auth.uid() and role::text<>'member')
    and not exists(select 1 from user_permissions where user_id=auth.uid()) $f$;
create function public.find_member_matches(_cpf text,_phone text,_email text,_rg text)
returns table(member_id uuid,member_name text,cpf_last2 text,member_email text,member_photo text,matched_by text[],needs_cpf boolean)
language plpgsql security definer set search_path=public as $f$
#variable_conflict use_column
declare uid uuid:=auth.uid(); ch uuid:=current_church_id(); c text:=regexp_replace(coalesce(_cpf,''),'\D','','g');
begin
  if uid is null then raise exception 'Acesso negado'; end if;
  if ch is null or length(c)<>11 or exists(select 1 from members where user_id=uid) then return; end if;
  if (select count(*) from member_claim_attempts a where a.user_id=uid and a.created_at>now()-interval '1 hour')>=20 then return; end if;
  insert into member_claim_attempts(user_id,kind) values(uid,'lookup');
  return query select m.id,m.full_name,right(c,2),null::text,null::text,array['cpf'],false from members m
    where m.church_id=ch and m.user_id is null and m.approval_status='aprovado' and regexp_replace(coalesce(m.cpf,''),'\D','','g')=c limit 1;
end $f$;
create function public.claim_member_match(_member uuid,_cpf text,_phone text,_email text,_rg text,_confirm_cpf text default null)
returns text language plpgsql security definer set search_path=public as $f$
declare uid uuid:=auth.uid(); c text:=regexp_replace(coalesce(_cpf,''),'\D','','g'); n int;
begin
  if uid is null then raise exception 'Acesso negado'; end if;
  if exists(select 1 from members where user_id=uid) then return 'already_linked'; end if;
  if (select count(*) from member_claim_attempts a where a.user_id=uid and a.kind='claim' and not a.success and a.created_at>now()-interval '24 hours')>=5 then return 'locked'; end if;
  if length(c)<>11 or not exists(select 1 from members m where m.id=_member and m.church_id=current_church_id() and m.user_id is null and m.approval_status='aprovado' and regexp_replace(coalesce(m.cpf,''),'\D','','g')=c) then
    insert into member_claim_attempts(user_id,member_id,kind,success) values(uid,_member,'claim',false); return 'no_match';
  end if;
  perform set_config('app.claiming_member','on',true);
  update members set user_id=uid where id=_member and user_id is null;
  get diagnostics n = row_count;
  perform set_config('app.claiming_member','off',true);
  if n=0 then return 'unavailable'; end if;
  insert into member_claim_attempts(user_id,member_id,kind,success) values(uid,_member,'claim',true);
  return 'ok';
end $f$;
revoke all on function public.needs_member_onboarding(), public.find_member_matches(text,text,text,text), public.claim_member_match(uuid,text,text,text,text,text) from public,anon;
grant execute on function public.needs_member_onboarding(), public.find_member_matches(text,text,text,text), public.claim_member_match(uuid,text,text,text,text,text) to authenticated;
notify pgrst,'reload schema';
