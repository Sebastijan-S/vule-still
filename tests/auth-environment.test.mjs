import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import { test } from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
const production = "https://usokysukvtgtvrtxnjai.supabase.co";
const testing = "https://xfbjgxtgvlyndonhlupm.supabase.co";

// Run the real server modules with isolated environment and provider mocks.
// No cloud users, email, passwords or database rows are created by this suite.
function load(path, env, mocks = {}) {
  const source = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, process: { env }, URL, console,
    require: name => name === "server-only" ? {} : name in mocks ? mocks[name] : require(name),
  });
  return exports;
}

test("production owner passwords work without enabling test signup or test flags", () => {
  const mode = load("src/lib/auth/mode.ts", { NEXT_PUBLIC_SUPABASE_URL: production });
  assert.equal(mode.ownerPasswordEnabled(), true);
  assert.equal(mode.passwordTestMode(), false);
  const unknown = load("src/lib/auth/mode.ts", { NEXT_PUBLIC_SUPABASE_URL: "https://other.supabase.co" });
  assert.equal(unknown.ownerPasswordEnabled(), false);
  const temporary = load("src/lib/auth/mode.ts", { NEXT_PUBLIC_SUPABASE_URL: testing, VULE_AUTH_MODE: "password-test" });
  assert.equal(temporary.passwordTestMode(), true);
  const invalid = load("src/lib/auth/mode.ts", { NEXT_PUBLIC_SUPABASE_URL: production, VULE_AUTH_MODE: "password-test" });
  assert.throws(() => invalid.ownerPasswordEnabled(), /restricted/);
});

test("production session access calls the provider and fails closed", async () => {
  let answer = { data: true, error: null };
  const calls = [];
  const activity = load("src/lib/auth/activity.ts", { NEXT_PUBLIC_SUPABASE_URL: production }, {
    "@/lib/supabase/server": { createClient: async () => ({ rpc: async name => { calls.push(name); return answer; } }) },
  });
  assert.equal(activity.sessionAccessEnabled(), true);
  assert.equal(await activity.ensureSessionAccess(), true);
  answer = { data: false, error: null };
  assert.equal(await activity.ensureSessionAccess(), false);
  answer = { data: null, error: { message: "unavailable" } };
  await assert.rejects(activity.ensureSessionAccess(), /Provera pristupa/);
  await assert.rejects(activity.recordUserActivity(), /Beleženje aktivnosti/);
  assert.deepEqual(calls, ["ensure_session_access", "ensure_session_access", "ensure_session_access", "record_user_activity"]);
});

test("production rejects forged signup and non-owner password entry before Auth calls", async () => {
  const env = { NEXT_PUBLIC_SUPABASE_URL: production };
  let authCalls = 0;
  const actions = load("src/app/(public)/prijava/password-actions.ts", env, {
    "next/cache": {}, "next/navigation": {},
    "@/lib/supabase/server": { createClient: () => { authCalls++; throw new Error("Unexpected Auth call"); } },
    "@/lib/supabase/environment": {},
    "@/lib/auth/mode": load("src/lib/auth/mode.ts", env),
    "@/lib/auth/activity": {}, "@/lib/auth/validation": { readText: value => typeof value === "string" ? value : "", normalizeEmail: value => value },
    "@/lib/auth/navigation": {}, "@/lib/auth/owner-paths": {},
  });
  for (const [intent, owner] of [["signup", "1"], ["signup", "0"], ["signin", "0"]]) {
    const fields = new Map([["email", "owner@example.invalid"], ["intent", intent], ["owner_entry", owner]]);
    assert.ok((await actions.authenticatePassword({}, fields)).error);
  }
  assert.equal(authCalls, 0);
});

test("production owner sign-in verifies email, session access and membership before navigation", async () => {
  const env = { NEXT_PUBLIC_SUPABASE_URL: production };
  let verified = false, allowed = true, owner = false, signouts = 0;
  const db = { auth: {
    signInWithPassword: async () => ({ data: { session: {}, user: { id: "owner-id", email_confirmed_at: verified ? "2026-12-03" : null } } }),
    signOut: async () => { signouts++; },
  }, from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }) };
  const actions = load("src/app/(public)/prijava/password-actions.ts", env, {
    "next/cache": { revalidatePath() {} }, "next/navigation": { redirect: path => { throw new Error(`REDIRECT:${path}`); } },
    "@/lib/supabase/server": { createClient: async () => db }, "@/lib/supabase/environment": {},
    "@/lib/auth/mode": load("src/lib/auth/mode.ts", env),
    "@/lib/auth/activity": { ensureSessionAccess: async () => allowed },
    "@/lib/auth/validation": { readText: value => typeof value === "string" ? value : "", normalizeEmail: value => value, profileComplete: () => false },
    "@/lib/auth/navigation": { accountReturnTo: async () => owner ? "/administracija" : "/moji-termini" },
    "@/lib/auth/owner-paths": { isOwnerDestination: value => value === "/administracija" },
  });
  const form = new Map([["email", "owner@example.invalid"], ["password", "synthetic-only"], ["owner_entry", "1"], ["intent", "signin"]]);
  assert.match((await actions.authenticatePassword({}, form)).error, /potvrdi imejl/);
  assert.equal(signouts, 1);
  verified = true; allowed = false;
  assert.match((await actions.authenticatePassword({}, form)).error, /istekao/);
  allowed = true;
  await assert.rejects(actions.authenticatePassword({}, form), /REDIRECT:\/administrator$/);
  owner = true;
  await assert.rejects(actions.authenticatePassword({}, form), /REDIRECT:\/administracija$/);
});
