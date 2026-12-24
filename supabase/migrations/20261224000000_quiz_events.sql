-- Anonymous quiz events. Everything lives in its own `quiz` schema, which the
-- public API doesn't expose. The two functions below are the only way in, and
-- only the quiz-stats edge function (service role) may call them.
create schema if not exists quiz;
revoke all on schema quiz from public;

create table quiz.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null check (event in ('view', 'start', 'answer', 'finish', 'share', 'retake')),
  visit_id uuid not null,            -- random per page load, never tied to a person
  play_number smallint,              -- 1 for the first quiz of a visit, 2 after a retake
  question_number smallint,
  question_text text,                -- full wording, so rows still make sense after the quiz changes
  answer_letter text,
  answer_text text,
  answer_reindeer text,
  seconds numeric(9, 1),             -- on this question for answers, on the whole quiz for finishes
  result text,
  runner_up text,
  detail text,                       -- landing page for views, platform for shares
  device text,
  source text                        -- referring site, 'direct' when unknown
);
alter table quiz.events enable row level security;
create index events_play on quiz.events (visit_id, play_number);
create index events_created_at on quiz.events (created_at);

create table quiz.settings (
  only_row boolean primary key default true check (only_row),
  stats_key_hash text not null       -- sha256 of the key in the private stats link
);
alter table quiz.settings enable row level security;

create function public.quiz_log_event(e jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into quiz.events (
    event, visit_id, play_number, question_number, question_text, answer_letter,
    answer_text, answer_reindeer, seconds, result, runner_up, detail, device, source
  ) values (
    e->>'event', (e->>'visit_id')::uuid, (e->>'play_number')::smallint,
    (e->>'question_number')::smallint, left(e->>'question_text', 300), left(e->>'answer_letter', 2),
    left(e->>'answer_text', 300), left(e->>'answer_reindeer', 20),
    case when e ? 'seconds' then least(greatest((e->>'seconds')::numeric, 0), 86400) end, left(e->>'result', 20),
    left(e->>'runner_up', 20), left(e->>'detail', 60), left(e->>'device', 20), left(e->>'source', 100)
  );
$$;

create function public.quiz_get_stats(stats_key text, tz text default 'UTC') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from quiz.settings
    where stats_key_hash = encode(sha256(convert_to(stats_key, 'UTF8')), 'hex')
  ) then
    return null;
  end if;

  return (
    with ev as (select * from quiz.events),
    plays as (
      select visit_id, play_number,
        min(created_at) filter (where event = 'start') as started_at,
        bool_or(event = 'finish') as finished,
        coalesce(max(question_number) filter (where event = 'answer'), 0) as last_answered
      from ev where play_number is not null and event in ('start', 'answer', 'finish')
      group by 1, 2
    ),
    answers as (
      select question_text, question_number, answer_text, answer_reindeer, seconds, id
      from ev where event = 'answer'
    ),
    questions as (
      select question_text,
        (array_agg(question_number order by id desc))[1] as number,
        max(id) as last_id, count(*) as answered,
        percentile_cont(0.5) within group (order by seconds) as median_seconds
      from answers group by 1
    ),
    options as (
      select question_text, answer_text,
        (array_agg(answer_reindeer order by id desc))[1] as reindeer, count(*) as picks
      from answers group by 1, 2
    )
    select jsonb_build_object(
      'visits', (select count(distinct visit_id) from ev where event = 'view'),
      'starts', (select count(*) from plays where started_at is not null),
      'finishes', (select count(*) from ev where event = 'finish'),
      'retakes', (select count(*) from ev where event = 'retake'),
      'shares', (select count(*) from ev where event = 'share'),
      'median_seconds', (select percentile_cont(0.5) within group (order by seconds) from ev where event = 'finish'),
      'results', (select coalesce(jsonb_object_agg(result, n), '{}') from (select result, count(*) n from ev where event = 'finish' group by 1) x),
      'runner_ups', (select coalesce(jsonb_object_agg(runner_up, n), '{}') from (select runner_up, count(*) n from ev where event = 'finish' group by 1) x),
      'shared_results', (select coalesce(jsonb_object_agg(result, n), '{}') from (select result, count(*) n from ev where event = 'share' group by 1) x),
      'platforms', (select coalesce(jsonb_object_agg(detail, n), '{}') from (select detail, count(*) n from ev where event = 'share' group by 1) x),
      'devices', (select coalesce(jsonb_object_agg(device, n), '{}') from (select device, count(*) n from ev where event = 'view' group by 1) x),
      'sources', (select coalesce(jsonb_object_agg(source, n), '{}') from (select source, count(*) n from ev where event = 'view' group by 1 order by 2 desc limit 12) x),
      'landings', (select coalesce(jsonb_object_agg(detail, n), '{}') from (select detail, count(*) n from ev where event = 'view' group by 1 order by 2 desc limit 12) x),
      'days', (select coalesce(jsonb_object_agg(day, n), '{}') from (select (created_at at time zone tz)::date::text as day, count(*) n from ev where event = 'finish' group by 1) x),
      -- A play counts as quit once it has sat unfinished for half an hour
      'quits', (select coalesce(jsonb_object_agg(q, n), '{}') from (
        select last_answered + 1 as q, count(*) n from plays
        where started_at < now() - interval '30 minutes' and not finished group by 1) x),
      'questions', (select coalesce(jsonb_agg(jsonb_build_object(
          'number', q.number, 'text', q.question_text, 'last_id', q.last_id,
          'answered', q.answered, 'median_seconds', q.median_seconds,
          'options', (select jsonb_agg(jsonb_build_object('text', o.answer_text, 'reindeer', o.reindeer, 'picks', o.picks) order by o.picks desc, o.answer_text)
                      from options o where o.question_text = q.question_text)
        ) order by q.number, q.last_id desc), '[]') from questions q)
    )
  );
end;
$$;

revoke all on function public.quiz_log_event(jsonb) from public, anon, authenticated;
revoke all on function public.quiz_get_stats(text, text) from public, anon, authenticated;
grant execute on function public.quiz_log_event(jsonb) to service_role;
grant execute on function public.quiz_get_stats(text, text) to service_role;
