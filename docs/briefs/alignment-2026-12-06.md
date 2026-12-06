# Brief: alignment pass (2026-12-06)

ROLE: WORKER

For the session that built a knowledge pack. The 25 packs were written
apart; this pass makes yours read as part of one agency. The rules are
in `docs/standards/hand-offs.md`. The lead's message that sent you
here adds the items found in your pack; do those too.

## Before you start

```
git fetch origin claude/zen-fermi-i987q2
git merge --no-edit FETCH_HEAD
```

Your branch now holds every merged pack, the new files in `org/` and
the standards. Read `docs/standards/hand-offs.md` in full, then the
entries for your role in `org/artifacts.json` (what you produce,
consume, review and sign), and `docs/standards/fixture-clients.md`
again: it has new figures.

## What to do

Role packs do all of 1 to 7. Shared packs do 1, 4, 5 and 7.

1. **Words.** Search your pack for release, approve, approval,
   sign-off, sign off, review and pause, and bring every use in line
   with section 1 of the standard. No agent releases anything to a
   client or to the public: it signs off and prepares for release.
   Rewrite `## Acting alone` with the four columns of section 2
   (alone; inside a standing release; prepared for a person's release;
   never), and place every automated task your brief quotes from the
   owner in one of them. A pause follows the safe-stop rule.
2. **Templates.** Give every file in `templates/` the header and the
   two closing sections of section 3, with exactly those names. Fold
   your own risk, open-decision, dependency and hand-off sections into
   them. Fill the header in every example. A template for an artifact
   you produce that is new in `org/artifacts.json` must be added.
3. **Order of work.** Where a playbook states an order of documents,
   make it the order in section 4. The KPI tree lives in the marketing
   strategy.
4. **One home.** For each kind of fact in section 5 that your pack
   states: use the home's value and name, link to the home
   (`../<pack-id>/SKILL.md`, naming the file in words), and delete your
   own definition. Compute break-even, target cost and payback on
   contribution (section 6). Use the fixture file's figures for the
   four clients; recompute by script every example that changes.
5. **Dates.** Islamic and holiday dates come from the `uae-market`
   pack (`calendar-moving.md`, `calendar-fixed.md`,
   `planner-2027.md`): the same ranges, the same wording that they are
   forecasts.
6. **Inputs and lines.** Each artifact you consume in
   `org/artifacts.json` is named in the Inputs of the playbook that
   uses it (`project-plan` and `sop` need no mention: every agent
   reads them). `SKILL.md` states who the role reports to, as in
   `org/org.json`.
7. **Evals.** Any scenario, rubric line, question or expected answer
   that rests on text you changed is changed with it.

## Limits

- Touch only `skills/<your pack>/`, `evals/<your pack>/` and
  `docs/verification/<your pack>.md`. If the rules need a change in
  `org/` or in another pack, say so in your report.
- No new research is needed for this pass. Do not change a sourced
  fact unless the lead's message or a home pack says so. If you think
  the home is wrong, keep the home's value and tell the lead.
- Every line at most 80 characters, files under 300 lines, British
  spelling, no claim of compliance. If a rule here cannot be met, stop
  and report it.

## Checks

`node tools/validate-pack.mjs skills/<your pack>` and
`node tools/check-lines.mjs`. Both pass before you push.

## Finish

Push to your pack's branch (`claude/kb-<pack-id>`), open no pull
request, and send the lead: `<pack-id>: aligned <sha>`, then one line
per item 1 to 7 and per item of the lead's message (done, or not done
and why), then: skipped or could not do; deviated and why; what you
think is wrong in a home pack or in `org/`. Time limit: 45 minutes.
