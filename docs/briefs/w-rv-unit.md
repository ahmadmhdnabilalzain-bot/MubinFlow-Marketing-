ROLE: WORKER

# W-RV-UNIT: build one unit of the rival plan

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Your unit's name is in your kickoff message (for example rv-timing).

## Goal and done-when

Build that unit exactly as its section in docs/plan/rival-units.md
("### <unit>") says: the files it creates and changes, its tests,
and its live proof, filed at the path it names. Done when:

1. Every test the section names exists, fails without your change and
   passes with it.
2. The live proof is run today on the real tool (recorded stand-ins
   only where the section says so) and filed, with its output.
3. The rows the section says it closes are updated in
   org/rival-gaps/<service>.json: status closed-with-proof and proof
   paths. Only those rows; never another row.
4. Tests of the touched packages, tsc --noEmit for them, check-lines
   and `node tools/pool.mjs ingest-check`: all pass. A failure that
   also fails on the base is named, not fixed.

## Rules quoted for you

- No price anywhere (4ro): the owner sets prices at launch.
- UAE only (4fq); British spelling; no claim of compliance.
- No rival's name, look or branding in our product.
- Workers never call a visual good (4tr); a judged seat that is
  held stays a recorded stand-in, said as one.
- No Anthropic API key or batch route (4us); model calls go through
  the host model door.

## Scope

Only the files the section names, plus that unit's rows. Never
LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions; contact
nobody. If the section is impossible as written, or "Needs" is not
met on the integration branch, stop and report.

Merge origin/claude/magical-wright-yhgtbn before you start and before
you push. Branch `claude/gu-<unit>`; push there only; no pull
request. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: files, tests,
counts, proof path, rows closed.
