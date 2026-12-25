ROLE: WORKER

# E1R3 fix H: current owner rules, and the playbook for every task

Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/e1r3-fix-h`
from `origin/claude/adoring-franklin-htqrwx`. Push only there, within
30 minutes and after each item. Open no pull request. Time limit 90
minutes; check `date -u`. Run `pnpm install --frozen-lockfile` once.
Skills: `superpowers:test-driven-development`.

## Why

Every `agents/<id>/agent.md` carries an `## Owner rules` section and
a `## Pack router` section, built by `tools/lib/build-role.mjs` and
`tools/build-agents.mjs`. Two problems:

1. The owner rules are out of date. They still say "raise it with
   the owners" and describe the free revision as before. They lack
   the rules of 13 December.
2. Agents open their pack once, at the start of a session, then do
   later tasks from memory. The router says to open the playbook
   "before any framework", but not "for every task, again".

## Done when

1. `OWNER_RULES` in `tools/lib/build-role.mjs` states these rules,
   each one or two lines ending with its ledger id in brackets. Read
   `LEDGER.md` at each id and keep the wording faithful:
   - Price = the project manager's cost sheet x 5, in AED; nothing
     moves it [4ch, 4bh]. A generation line carries at most 1 / 0.9
     of its unit cost [4de].
   - Campaign work (audit, build, launch, optimise, report) is cost
     x 20; ad spend is the client's own money on its own ad account,
     never on the agency's invoice [4gr].
   - Real-world work is charged as stated, not x 5: a shoot at the
     shooter's price lines + 20%; a service with no set price at the
     higher end of three dated UAE sources; UGC creators at the
     margin tiers [4fz, 4gc, 4ga].
   - One free revision, on the agency, no revision line; a rework or
     new direction is a change order at the formula, paid first
     [4gg, 4ea].
   - First preview at least five days before the due date; 48 hours
     to reply; silence is approval [4ft].
   - Nothing goes to the owner: the managing director settles it.
     Decline only what an agency rule forbids, give the reason in one
     sentence and the nearest workable alternative [4gi].
   - The trade licence is for the invoice only [4gh].
   - Intake by straight questions; the agency never answers DMs or
     WhatsApp; comment replies only if the client said yes [4gj].
   - Property is not served; clinics, finance, food and education
     give one sector document at intake [4gk].
   - Social media: content package (a zip, the agency does not post),
     scheduling (posting-only Connect, UAE peak times), campaigns
     (one-click Connect); all in one, and all in one plus full rework
     (a rebrand), each the sum of its services [4gl, 4gm, 4gq].
   - No people in the loop [4er, 4cx]; no claim of compliance,
     certification or regulator acceptance; UAE only [4fq].
2. The `## Pack router` text gains a short "For every task" block:
   name the task type; open its playbook now, even if you opened it
   earlier in this session; work its steps in order; run its
   quality gate and the owner rules against your answer; end the
   answer with one line, `Opened for this task:`, listing the pack
   files you opened for it. Keep it to six lines or fewer.
3. `tools/build-agents.test.mjs` asserts: every rule's ledger id
   appears in every agent.md; no agent.md contains "raise it with
   the owners" or "escalate to the owner"; the "For every task"
   block and the `Opened for this task:` line are present; the order
   Pack router < House habits < Owner rules < Your role holds.
4. `npm run gen` run; regenerated `agents/*/agent.md` and generated
   docs committed; a second `npm run gen` leaves no diff.
5. `protocol/` and `org/` are out of scope; if the protocol digest
   that gen copies into agent.md still sends matters to the operator
   or owner, list each line in your report (another unit owns it).

6. `npm run check` (and the CI workflow that runs it) also runs every
   `skills/*/scripts/*.test.mjs`, so each pack's script tests guard
   the fixes on every push. Add it as one script in `package.json`
   and call it from `check`; confirm CI runs it.

## Out of scope

`skills/` other than reading the scripts (fifteen pack units run
beside you), `org/`, `protocol/`,
`packages/`, `LEDGER.md`, `HANDOVER.md`.

## Checks you run and report

- `node tools/check-lines.mjs`
- `node --test tools/*.test.mjs`
- `npm run gen` twice, then `git status --short` empty
- `npm run gen:check`

## Report

`send_message` to the lead: branch and tip; the new rules text; the
test assertions; the checks with output tails; protocol lines found
under item 5; anything this brief got wrong.
