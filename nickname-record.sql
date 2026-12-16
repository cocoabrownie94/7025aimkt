begin;
create or replace function public.nickname_record(n text, code uuid, pts integer, claim boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare k text:=lower(trim(n)); h bytea; prior integer; best_n text;
begin
 if code is null or k is null or length(k) not between 1 and 20 or pts<0 then raise exception 'Invalid input'; end if;
 perform pg_advisory_xact_lock(hashtextextended(k,1));
 select owner_hash into h from public.nickname_claims where name_key=k;
 if h is null then
   if not claim or exists(select from public.game_accounts where name_key=k) or exists(select from public.scores where lower(trim(nickname))=k) then raise exception 'Name or code mismatch'; end if;
   insert into public.nickname_claims values(k,sha256(convert_to(code::text,'UTF8')));
 elsif h<>sha256(convert_to(code::text,'UTF8')) then raise exception 'Name or code mismatch';
 end if;
 select score,nickname into prior,best_n from public.scores where lower(trim(nickname))=k order by score desc,created_at,id limit 1;
 if pts is not null and (prior is null or pts>prior) then insert into public.scores(nickname,score) values(coalesce(best_n,trim(n)),pts); end if;
 return jsonb_build_object('nick',coalesce(best_n,trim(n)),'previous',prior,'best',greatest(prior,pts));
end; $$;
revoke all on function public.nickname_record(text,uuid,integer,boolean) from public;
grant execute on function public.nickname_record(text,uuid,integer,boolean) to anon;
commit;
