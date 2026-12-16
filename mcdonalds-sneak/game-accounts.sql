begin;
create table if not exists public.game_accounts(uid uuid primary key references auth.users(id), nick text not null, name_key text unique not null);
alter table public.game_accounts enable row level security;
revoke all on public.game_accounts from public,anon,authenticated;
create or replace function public.game_record(n text default null, pts integer default null, legacy uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); alias_name text; k text; h bytea; prior integer;
begin
if u is null then raise exception 'Sign in required'; end if;
perform pg_advisory_xact_lock(hashtextextended(u::text,0));
select nick into alias_name from public.game_accounts where uid=u;
if alias_name is null and n is not null then
alias_name:=trim(n); k:=lower(alias_name);
if length(alias_name) not between 1 and 20 then raise exception 'Invalid nickname'; end if;
perform pg_advisory_xact_lock(hashtextextended(k,1));
select owner_hash into h from public.nickname_claims where name_key=k;
if exists(select from public.game_accounts where name_key=k) or (h is not null and h is distinct from sha256(convert_to(legacy::text,'UTF8'))) then raise exception 'Name taken'; end if;
insert into public.game_accounts values(u,alias_name,k);
end if;
if alias_name is null then return '{}'::jsonb; end if;
select max(score) into prior from public.scores where lower(trim(nickname))=lower(alias_name);
if pts is not null then
if pts<0 then raise exception 'Invalid score'; end if;
if prior is null or pts>prior then insert into public.scores(nickname,score) values(alias_name,pts); end if;
end if;
return jsonb_build_object('nick',alias_name,'previous',prior,'best',greatest(prior,pts));
end; $$;
revoke all on function public.game_record(text,integer,uuid) from public,anon;
grant execute on function public.game_record(text,integer,uuid) to authenticated;
revoke execute on function public.submit_claimed_score(text,integer,uuid) from anon,public;
commit;
