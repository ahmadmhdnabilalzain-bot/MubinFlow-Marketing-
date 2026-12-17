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

# Unit: brand source on website jobs (LEDGER 4lu)

## Done when
1. Contract `packages/contract/src/marketing-brand-source.ts`:
   `MarketingBrandSource` = existing {logo file ref, colours (hex),
   fonts, tone notes, where each came from (client upload, current
   site), confirmedByClient} | none. Export a check helper.
2. Lifecycle (`org/lifecycle/production.json`): website-concept and
   website-concept-pictures no longer need `brand-guidelines` on a
   website job. Instead: brand source "existing" confirmed, or (when
   "none") the logo job delivered and approved (find the final logo
   artifact after logo-routes in production.json and its client
   approval). brand-guidelines stays required only when the order
   includes it. Engine tests: existing brand passes; none without an
   approved logo is refused; none with an approved logo passes.
3. Concept and design checks: every concept (tools/lib/concept-facts.mjs
   and the contract twin) and website-design must carry the recorded
   logo and include the brand colours in its palette; a concept that
   replaces them is refused ("an existing brand is kept"). Tests with
   planted faults.
4. A routing record: when the intake says "none", the job records a
   linked logo order and waits (test that the website job's next step
   is the logo job).
5. Intake: do NOT edit the intake-chat files (another worker is
   running live tests). Export the type and tell the lead the one
   field the signed intake must carry (`brandSource`).
6. Live run: visual-flow on temp copies: an existing-brand upgrade
   (brand taken from a real public UAE site's logo and colours), and a
   no-logo new business routed to the logo job then released. No paid
   call.

## Out of scope
runner, intake-chat, council, site-deploy, order-pay files.
