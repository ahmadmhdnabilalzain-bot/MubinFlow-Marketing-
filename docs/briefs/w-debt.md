ROLE: WORKER

# W-DEBT: owner rules that have no test yet (ledger debt)

Read `docs/briefs/attachments/lean-rules.md` first. Every owner rule
must land as a test or check that fails when the rule is broken
(CLAUDE.md, Lead step 8). org/ledger-debt.json lists the rules whose
test is missing or partial, each with a plan and a due date.
tools/ledger-map.test.mjs fails when a due date passes: 20 have
passed, and 114 more are due by 2026-12-22.

Your kickoff names a slice of debt ids. For each id in your slice:
1. Read that rule's own entry, and only that entry: `grep -n -A14
   '\*\*<id>\*\*' LEDGER.md` (or the `### <id>.` heading form). This
   is the one exception to "a worker does not read LEDGER.md": you
   read the entries of your slice, nothing else.
2. Read its debt row (plan, files) and its row in org/ledger-map/.
3. Build the enforcement the plan names: a test or check in the
   repository that fails when the rule is broken. Plant the fault
   once to show it fails, then remove the plant. Then set the map
   row's grade to "enforced" with the evidence (test file and test
   name), and remove the debt row.
4. If the rule cannot fail in any repository file (lead or session
   conduct, an owner decision, a paid step not yet allowed), do not
   invent a test. Leave the row and list the id in your report under
   "cannot be enforced in the repo", with one line of why. The lead
   decides those.
5. If a test needs a paid call, do not make it; report it.

Do not change what a rule means; do not change a rule's text. Do not
edit LEDGER.md or HANDOVER.md. Edit org/ledger-debt.json and
org/ledger-map/ only for the ids in your slice: five workers share
those files, so merge origin/claude/magical-wright-yhgtbn often and
before every push, and keep the others' rows.

Checks: `node --test tools/ledger-map.test.mjs` (no errors for your
ids), the tests you added, `node tools/check-lines.mjs`, `node
tools/rules-register.mjs build` then its tests if you add rule lines.

Branch: claude/w-debt-<n> (n from your kickoff) from
origin/claude/magical-wright-yhgtbn. Push there only; no pull
request; no sub-sessions. Time limit 150 minutes; push what is done
every 40 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message: ids enforced (test file and name), ids that cannot be
enforced with why, ids left with the reason.
