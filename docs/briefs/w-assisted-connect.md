ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.

Time limit: 6 hours.

# Unit: assisted sign-in at the hosting step, and a help widget
(LEDGER 4np, read it in full; also 4lo hosting grants, 4ne, 4nf)

## Why
Some clients cannot follow the domain guide. The owner wants a
backup: the client gives their provider login and our agent signs in
with a real browser and does the steps. And a help widget on every
client page so a client can say "I'm stuck" or raise a complaint.

## Do
1. Hosting step order in code (`packages/domain-connect`, the job
   page in `apps/web`): grant or delegate invite, then the guide,
   then the assisted path when the client asks or a stuck ticket
   comes in. Show it as a choice in plain words.
2. Secure one-time form for the login (never the chat): stored
   encrypted at rest with a key from the environment (no key in the
   repo), readable only by the hosting tool, deleted when the live
   check passes or after 24 hours. The value never enters a model
   prompt, a log line, an error message or a screenshot (mask the
   password field; redact before any log). A 2FA code is asked live
   in the job page and not stored.
3. Browser runner (Playwright, already installed): signs in to
   GoDaddy and Cloudflare at least, using the step data the guides
   already hold (`packages/domain-connect`), adds the records, saves,
   reads them back, then runs the existing live check. Allowed pages
   only (a list per provider); any other page stops the run and opens
   a ticket. Each action logged with a masked screenshot; the client
   gets a short report and the advice to change the password.
   No real account is used in tests: run it against a local mock of
   each provider's DNS pages (built from the masked screens) for the
   live run (4kg), and say so plainly.
4. Help widget on every client page in `apps/web`: "I'm stuck" and
   "Raise a complaint" (English and Arabic, MSA). Each opens a ticket
   on the job with the page, step and the client's words. A stuck
   ticket at the hosting step offers the assisted path. A complaint
   follows the complaint rules already in `LEDGER.md` (search
   "complaint"). Find the existing inbox or ticket store and use it.
5. Tests, each with a planted fault: the password reaches a prompt,
   log or screenshot; the record outlives its job or 24 hours; the
   runner visits a page off the list; the widget missing on a client
   page; a stuck ticket at hosting not offering the assisted path.
6. Map 4np and update debt.

## Out of scope
Files of the other running workers (seo, brand, social, effects,
site-shaders, floor-guide, plan-gap, no-refunds; w-leftovers owns
`tools/lib/usage.mjs` and `job-launch-gate.ts`). Never sign in to a
real provider account.

## Done when
Paths, form, runner, widget and tests in place, checks pass. Report
where the login is stored, how it is deleted, and the mock live run.
