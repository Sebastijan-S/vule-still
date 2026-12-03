import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
assert.equal(new URL(url).hostname, "xfbjgxtgvlyndonhlupm.supabase.co");
const origin = "http://127.0.0.1:3100", path = "/administrator/lozinka";
const fixture = JSON.parse(await readFile(new URL("../.env.phase6-state.local", import.meta.url), "utf8"));
assert.match(fixture.owner.email, /^vule-phase6-owner-.+@example\.invalid$/);
const cookies = new Map();
const header = () => [...cookies].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join("; ");
const db = createServerClient(url, key, { cookies: {
  getAll: () => [...cookies].map(([name, value]) => ({ name, value })),
  setAll: values => values.forEach(({ name, value }) => cookies.set(name, value)),
} });
const temporary = `Check-${randomUUID()}`;
let changed = false;
const decode = value => value.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

async function form() {
  const response = await fetch(origin + path, { headers: { cookie: header() } });
  const html = await response.text();
  const match = html.match(/<form\b[^>]*class="profile-form"[^>]*>([\s\S]*?)<\/form>/);
  assert.ok(match, "Owner password form must render");
  const body = new FormData();
  for (const [input] of match[1].matchAll(/<input\b[^>]*>/g)) {
    if (!input.includes('type="hidden"')) continue;
    const name = input.match(/name="([^"]+)"/)?.[1];
    if (name) body.append(decode(name), decode(input.match(/value="([^"]*)"/)?.[1] ?? ""));
  }
  return body;
}
async function submit(body, current, password, confirmation = password, cookie = header()) {
  const updateCookies = cookie === header();
  body.set("current_password", current); body.set("new_password", password); body.set("confirm_password", confirmation);
  const response = await fetch(origin + path, { method: "POST", headers: { origin, cookie }, body });
  for (const entry of updateCookies ? response.headers.getSetCookie() : []) {
    const pair = entry.split(";", 1)[0], index = pair.indexOf("=");
    cookies.set(pair.slice(0, index), decodeURIComponent(pair.slice(index + 1)));
  }
  return response.text();
}
async function accepts(password) {
  const check = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const result = await check.auth.signInWithPassword({ email: fixture.owner.email, password });
  if (!result.error) await check.auth.signOut({ scope: "local" });
  return !result.error;
}

try {
  assert.equal((await db.auth.signInWithPassword(fixture.owner)).error, null);
  assert.equal((await db.rpc("ensure_session_access")).data, true);
  const membership = await db.from("admin_memberships").select("user_id").eq("user_id", (await db.auth.getUser()).data.user.id).maybeSingle();
  assert.ok(membership.data, "Requires a disposable synthetic administrator; never reassign a real owner just to run this check.");
  const denied = await submit(await form(), fixture.owner.password, temporary, temporary, "");
  assert.ok(!denied.includes("Lozinka je promenjena."), "Anonymous action cannot change password");
  assert.ok(await accepts(fixture.owner.password));

  const customer = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const customerLogin = await customer.auth.signInWithPassword(fixture.customer);
  assert.equal(customerLogin.error, null);
  const customerCookies = new Map();
  const customerSsr = createServerClient(url, key, { cookies: { getAll: () => [...customerCookies].map(([name,value]) => ({name,value})), setAll: values => values.forEach(({name,value}) => customerCookies.set(name,value)) } });
  await customerSsr.auth.setSession(customerLogin.data.session);
  assert.equal((await customerSsr.rpc("ensure_session_access")).data, true);
  const customerHeader = [...customerCookies].map(([name,value]) => `${name}=${encodeURIComponent(value)}`).join("; ");
  const customerDenied = await submit(await form(), fixture.customer.password, temporary, temporary, customerHeader);
  assert.ok(customerDenied.includes("Administracija je dostupna samo vlasniku.") || customerDenied.includes("Promena administratorske lozinke nije dostupna ovom nalogu."), `Customer denied, received headings: ${[...customerDenied.matchAll(/<h[12][^>]*>(.*?)<\/h[12]>/g)].map(match => match[1].replace(/<[^>]*>/g, ""))}`);
  await customer.auth.signOut({ scope: "local" });

  assert.ok((await submit(await form(), fixture.owner.password, temporary, temporary + "x")).includes("Lozinke se ne podudaraju."));
  assert.ok((await submit(await form(), fixture.owner.password, "short")).includes("Nova lozinka treba da ima od 8 do 128 znakova."));
  assert.ok((await submit(await form(), "Wrong-" + randomUUID(), temporary)).includes("Trenutna lozinka nije ispravna."));
  const saved = await submit(await form(), fixture.owner.password, temporary);
  assert.ok(saved.includes("Lozinka je promenjena."), "Password change must succeed");
  changed = true;
  assert.ok(await accepts(temporary), "New password must sign in");
  assert.ok(!await accepts(fixture.owner.password), "Old password must stop working");
  assert.ok((await submit(await form(), temporary, fixture.owner.password)).includes("Lozinka je promenjena."));
  changed = false;
  assert.ok(await accepts(fixture.owner.password), "Fixture password must be restored");
  console.log("PASS: anonymous/customer denial, confirmation/length validation, wrong-current rejection, password change, new login, old rejection and restored test credential.");
} finally {
  if (changed) {
    const cleanup = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    assert.equal((await cleanup.auth.signInWithPassword({ email: fixture.owner.email, password: temporary })).error, null, "Cleanup sign-in");
    assert.equal((await cleanup.auth.updateUser({ password: fixture.owner.password })).error, null, "Restore test credential");
    await cleanup.auth.signOut({ scope: "local" });
  }
  await db.auth.signOut({ scope: "local" });
}
