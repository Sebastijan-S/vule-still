import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { calculateAvailability } from "../../src/lib/availability.ts";

const db = await PGlite.create();
const owner = "93000000-0000-4000-8000-000000000001", customer = "93000000-0000-4000-8000-000000000002";
let passed = 0;
const check = async (name, fn) => { await fn(); console.log(`ok ${++passed} - ${name}`); };
const rpc = async (name, args = []) => (await db.query(`select public.${name}(${args.map((_, i) => `$${i + 1}`).join(",")}) result`, args)).rows[0].result;
async function as(user, fn) {
  await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify({ sub: user, session_id: user.replace("93000000", "94000000"), role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); }
}
try {
  await db.exec(await readFile(new URL("./auth-fixture.sql", import.meta.url), "utf8"));
  const directory = new URL("../migrations/", import.meta.url);
  const files = (await readdir(directory)).filter(name => name.endsWith(".sql")).sort();
  const migration = files.find(name => name.endsWith("_remove_automatic_location_gap.sql"));
  assert.ok(migration);
  for (const file of files.filter(name => name < migration)) await db.exec(await readFile(new URL(file, directory), "utf8"));
  await db.exec("update public.locations set booking_enabled=true");
  for (const user of [owner, customer]) {
    await db.query("insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())", [user, `${user}@example.invalid`]);
    await db.query("insert into auth.sessions(id,user_id) values($1,$2)", [user.replace("93000000", "94000000"), user]);
    await as(user, () => rpc("ensure_session_access"));
  }
  await db.query("insert into public.admin_memberships(user_id) values($1)", [owner]);
  await db.query("update public.profiles set first_name='Test',last_name='Gap',phone='+381641234567' where id=$1", [customer]);
  const { day, week } = (await db.query("with d as (select (now() at time zone 'Europe/Belgrade')::date+1 as day) select day::text,date_trunc('week',day)::date::text week from d")).rows[0];
  const locations = (await db.query("select id,slug from public.locations")).rows;
  const zr = locations.find(row => row.slug === "zrenjanin").id, ne = locations.find(row => row.slug === "neuzin").id;
  const service = (await db.query("select * from public.services where is_active and duration_minutes=20 order by sort_order limit 1")).rows[0];
  const at = async time => (await db.query("select ($1::date+$2::time) at time zone 'Europe/Belgrade' t", [day, time])).rows[0].t.toISOString();
  const entries = [
    { date: day, location_id: zr, start_minute: 540, end_minute: 600, breaks: [] },
    { date: day, location_id: ne, start_minute: 660, end_minute: 780, breaks: [] },
  ];
  await as(owner, async () => {
    await rpc("prepare_schedule_week", [week]);
    await rpc("save_schedule_draft", [week, 0, JSON.stringify(entries), 60]);
    await rpc("publish_schedule_week", [week, 1]);
  });
  const oldVisit = await as(customer, async () => rpc("confirm_reservation", ["95000000-0000-4000-8000-000000000001", zr, service.id, await at("09:40"), 1, null]));
  const before = (await db.query("select jsonb_agg(to_jsonb(r) order by id) records from public.reservations r")).rows[0].records;
  const oldWeek = await as(owner, () => rpc("get_owner_schedule", [week]));
  const template = (await db.query("select jsonb_agg(to_jsonb(t) order by weekday,location_id) entries from public.schedule_templates t")).rows[0].entries;
  await db.exec(await readFile(new URL(migration, directory), "utf8"));

  await check("migration preserves every existing reservation and shift while invalidating stale revisions", async () => {
    assert.deepEqual((await db.query("select jsonb_agg(to_jsonb(r) order by id) records from public.reservations r")).rows[0].records, before);
    const next = await as(owner, () => rpc("get_owner_schedule", [week]));
    assert.deepEqual(next.draft, oldWeek.draft); assert.deepEqual(next.published, oldWeek.published);
    assert.equal(next.draft_revision, oldWeek.draft_revision + 1); assert.equal(next.published_revision, oldWeek.published_revision + 1);
    assert.equal(next.travel_gap_minutes, 0); assert.equal(next.published_gap_minutes, 0);
    assert.deepEqual((await db.query("select jsonb_agg(to_jsonb(t) order by weekday,location_id) entries from public.schedule_templates t")).rows[0].entries, template);
  });
  let revision;
  await check("touching shifts at different locations save and publish even with a legacy positive gap argument", async () => {
    entries[1].start_minute = 600;
    await as(owner, async () => {
      revision = await rpc("save_schedule_draft", [week, 2, JSON.stringify(entries), 60]);
      await assert.rejects(rpc("save_schedule_draft", [week, 1, JSON.stringify(entries), 60]));
      await rpc("publish_schedule_week", [week, revision]);
      assert.equal((await rpc("get_owner_schedule", [week])).travel_gap_minutes, 0);
    });
  });
  await check("availability and customer confirmation allow the exact end of a visit at another location", async () => {
    const context = await rpc("availability_context", [day, ne, service.id]);
    assert.ok(calculateAvailability(day, ne, context).slots.some(slot => slot.local_start === "10:00"));
    const visit = await as(customer, async () => rpc("confirm_reservation", ["95000000-0000-4000-8000-000000000002", ne, service.id, await at("10:00"), revision, null]));
    assert.notEqual(visit.id, oldVisit.id);
    await as(customer, async () => assert.rejects(rpc("confirm_reservation", ["95000000-0000-4000-8000-000000000003", ne, service.id, await at("10:00"), revision, null]), /SLOT_TAKEN/));
  });
  await check("manual booking uses the same zero-buffer rule and real overlaps remain rejected", async () => {
    await as(owner, async () => {
      const visit = await rpc("owner_create_reservation", ["95000000-0000-4000-8000-000000000004", ne, service.id, await at("10:20"), revision, "Test manual", service.name, 20, null]);
      assert.ok(visit.id);
      const overlap = structuredClone(entries); overlap[1].start_minute = 590;
      await assert.rejects(rpc("save_schedule_draft", [week, 3, JSON.stringify(overlap), 0]));
    });
  });
  await check("template cannot re-enable an automatic buffer and fresh weeks use zero", async () => {
    await as(owner, async () => {
      const current = await rpc("get_owner_schedule_template");
      const saved = await rpc("save_owner_schedule_template", [current.revision, JSON.stringify(current.entries), 120]);
      assert.equal(saved.travel_gap_minutes, 0);
      const nextWeek = (await db.query("select ($1::date+7)::text next", [week])).rows[0].next;
      assert.equal((await rpc("prepare_schedule_week", [nextWeek])).travel_gap_minutes, 0);
    });
  });
  console.log(JSON.stringify({ result: "PASS", checks: passed, scope: "isolated populated migration, customer/manual booking, overlap and template rules" }));
} finally { await db.close(); }
