-- Marvel Twins: match members with similar taste.
-- Already ran schema.sql before this feature existed? Run just this file in the SQL Editor.

-- Members choose to take part, and the Infinity Stone quiz result is saved for matching.
alter table public.profiles add column if not exists fav_stone text check (char_length(fav_stone) <= 40);
alter table public.profiles add column if not exists twin_opt_in boolean not null default false;

-- Top 3 twins for the signed-in member. Runs on the server so no one ever receives
-- other people's full watch lists, votes, emails or account IDs: only what is listed below.
create or replace function public.find_twins()
returns table (display_name text, fav_hero text, fav_stone text, watched_count int, shared_watched int,
               shared_titles text[], polls_together int, polls_agree int, match int, card_no text)
language sql stable security definer set search_path = ''
as $$
  with me as (
    select p.id, p.watched, p.fav_hero, p.fav_stone from public.profiles p
    where p.id = auth.uid() and p.twin_opt_in
  ),
  scored as (
    select o.id, o.display_name, o.fav_hero, o.fav_stone, o.watched,
      (select count(*) from unnest(o.watched) w where w = any(me.watched)) as sw,
      (select count(distinct x) from unnest(o.watched || me.watched) x) as uw,
      (select count(*) from public.votes a join public.votes b on a.poll_id = b.poll_id
        where a.user_id = me.id and b.user_id = o.id) as pt,
      (select count(*) from public.votes a join public.votes b on a.poll_id = b.poll_id and a.choice = b.choice
        where a.user_id = me.id and b.user_id = o.id) as pa,
      (o.fav_hero is not null and o.fav_hero = me.fav_hero) as same_hero,
      (o.fav_stone is not null and o.fav_stone = me.fav_stone) as same_stone,
      me.watched as my_watched
    from public.profiles o, me
    where o.twin_opt_in and o.id <> me.id and o.display_name is not null
  )
  select s.display_name, s.fav_hero, s.fav_stone, cardinality(s.watched), s.sw::int,
    coalesce((select array_agg(w) from (select w from unnest(s.watched) w where w = any(s.my_watched) limit 6) t), '{}'),
    s.pt::int, s.pa::int,
    round(100 * (
        0.5 * (case when s.uw > 0 then s.sw::numeric / s.uw else 0 end)
      + 0.3 * (case when s.pt > 0 then s.pa::numeric / s.pt else 0 end)
      + 0.1 * (case when s.same_hero then 1 else 0 end)
      + 0.1 * (case when s.same_stone then 1 else 0 end)
    ) / (0.7 + case when s.pt > 0 then 0.3 else 0 end))::int,
    '414-' || lpad((abs(hashtext(s.id::text)::bigint) % 1000000)::text, 6, '0')
      || '-' || lpad((abs(hashtext(reverse(s.id::text))::bigint) % 1000000)::text, 6, '0')
  from scored s
  where s.sw > 0 or s.pa > 0 or s.same_hero or s.same_stone
  order by 9 desc, s.sw desc
  limit 3
$$;
revoke all on function public.find_twins() from public, anon;
grant execute on function public.find_twins() to authenticated;
