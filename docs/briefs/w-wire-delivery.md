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


# Unit: wire the delivery end, so nothing is built but uncalled

## Why
Read LEDGER 4lo, 4lt, 4lv. The chart's new probes (claude/w-chart-
truth) found code that exists and is tested but that nothing calls:
`marketingRecordHosting`, `marketingAskAdjustment`,
`marketingFinalApproval`, `marketingFileLiveCheck`
(packages/marketing/src/marketing/services/job-launch.ts), the
site-deploy live check, and `marketingOrderPay` (billing-order.ts):
the host does not build the job's `orders` list from the sign-up book
when it asks the engine whether the build may start. A function that
nothing calls does not happen for a client.

## Do
1. Host wiring (apps/web server actions and pages, en + ar): after the
   client's pick and motion choice, the client is asked for payment of
   THIS order (link to the existing pay page with the order id); the
   engine's build gate gets `order` and `orders` built from the
   sign-up book (packages/signup), so a paid order releases its build
   and no other.
2. After the build: the hosting question in the client's job page
   (Cloudflare, a UAE registrar, GoDaddy, other, none yet with the
   steps to buy) -> `marketingRecordHosting`; adjustments the client
   asks for -> `marketingAskAdjustment` (one patch round each, through
   the existing step loop); the client's final approval ->
   `marketingFinalApproval`; after deploy, the live check ->
   `marketingFileLiveCheck` (calls site-deploy's live check on the
   real address). website-launch stays refused until all three
   records exist (it already needs them; prove it end to end).
3. tools/visual-flow.mjs: the same steps on the command line
   (`hosting`, `adjust`, `approve`, `live-check`) for our own site,
   each calling the same functions (no second copy of the logic).
4. Out of scope: the intake chat files (packages/marketing intake*,
   packages/runner/src/intake-agents.ts, apps/web client chat);
   flow-map files; council files; pack text.

## Proofs
Planted faults: build released by another order's payment; launch
with no live check; hosting skipped; an adjustment not recorded.

## Live run
One fictional client end to end in a local store with the web app's
server actions (no real payment, no real deploy): order unpaid ->
build refused; paid -> build; hosting "none yet" -> steps shown;
hosting Cloudflare recorded; one adjustment; final approval; the live
check against a real public UAE site address standing in for the
deployed site (read only). File every step's output in
`lab/w-wire-delivery/`. Cap 0 USD.
