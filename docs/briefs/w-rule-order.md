# One order of rules, and no example against them

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Read `CLAUDE.md` ("Worker", "Everyone") and your unit below. The message
that started you names the unit and the branch. Time: a note at 45
minutes, 180 minutes at most. Reports go to
session_013JoX2gufpA9B8Vif9hnGGA by `send_message`. Do the work yourself;
only the fresh reader of a proof may be an in-session agent.

## The order of rules (the lead's ruling, 24 December)

1. The owner's latest word (LEDGER.md; the newer entry wins, and only
   where it truly speaks of the same thing).
2. `org/settled/README.md`, then the other files of `org/settled/`.
3. The service's own rules and the standards in `docs/standards/`.
4. The role's pack (`SKILL.md`, frameworks).
5. Playbooks and templates.
6. Worked examples, studies, history: they show, they never permit.

A lower one never overrides a higher one. A replaced rule names what
replaced it (`org/ledger-supersedes.json`). Where two pages of the same
height clash and nothing above settles it, the work stops and the clash
goes to the lead: no agent picks one.

## Unit A: examples, templates and exams against the rules

- Put the order above in the one place every agent reads before it works
  (find where the pool's own rules are given: `rules-in-force.md` head,
  the agent role generator), short, with a test that every role has it.
- Read whole every file under `skills/*/examples/`, `skills/*/templates/`
  and every page that shows a finished piece, for all six services. Hold
  each against the owner's rules by meaning, not by word. Known:
  `skills/creative-director/examples/qahwa-hadi-website-concept.md` and
  `skills/web-developer/examples/clinic-landing-page-build.md` show a
  brand site with none of the three kinds of depth (LEDGER 5bb). Mend the
  example so it shows the rule kept, with a reason fit for its business;
  never only delete it.
- Rewrite the cards of 4bq and 4br in `org/ledger-scope.json` so nobody
  can read them against 5by: the talk is open, led by the agent; tick
  boxes are only for the client's own set-up screen (accounts, language,
  permissions, approvals), never a script inside the talk. List which
  facts are taken by which of the two, once, and point to it.
- Every page a pool page links to must be in the pool:
  `social-commerce-and-dm-funnels.md` is linked from five and is not.
  Find out why it was left out; put it back or mend the five.
- `org/cd-rubric.json`: every kind of thing we deliver has a rubric that
  fits it, or a named other reviewer. List the kinds without one.
- Leave a register, one row per file: rule, what it said, what it says
  now, the test. `docs/verification/rule-hunt/examples.md`.

## Unit B: nothing waits for a person who is not there

LEDGER 4er: no human is in the loop; every process has an automated
answer. Yet code and pages say work is "held for the operator" or "for a
person" (search `packages/*/src`, `apps`, `tools/lib`, `skills`,
`docs/standards`, `org`): after two rounds of a review, a failed guide, a
complaint, a missing answer.

- List every such place and class it: (1) the client's own yes, their
  facts or their payment: stays; (2) the owner's own yes, money spent, a
  thing made public under a brand, data deleted: stays; (3) the law asks
  for a named person: stays, with the law; (4) everything else: must end
  in an automated answer.
- For (4) build it: after the last round the senior agent of that craft
  (the seats on Opus, `org/`) reads the whole case fresh, with the reasons
  given, and chooses: another road to the same end, a smaller scope that is
  true to the brief, or a plain question to the client when only the client
  knows. It never lowers the pass mark of 90 and never sends out a failed
  piece. A second stop raises an alarm to the owner, while the client is
  told truly that it takes longer.
- A complaint is answered at once by an agent, in the client's words,
  never with a promise of money; mended work follows.
- The word "operator" goes, everywhere it means nobody.
- Prove it with one real case each: a piece that fails twice, a complaint,
  a tool that is down. File the runs in `docs/verification/`.

## Unit C: a claim stands on a page that was opened

About 41 pages rest a claim on a search summary or on a source nobody
could open. Law, permits, platform rules and prices come first.

- For each such claim: open the primary source (`node tools/web.mjs read`).
  A site that refuses robots is left alone, no other road is tried. Then
  the claim is confirmed with address and date, corrected, or taken out;
  a claim that cannot be confirmed never stands as a fact.
- UAE only. No claim of compliance anywhere.
- Say in `skills/performance-lead/tools.md` and its sister pages what is
  truly there: `packages/connect-google` reads Analytics and Search
  Console, `packages/connect-crm` takes leads. Check each connector's
  code and whether an agent can call it today; write what works, what
  waits for a key, and what does not exist.
- A check that fails when a page states a volatile fact on a source
  marked as not opened, with a planted break.

## All units

Mend the source, never `pool/` or a generated page; then
`bash tools/lead/regen.sh`. Run `npm run -s pool:chk`,
`node tools/check-lines.mjs`, `node tools/check-names.mjs`,
`node tools/weak-tests.mjs` and the tests of what you touched. Other
sessions hunt rule by rule (`docs/briefs/w-rule-hunt.md`): merge the lead's
branch `claude/adoring-rubin-ijyjx6` first and before you push. No paid
call. No pull request. The repository is public: no list of weaknesses in
a pushed file, only what was mended.

Report: numbers found, mended, left and why; the tests; what you did not
check.
