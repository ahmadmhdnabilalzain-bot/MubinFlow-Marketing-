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

# Unit: no credits, no refunds; terms say so; the chat is the proof
(LEDGER 4no, 4ea)

## Why
The owner: no credits or refunds, because the API cost is already
paid. The client gets what was selected and asked for, plus one minor
revision (4ea). The order chat is the proof of what was asked. The
terms must say this very plainly.

## Do
1. Find every credit or refund path in code (`grep -rn "refund\|credit"
   packages apps tools`): billing rules, money views, pay-telr, the
   dropped-piece operator choice, any agent tool or policy action.
   No agent, flow step or automatic rule may issue one. Remove the
   paths an agent or flow can take. A provider-side reversal the
   payment provider itself reports (a chargeback) is still recorded
   as a fact, not issued by us: keep that read path, label it so.
   A dropped piece is replaced (4ea "no excuse"), never refunded.
2. The order chat: show where the client's selection and request are
   stored, make them unchangeable once paid (hash or append-only),
   and have delivery checks read the paid record. Add it if missing.
3. Terms: find the terms the client accepts before paying (en and ar;
   Arabic is MSA). Make them state plainly, in short sentences: work
   is done to what you selected and asked for in the chat; that
   record is kept; the price includes one minor revision with clear
   feedback; anything more is a paid change order; payments are not
   refunded and no credits are given; where a law gives you a right,
   the law applies. No claim of legal compliance. Arabic through the
   project's Arabic gate as the repo already does it.
4. Tests: a flow or agent action that issues a refund or credit
   fails; terms missing any of the plain points (en or ar) fails;
   editing a paid selection record fails. Plant each, see it fail.
5. Map 4no and update debt; if 4ea's evidence changes, keep it
   enforced.

## Out of scope
Changing prices. Other workers' files (seo, brand, social, effects,
site-shaders, domain-connect, plan-gap, leftovers: tools/lib/usage.mjs
and job-launch-gate.ts).

## Done when
No issuing path left, terms and chat record in place, tests fail on
planted faults, checks pass. Report each path removed and the new
terms text (en).
