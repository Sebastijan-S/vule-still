# Cloudflare Workers

The Next.js app is at the repository root. Cloudflare DNS is active for `vulestill.com`; the Worker and custom domains have not been deployed from this workspace.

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

`VULE_AUTH_MODE=password-test` and `VULE_PHASE3_ACCESS=1` remain restricted to the test hostname and must not be set on production. `supabase/scripts/bootstrap_admin.sql` now targets `ungurvukasin25@gmail.com`, requires a verified non-anonymous account and refuses to replace another administrator. Do not run it until the production account has completed verification.

## Activation still required

The production schema/catalogue are installed as `20261203185543_production_booking_guest_owner`; see [deployment evidence](supabase/DEPLOYMENT.md). Anonymous sign-ins are enabled, email confirmation remains required, and no test data or assumed schedule was copied. The existing production account/profile is preserved. The user explicitly chose no SMTP: password changes after login work without email, while email recovery is unavailable. The intended owner `ungurvukasin25@gmail.com` will be provisioned through the privileged Supabase administration flow; production account/membership activation remains pending.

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
