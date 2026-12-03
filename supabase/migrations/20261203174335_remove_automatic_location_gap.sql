-- The owner now controls transitions through shift times, without an automatic
-- travel buffer. Preserve legacy RPC arguments/JSON columns as zero-valued
-- compatibility fields. Keep real overlap, session, revision and booking checks.
begin;

-- Same lock order as booking/publication: shared barber first, schedules second.
select app_private.lock_booking_resource();
lock table public.schedule_weeks, public.schedule_template_settings in share row exclusive mode;

-- Narrow replacements retain every installed authorization/validation clause
-- and function ACL. Abort on unexpected definitions instead of silently drifting.
do $$
declare definition text; original text; signature text;
begin
  definition := pg_get_functiondef('app_private.validate_schedule(date,jsonb,integer)'::regprocedure);
  original := 'gap_n := case when other_lo <> lo then p_gap else 0 end;';
  if position(original in definition)=0 then raise exception 'Unexpected schedule validator'; end if;
  execute replace(definition, original, 'gap_n := 0;');

  definition := pg_get_functiondef('public.save_owner_schedule_template(integer,jsonb,integer)'::regprocedure);
  original := 'travel_gap_minutes = p_gap';
  if position(original in definition)=0 then raise exception 'Unexpected template writer'; end if;
  execute replace(definition, original, 'travel_gap_minutes = 0');

  foreach signature in array array[
    'public.confirm_reservation(uuid,uuid,uuid,timestamptz,integer,text)',
    'app_private.assert_owner_slot(uuid,timestamptz,integer,integer,uuid)',
    'public.availability_context(date,uuid,uuid)',
    'public.owner_reservation_context(date,uuid,uuid)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    original := definition;
    definition := replace(definition, 'coalesce(busy.other_gap,60)', 'coalesce(busy.other_gap,0)');
    definition := replace(definition, 'coalesce(w.published_gap_minutes,60)', 'coalesce(w.published_gap_minutes,0)');
    definition := replace(definition, 'coalesce((week_data->>''travel_gap_minutes'')::integer,60)', 'coalesce((week_data->>''travel_gap_minutes'')::integer,0)');
    definition := replace(definition, 'coalesce((wk->>''travel_gap_minutes'')::integer,60)', 'coalesce((wk->>''travel_gap_minutes'')::integer,0)');
    if definition=original then raise exception 'Unexpected gap fallback in %', signature; end if;
    execute definition;
  end loop;
end $$;

-- Normalize writes from older clients too; never recreate a hidden buffer.
create or replace function app_private.check_schedule_week()
returns trigger language plpgsql set search_path='' as $$
begin
  new.travel_gap_minutes := 0;
  new.published_gap_minutes := case when new.published is null then null else 0 end;
  if not app_private.validate_schedule(new.week_start,new.draft,0)
    or (new.published is not null and not app_private.validate_schedule(new.week_start,new.published,0))
  then raise exception 'Invalid schedule' using errcode='22023'; end if;
  return new;
end $$;

create or replace function app_private.validate_published_neighbors(p_week date,p_entries jsonb,p_gap integer)
returns void language plpgsql set search_path='' as $$
declare a record; b record;
begin
  for a in select value as e from jsonb_array_elements(p_entries) loop
    -- Resolving boundaries still rejects nonexistent/ambiguous DST times.
    perform app_private.work_periods(p_entries,(a.e->>'date')::date,(a.e->>'location_id')::uuid);
    for b in select value as e from jsonb_array_elements(p_entries)
      union all select value from public.schedule_weeks w,
        lateral jsonb_array_elements(w.published) where w.week_start<>p_week and w.published is not null loop
      if a.e=b.e then continue; end if;
      if app_private.local_boundary((a.e->>'date')::date,(a.e->>'start_minute')::integer)
          < app_private.local_boundary((b.e->>'date')::date,(b.e->>'end_minute')::integer,true)
        and app_private.local_boundary((b.e->>'date')::date,(b.e->>'start_minute')::integer)
          < app_private.local_boundary((a.e->>'date')::date,(a.e->>'end_minute')::integer,true) then
        raise exception 'SCHEDULE_TRAVEL_CONFLICT' using errcode='22023';
      end if;
    end loop;
  end loop;
end $$;

alter table public.schedule_weeks alter column travel_gap_minutes set default 0;
alter table public.schedule_template_settings alter column travel_gap_minutes set default 0;
update public.schedule_weeks set travel_gap_minutes=0,
  published_gap_minutes=case when published is null then null else 0 end,
  draft_revision=draft_revision+1,
  published_revision=published_revision+case when published is null then 0 else 1 end
where travel_gap_minutes<>0 or coalesce(published_gap_minutes,0)<>0;
update public.schedule_template_settings set travel_gap_minutes=0,revision=revision+1
where singleton and travel_gap_minutes<>0;
alter table public.schedule_weeks add constraint schedule_weeks_no_location_gap
  check (travel_gap_minutes=0 and (published_gap_minutes is null or published_gap_minutes=0));
alter table public.schedule_template_settings add constraint schedule_template_no_location_gap
  check (travel_gap_minutes=0);

commit;
