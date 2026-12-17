ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 4 hours.

Read LEDGER 4lm, 4lo, 4lc, 4kg, 4fq, 4kl first. The ledger is what
the owner wants; your job is to make the code do it. Agents decide
content; code enforces order and gates. Every rule you add has a
test that fails when the rule breaks: plant the fault, record the
failure, remove it, see it pass. File proofs and a live run (real
tool, realistic case, same day) in `lab/<branch-name>/`. Paid calls
only through `tools/lib/usage.mjs`, internal job, cap given below.
Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed (apps/web: add
`--exclude "tests/e2e/**"`), `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check` (fix: `npm run gen`),
`node tools/check-lines.mjs`, validate-pack for any pack changed.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, tests and planted
faults, live run output path, cost, what is left.

# Unit: hosting, adjustments and live deploy (4lo, after payment)

## Done when
1. During the build the agency asks where the site is hosted
   (Cloudflare, a UAE registrar, GoDaddy, cPanel host, other) and
   records host, registrar and DNS holder on the job (contract field,
   test).
2. For each answer the code picks a connect path from
   `packages/site-deploy` (adapters cloudflare, cpanel, netlify, sftp,
   vercel, wordpress; `registrar.ts`, `dns.ts`, `cloudflare-dns.ts`)
   and asks the client only for what that path needs, through the
   secure credential route already used by site-deploy (read
   `credential.ts`); add a GoDaddy DNS provider beside cloudflare-dns
   (official API, test with a fake HTTP). Unknown host: the fallback
   is DNS records the client or we set, with a check that they
   resolve.
3. Adjustments: after the build the client asks for minor changes;
   each round is recorded (request, change, done) and the final
   version needs the client's recorded approval.
4. Deploy is a gate: `website-launch` cannot close until the site is
   live on the client's domain (golive check passes: HTTPS answers,
   DNS points at the host, the built pages served). Handing over
   files alone cannot close the job (test).
5. Lifecycle: you may edit `org/lifecycle/execution.json` only for
   website-launch's needs (hosting record, final approval, live
   check). Another worker will add payment before website-build
   there later; do not touch website-build's needs.

## Live run
Deploy a small built test site to a real host we control without
spend (Cloudflare Pages via the existing adapter if a token is
reachable through the proxy; otherwise a local stand-in server with
real DNS-free checks, and say so). No client domain is touched.
