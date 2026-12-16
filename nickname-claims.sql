begin;
create table if not exists public.nickname_claims (
  name_key text primary key,
  owner_hash bytea not null
);
alter table public.nickname_claims enable row level security;
revoke all on public.nickname_claims from public, anon, authenticated;
create or replace function public.submit_claimed_score(player_name text, points integer, browser_token uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  normalized text := lower(trim(player_name));
  digest_value bytea := sha256(convert_to(browser_token::text,'UTF8'));
begin
  if browser_token is null or player_name is null or length(normalized) not between 1 and 20 or points is null or points < 0 then
    raise exception 'Invalid score or nickname';
  end if;
  insert into public.nickname_claims values(normalized,digest_value) on conflict do nothing;
  if not exists(select 1 from public.nickname_claims where name_key=normalized and owner_hash=digest_value) then
    return false;
  end if;
  insert into public.scores(nickname,score) values(trim(player_name),points);
  return true;
end;
$$;
revoke all on function public.submit_claimed_score(text,integer,uuid) from public;
grant execute on function public.submit_claimed_score(text,integer,uuid) to anon;
drop policy if exists "Anyone can submit scores" on public.scores;
revoke insert, update, delete on public.scores from public, anon, authenticated;
revoke insert(nickname,score) on public.scores from anon;
commit;
