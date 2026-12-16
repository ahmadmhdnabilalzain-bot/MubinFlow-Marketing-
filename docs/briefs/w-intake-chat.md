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

# Unit: intake chat with the website study (4lm steps 1-3)

## Done when
1. Sign-up lets the client pick the service "website" (packages/
   signup tiers/order), recorded on the order.
2. An intake chat: a conversation, not a form. A loop in
   packages/marketing (new files `services/intake-chat*.ts`, contract
   `marketing-intake-chat.ts`) where the client-onboarding agent asks
   one question at a time until a required-fields list for the
   website service is complete; the chat cannot hand over while any
   required field is empty (gate + test).
3. During the chat, when the client gives a website address, the
   existing site survey (`services/survey.ts`) runs and its findings
   become questions in the same chat. Required website-service
   answers include: keep or replace the existing text; who drafts the
   legal pages; with no special need the answer defaults to our
   standard legal pages (privacy, terms, cookies) for a UAE business.
4. Add those standard legal pages as templates in a pack the
   web-developer and copywriter reach (e.g. `skills/web-developer/
   templates/legal-*.md`), plain and general, labelled as a starting
   text the client reviews, no compliance claim. Fix the conflicting
   line in `skills/client-onboarding/SKILL.md` ("Never draft legal
   terms") so it says the agency supplies the standard pages and does
   not give legal advice.
5. A chat page in apps/web (new route under `app/client/chat`, new
   action file; do not edit `app/client/actions.ts` or the setup
   wizard) that drives the loop. A test proves the hand-over gate.
6. The chat's output is the signed intake (client-brief with the
   website study attached) that the concept step needs.
7. Test case: `tools/visual-flow.mjs` path for our own site may skip
   the chat only with a recorded stand-in brief (a file path), and a
   test refuses a skip without one.

## Out of scope
production.json, step-loop concept code, landing-concepts contract,
pictures, payment, deploy (other workers).

## Live run
One full chat for a realistic invented UAE client with a real public
website (pick a real UAE small-business site), Sonnet agent through
the gateway, cap 0.50 USD. File transcript and the signed output.
