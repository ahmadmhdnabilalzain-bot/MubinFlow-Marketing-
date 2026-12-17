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


# w-broker-screens: real screens of MubinFlow - Insurance Brokers

Read LEDGER 4ih, 4is, 4kx and lab/client-zero (the 25 Marketing
screens and how they were taken: inventory.json, sizes, the Example
mark, no invented clients or results).

## Goal

The family site must show the live Insurance Brokers product as well
as Marketing has been shown. Today there are only three thin demo
crops. Take a full set from the real product.

The product lives in the platform repository
ahmadmhdnabilalzain-bot/MubinFlow (public). Attach it with the
add_repo tool (read access) and clone it beside this one. Read its
README and docs/broker/ to learn how to run the web app locally with
demo or seed data (apps/web, its e2e setup is a good guide). Run it
in this container. Never use a real broker's data; use the seed or a
made-up broker, with names that are plainly examples.

Capture, desktop 1440 wide and phone 390 wide, the screens a broker
buys for: client records, a client's policies, renewals due,
quotations (a comparison being built), claims, the dashboard or home,
and any reminder or task list. About 10 to 14 screens. Use
tools/capture.mjs or Playwright directly. Each screen carries a
visible "Example" mark like the Marketing set. Check every picture
yourself: no real names, emails, phone numbers, licence numbers or
figures that look real.

## Output

- lab/client-zero/tree/.../product-screens-broker/ next to the
  Marketing screens (find the exact folder), with the same file
  naming, plus an inventory JSON in the same shape as the Marketing
  inventory, tagged product "insurance-brokers".
- lab/w-broker-screens/README.md: how the app was run (commands),
  which data was used, what each screen shows.
- If the app cannot be run here (missing services, secrets), say
  exactly what is missing; do not fake or draw screens.

Do not edit the platform repository and do not push to it. Not
yours: council code, strategy, floor files.

Budget: no cap (LEDGER 4md); no paid calls expected.
