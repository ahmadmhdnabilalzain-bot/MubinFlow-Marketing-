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


# w-family-fit: concepts for a family site must fit the whole family

First merge origin/claude/w-council (b1cb569a1, not yet in
keen-hawking). Read LEDGER 4ih, 4is, 4it, 4lc, 4lo, 4mk, then
lab/w-council/runs/client-zero/five.md (on branch claude/w-council)
and lab/client-zero/work/marketing-strategy/plain-statements.md.

## The fault (found by the owner)

mubinflow.ae is the family page: every product under the brand
(4ih). The council's accepted five are built on MubinFlow - Marketing
alone: fixed AED prices, per-piece approval, a walk through the
agency's rooms. Insurance Brokers and the six coming products are
bolted on as a door or a list. Only "One licence, eight systems"
is built on the family. Three causes, all upstream of the council:

1. The strategy statements: S1 "What MubinFlow is" says MubinFlow -
   Marketing is a marketing service. Most statements are Marketing's.
2. The screens: all 25 product screens given to the council are
   Marketing's; Insurance Brokers has none.
3. The council's gates check that the five differ from each other,
   not that each fits the brief's scope.

Per 4it and 4lc: fix the flow and the agents' inputs, never patch
the five by hand.

## Goal 1: the strategy knows a family

Where the client brief lists more than one product (the intake's
product or service lines), the strategist's statement set must:
say what the family is (S1 names the family and every live product);
give each live product its own buyer, moment and reason; and say
what the coming products share without promising features (4is).
The code refuses a statement set whose S1 names one product while
the brief lists several, or that leaves a live product with no
statement. Test and planted fault each. Rerun the strategy step live
for our own site through the coded flow (the same commands the flow
uses; find them in tools/visual-flow.mjs and lab/client-zero), and
file the new plain-statements.md and its record.

## Goal 2: every live product has screens

The council's screen list must hold screens of every live product;
the code refuses a family brief where a live product has none.
Insurance Brokers screens: look for them in this repository (lab/,
docs/briefs/site-v3-client/, org/product.json) and in what the
council input can reach. If none exist and the platform repository
is not reachable from your session, stop this part and report it:
the lead will get them. Do not draw or fake screens.

## Goal 3: the council checks scope

In the distinctness judge's call (council-distinct.ts) or a sibling
check run in the same place, for a family brief the judge also
answers per concept: does its idea and message hold for every live
product, with room for the coming ones? A concept built on one
product's promise is dropped and retaken like a shared pair (same
round limit). The verdict is recorded in run.json. Tests and planted
faults: a one-product concept on a family brief is dropped; a
single-product brief is not affected.

## Live run

When the strategy rerun is filed and Goal 2 holds (or the lead sends
screens), rerun the own-site council on gemini-4-neon after merging
keen-hawking once the lead tells you the neon switch has landed.
Same commands as lab/w-council/README.md. File run.json and five.md
in lab/w-family-fit/. Show the five in the report.

Files: council-distinct.ts, council-run.ts, council prompts, the
strategy service and contract it uses, their tests, lab/w-family-fit.
Not yours: the floor files, chart, Stripe, domain-connect.

Budget: no cap (LEDGER 4md); internal job, metered; report the spend.
