# Cloudflare Workers

The Next.js app is at the repository root. The production Worker is live at [vulestill.com](https://vulestill.com), [www.vulestill.com](https://www.vulestill.com) and [workers.dev](https://vule-still.sekosansebastijan.workers.dev).

## Current release — 3 December 2026

Direct Wrangler deployment succeeded with production build values and the same two publishable runtime bindings. Initial custom-domain version: `b4775e31-4e88-47be-974c-6d9a1bb2b816`; startup 187 ms, bundle gzip 1902.67 KiB. The first verified Git Build then deployed `5a99737c-e9c7-4fc0-91df-841388e7d346` at 100% traffic. Wrangler OAuth credentials use the encrypted config/Windows Credential Manager, not plaintext. Ignored `.wrangler/deploy-production.json` holds the local deployment configuration; it contains no owner password or administrative Supabase key.

The two apex GoDaddy parking A records (`15.197.148.33`, `3.33.130.190`) and the old `www` CNAME were removed with explicit user approval. Worker custom domains replaced them; `_domainconnect` and `_dmarc` were preserved. No SSL protection was reduced. Apex HTTPS/public pages/catalogue/login passed ordinary fetch checks. Public DNS resolves `www`; its homepage, owner login and catalogue return 200 with valid TLS using the public DNS answers. The workstation resolver initially retained a negative `www` cache after record replacement.

Hosted Workers/browser checks passed: public catalogue, anonymous contact entry, profile save, appointments, guest owner-page denial, real production owner sign-in, schedule/template access and the owner password-change screen. The user manually created the production account `ungurvukasin25@gmail.com` through Supabase; guarded bootstrap assigned singleton membership to `04885a96-877f-4ce8-85f0-714f63f1cbb7`. The original production account/profile is preserved. No password was written to a file, shell argument or Git. The chosen password was not changed during verification; SMTP remains disabled by user choice.

With separate user approval, one 20-minute Neuzina shift on 4 December 2026 was published briefly for a real public-API booking/cancellation test. Availability, creation, appointments and cancellation returned 200; the guest owner API returned 403. Reservation `5f25b10f-0d31-4b6a-8f23-66da3c316f39` is cancelled and retained as audit history. The temporary shift was removed through normal owner save/publication RPCs; week `2026-11-30` has empty draft/published arrays, revisions 2/2 and gap 0. Final readback: zero active reservations, three clearly marked anonymous smoke accounts, the original account plus the real owner. Two early fixture guards stopped before schedule/booking mutations; no real schedule was overwritten. The user saved five template entries during deployment; these were retained. Actual bookable working hours still need to be entered/published by the owner.

The initial release used local build/CLI deployment. With explicit user approval, the existing Worker is now connected to `Sebastijan-S/vule-still`, branch `main`, using the dedicated `vule-still-build` token. The commands/root below, Node 24 and both production publishable build variables were saved and read back independently from runtime variables. The old Create app form was replaced with the existing Worker's dashboard; no second Worker was created. Git Build `9051e002-cb6a-4440-905b-8b761737ec39` on commit `3fdc76d` passed all stages in 3m48s (including 2m31s initialization), using Node 24.23.0 and a clean npm install/audit with zero vulnerabilities. The dashboard confirmed Ready/100% and Wrangler readback confirmed the version. Post-build apex/public catalogue/login and www TLS/200 smoke checks passed again. No application changes followed those checks.

## Git build settings

| Setting | Value |
| --- | --- |
| Repository | `Sebastijan-S/vule-still` |
| Publishing branch | `main` |
| Root directory | Leave empty (repository root) |
| Project / Worker name | `vule-still` |
| Build command | `npm run build:cloudflare` |
| Deploy command | `npm run deploy:cloudflare` |
| Preview command | `npm run upload:cloudflare` |
| Build variable `NODE_VERSION` | `24` |

These commands use the root `package.json`; no subfolder setting is needed. The deploy/upload wrappers retain dashboard runtime variables with `--keep-vars`. Preview upload creates a version without promoting it to production; local preview uses `npm run preview:cloudflare` instead. Source assets, reference screenshots, local tools, generated output and environment files stay local and are excluded from Git. Runtime assets remain tracked in `public/`, and source, tests, schema migrations and documentation remain tracked.

Both **build variables** and **Worker runtime variables** need `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for the same chosen backend. Build variables are not automatically available to incoming Worker requests. Use only the publishable key, never an administrative/service-role key. A backend change requires a new build because the browser values are inlined. Do not copy local environment files or passwords into Git.

## Production authentication

The production backend `usokysukvtgtvrtxnjai` enables existing-owner email/password sign-in and the database session-access/activity checks without either temporary test flag. `/prijava` remains the contact-only guest entrance. Production password signup is rejected, including forged owner forms; owner authorization still requires a verified, non-anonymous Auth account and the singleton `admin_memberships` row. Password changes recheck the current password and membership.

`VULE_AUTH_MODE=password-test` and `VULE_PHASE3_ACCESS=1` remain restricted to the test hostname and must not be set on production. `supabase/scripts/bootstrap_admin.sql` now targets `ungurvukasin25@gmail.com`, requires a confirmed non-anonymous Auth account and refuses to replace another administrator. It never creates users or changes confirmation status.

## Activation still required

The production schema/catalogue are installed as `20261203185543_production_booking_guest_owner`; see [deployment evidence](supabase/DEPLOYMENT.md). Anonymous sign-ins are enabled, global email confirmation remains required, and no test-project data or assumed schedule was copied. The existing production account/profile is preserved. The user explicitly chose no SMTP: password changes after login work without email, while email recovery is unavailable. Owner account/membership activation is complete through privileged manual provisioning, not mailbox verification by email. Publication of real working hours remains an owner decision.

After the chosen backend and runtime variables are ready, deploy first to the Worker preview address and verify public catalogue, sign-in, authorization, reservations, cancellation and administration. Only then connect `vulestill.com` and `www.vulestill.com` as custom domains, resolving the imported GoDaddy parking records during that step. No custom-domain routes are hardcoded in this candidate.

## Local verification

```powershell
node --env-file=.env.test.local scripts/cloudflare.mjs build
node --env-file=.env.test.local scripts/cloudflare.mjs preview --port 3101 --var NEXTJS_ENV:test
```

`NEXTJS_ENV=test` selects the bundled local test environment; it is not a production setting. Keep `.dev.vars*`, `.open-next/` and `.wrangler/` ignored. OpenNext's Windows support and Node middleware support have limitations, so deployment still needs a remote smoke test even after local success.

The Workers target disables Next Cache Components/Partial Prefetching and uses fresh SSR without R2/D1 cache resources. The ordinary Next target retains its existing configuration. On 3 December 2026, the Workers build and local Workers login passed, along with six Chrome checks of administration, responsive week selection, confirmed counts and intercepted template save/conflict behavior. Those intercepted checks do not claim a live reservation or schedule mutation in Workers. The dry-run Worker is 9,273,892 bytes, gzip 1,948,080 bytes; these measurements do not establish hosted CPU usage or startup limits.

References: [Cloudflare build configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [OpenNext setup](https://opennext.js.org/cloudflare/get-started), [OpenNext environment variables](https://opennext.js.org/cloudflare/howtos/env-vars).

The ordinary test build/TypeScript and final ESLint/diff checks also pass. Generated OpenNext/Wrangler output is excluded from ESLint as well as Git; the first lint attempt exhausted memory while scanning generated bundles, before those ignores were added. Temporary Workers port 3101 was stopped after verification; regular preview 3100 still returned HTTP 200.

After moving the application to the repository root, both builds/TypeScript, ESLint, 30 local checks and 18 Chrome checks (12 public/navigation, 6 administration) passed again. These checks used the rebuilt ordinary Next server on 3100; the Workers runtime evidence above was collected before relocation, and the Workers bundle was successfully rebuilt after relocation.
