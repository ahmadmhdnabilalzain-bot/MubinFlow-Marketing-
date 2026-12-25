ROLE: WORKER

# W-LEDGER-REPLACED: no agent is handed a rule he has since changed

Read `docs/briefs/attachments/lean-rules.md` first. Do the work yourself,
start no sub-sessions. This unit is the exception to "workers do not read
the ledger": read `LEDGER.md` for the entries named, never edit it.

The owner (4uh): "if there are contradicting stuff that we updated them
later, then you can remove the old version of it." The first line-by-line
read of the ledger found 73 entries replaced, wholly or in part, by a later
one that `org/ledger-supersedes.json` does not name, and two rows (4dc,
4wm) that lack a later id: `docs/verification/line-audit/1-faults.md`. Their
cards still reach the agents, so an agent can be told the old rule and the
new one in the same call.

1. For each of the 75: read the old entry, the later ones and the settled
   answer (`org/settled/README.md` above all). Decide wholly or in part.
   Wholly: `"gone": "all"`, and name it as "to remove" in your report: the
   lead takes the entry out of the ledger (4uh, `docs/ledger/removed.md`).
   In part: patterns that match only the ended
   half, and check the half still in force keeps reaching its agents. Where
   the finding is wrong, say so and leave it out. Never drop a rule in
   force: when unsure, part, not all.
2. Ten entries were cut off mid-rule and are whole again (4nt, 4or, 4ou,
   4ox, 4oy, 4py, 4rw, 4te, 4tw, 4ty): do the same for any half of them a
   later entry ended.
3. Read the cards the doors really hand out (`tools/lib/ledger-scope.mjs`,
   `cardsFor`): for each of the 35 seats and each service, print its cards
   and read them whole, once, for two cards that contradict each other. File
   what you find as rows too.
4. `rules-in-force`, `owner-terms` and the rule register are generated from
   the ledger or stand beside it: they must say the same. Mend the source.
5. The test: a later entry whose text says it replaces an id (words such as
   "replaces", "instead of", "supersedes", "no longer") with no row in the
   map fails. See it fail on one real case first.

Checks: `node tools/ledger-digest.mjs`, the ledger and rule tests
(`node --test tools/ledger*.test.mjs tools/rule*.test.mjs`), `node
tools/check-lines.mjs`. Not the full suite. Live proof (4kg): the rule cards
of three seats before and after, in
`docs/verification/w-ledger-replaced.txt`.

Branch `claude/w-ledger-replaced` from `claude/adoring-rubin-ijyjx6`, push
only there, after each 20 rows; no pull request. 90 minutes. Report to
session_013JoX2gufpA9B8Vif9hnGGA: rows added (whole, part), findings that
were wrong, contradictions found in step 3.
