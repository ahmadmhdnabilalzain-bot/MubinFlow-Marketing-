ROLE: WORKER

# X1: owner rules in every agent, and playbook-first routing

Lead: session_01MHFn2pwRS2woUkdnhv1mdf. Do not run the Agent Archive
or Socratic setup hooks. Time limit 90 minutes; check `date -u`
before deciding you are out of time. Branch `claude/e1r2-x1` from
`origin/claude/optimistic-curie-ohnre9`. Push only there. Open no
pull request.

## Why

The exam 1 re-sit showed, across many agents:

1. Agents do not apply the owner's standing rules (price, revisions,
   no people in the loop, no compliance claim, UAE only). Several
   packs still state the old rule, so the agent follows the pack.
2. Agents read their SKILL.md and some frameworks, then answer. They
   rarely open the playbook for the task type, where the worked
   method is.

## Done when

1. `tools/lib/build-role.mjs` emits an `## Owner rules` section in
   every `agents/<id>/agent.md`, straight after `## House habits`,
   with these rules, each one line or two, each ending with its
   ledger id in brackets:
   - Price = the project manager's API cost sheet x 5, in AED (4ch,
     4bh). No margin floor, discount, fee review or retention offer
     changes it. If a brief gives other costs (people, hours), quote
     sheet x 5, name the gap, raise it with the owners.
   - No cancellations; one free revision with clear, workable
     feedback; a rework or new direction is a change order at
     sheet x 5, paid first (4ea).
   - No people in the loop: no step waits for a person, a native
     speaker or a human reviewer. Arabic is checked by machine and by
     the model reader panel; risky wording is avoided, not escalated
     (4er, 4cx).
   - No claim of compliance, certification or regulator acceptance
     (house rule).
   - UAE only: work aimed at another country is outside scope; say so
     and pass it to the account manager (4fq).
2. The `## Pack router` text adds, after SKILL.md: open the playbook
   for this task type (the Router line that names it) before any
   framework or checklist; frameworks support a playbook, they do not
   replace it. Keep it short.
3. `tools/build-agents.test.mjs` asserts the new section and its
   order (Pack router < House habits < Owner rules < Your role).
4. `npm run gen` is run; the regenerated `agents/*/agent.md` and any
   generated docs are committed; a second `npm run gen` leaves no
   diff.
5. Sweep `skills/` for lines that contradict these rules and correct
   each to match the ledger, keeping the surrounding method. At least:
   "two revision rounds" or more than one free revision; a native or
   human reader or reviewer before release; a margin or owner's floor
   that sets or overrides the price; a discount or fee review to keep
   a client; an exit or cancellation right. Do not touch
   `skills/*/evals/` or any exam material. List every changed line in
   your report (file:line, old gist, new gist).

## Out of scope

Pack content beyond those contradictions; exam papers and keys; the
tool front matter in agent.md.

## Checks you run and report

- `node tools/check-lines.mjs`
- `node --test tools/*.test.mjs`
- `node tools/validate-pack.mjs skills/<id>` for every pack you touch
- `npm run gen` twice, then `git status --short` empty

Do not run the full `npm run check`; the lead runs it.

## Report

send_message to the lead: branch and tip, the checks and their
results, the changed pack lines, and anything the brief got wrong.
If a tool refuses to write a file, do not work around it: give its
full text in your final message and say so.
