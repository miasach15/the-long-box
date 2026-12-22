-- The Long Box: accounts and polls.
-- Paste this whole file into Supabase: SQL Editor > New query > Run.
-- Row Level Security keeps every person's data private to them.

-- 1. Profiles: one row per account. Only the owner can read or change it.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text check (char_length(display_name) between 2 and 24),
  fav_hero text check (char_length(fav_hero) <= 40),
  watched text[] not null default '{}' check (cardinality(watched) <= 200),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid());
-- Guest voters are signed in too, so profiles (and Marvel Twins) check that the account is a real one.
create policy "create own profile" on public.profiles for insert to authenticated
  with check (id = auth.uid() and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) is false);
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- 2. Polls. A poll with a day is that day's daily poll; a poll without one stays open.
create table public.polls (
  id bigint generated always as identity primary key,
  question text not null check (char_length(question) <= 140),
  options text[] not null check (cardinality(options) between 2 and 6),
  day date unique,
  created_at timestamptz not null default now()
);
alter table public.polls enable row level security;
create policy "anyone can read polls" on public.polls for select to anon, authenticated using (true);

-- 3. Votes: one per person per poll. People can see only their own votes.
create table public.votes (
  poll_id bigint not null references public.polls on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  choice smallint not null check (choice >= 0),
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);
alter table public.votes enable row level security;
create policy "read own votes" on public.votes for select to authenticated using (user_id = auth.uid());
create policy "cast own vote" on public.votes for insert to authenticated with check (
  user_id = auth.uid()
  and choice < (select cardinality(p.options) from public.polls p where p.id = poll_id)
  and coalesce((select p.day from public.polls p where p.id = poll_id) <= current_date + 1, true)
);

-- Exactly what visitors may do with each table; the policies above narrow it to their own rows.
revoke all on public.profiles, public.polls, public.votes from anon, authenticated;
grant select on public.polls to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.votes to authenticated;

-- 4. Totals for a poll, without revealing who voted for what.
create function public.poll_results(p bigint)
returns table (choice smallint, n bigint)
language sql stable security definer set search_path = ''
as $$ select v.choice, count(*) from public.votes v where v.poll_id = p group by v.choice $$;
revoke all on function public.poll_results(bigint) from public;
grant execute on function public.poll_results(bigint) to anon, authenticated;

-- 5. Let a person delete their own account and everything tied to it.
create function public.delete_me()
returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = auth.uid() $$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;

-- 6. Polls that are always open.
insert into public.polls (question, options) values
  ('What should The Long Box add next?', array['More character files', 'More quizzes', 'Essays about the movies and shows', 'A fan art gallery']),
  ('Team Cap or Team Iron Man?', array['Team Cap', 'Team Iron Man']),
  ('How should a first-timer watch the MCU?', array['Release order', 'Chronological order']),
  ('Comics or movies?', array['Comics', 'Movies', 'Both, equally']);

-- 7. Thirty daily polls, starting today. Add more rows any time to keep it going.
insert into public.polls (question, options, day)
select q, o, current_date + (n - 1)
from (values
  (1, 'Best Infinity Saga movie?', array['The Avengers', 'The Winter Soldier', 'Infinity War', 'Endgame']),
  (2, 'Which hero would make the best roommate?', array['Spider-Man', 'Thor', 'Hulk', 'Ant-Man']),
  (3, 'Best post-credits scene?', array['Nick Fury in Iron Man', 'Shawarma in The Avengers', 'Thanos smiles in The Avengers', 'Howard the Duck in Guardians']),
  (4, 'Pick an Infinity Stone.', array['Space', 'Mind', 'Reality', 'Power', 'Time', 'Soul']),
  (5, 'Who should lead the Avengers now?', array['Sam Wilson', 'Carol Danvers', 'Doctor Strange', 'Shuri']),
  (6, 'Best Disney+ show?', array['WandaVision', 'Loki', 'Hawkeye', 'Moon Knight']),
  (7, 'Best villain?', array['Loki', 'Killmonger', 'Thanos', 'Vulture']),
  (8, 'Which Golden Age hero deserves a movie?', array['The original Human Torch', 'Namor, again', 'The Whizzer', 'Miss America']),
  (9, 'Best Spider-Man actor?', array['Tobey Maguire', 'Andrew Garfield', 'Tom Holland']),
  (10, 'Best Guardians song?', array['Hooked on a Feeling', 'Come and Get Your Love', 'Mr. Blue Sky', 'Dog Days Are Over']),
  (11, 'Which weapon would you take?', array['Mjolnir', 'Cap''s shield', 'Stormbreaker', 'Hawkeye''s bow']),
  (12, 'Best Netflix Marvel show?', array['Daredevil', 'Jessica Jones', 'Luke Cage', 'The Punisher']),
  (13, 'Best Thor movie?', array['Thor', 'The Dark World', 'Ragnarok', 'Love and Thunder']),
  (14, 'Hulk or Thor in a fight?', array['Hulk', 'Thor']),
  (15, 'Favorite Fantastic Four member?', array['Reed Richards', 'Sue Storm', 'Johnny Storm', 'Ben Grimm']),
  (16, 'Best animated Marvel series?', array['X-Men: The Animated Series', 'Spider-Man: The Animated Series', 'What If...?', 'X-Men ''97']),
  (17, 'Where would you live?', array['Avengers Tower', 'The Sanctum Sanctorum', 'Wakanda', 'Knowhere']),
  (18, 'Best sidekick?', array['Bucky', 'Wong', 'Ned', 'Rhodey']),
  (19, 'Best Captain America movie?', array['The First Avenger', 'The Winter Soldier', 'Civil War', 'Brave New World']),
  (20, 'Would you take the Super-Soldier Serum?', array['Yes', 'No']),
  (21, 'Funniest Avenger?', array['Thor', 'Ant-Man', 'Spider-Man', 'Rocket']),
  (22, 'Favorite era of comics?', array['Golden Age', 'Silver Age', 'Bronze Age', 'Modern Age']),
  (23, 'Best team?', array['The Avengers', 'Guardians of the Galaxy', 'Fantastic Four', 'X-Men']),
  (24, 'Best hero entrance?', array['Thor in Wakanda', 'Cap lifting Mjolnir', 'Spider-Man in Civil War', 'The portals in Endgame']),
  (25, 'Which power would you pick?', array['Flight', 'Super-strength', 'Healing factor', 'Spider-sense']),
  (26, 'Best Phase?', array['Phase One', 'Phase Two', 'Phase Three', 'Phase Four or later']),
  (27, 'Best Spider-Man villain?', array['Green Goblin', 'Doctor Octopus', 'Vulture', 'Mysterio']),
  (28, 'Who would you want on your group project?', array['Shuri', 'Tony Stark', 'Bruce Banner', 'Peter Parker']),
  (29, 'Best movie score moment?', array['The Avengers theme', 'Wakanda', 'Portals in Endgame', 'Immigrant Song in Ragnarok']),
  (30, 'How many MCU movies have you seen?', array['Under 10', '10 to 20', '21 to 30', 'All of them'])
) as t(n, q, o);

-- 8. Marvel Twins (also in supabase/twins.sql).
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
