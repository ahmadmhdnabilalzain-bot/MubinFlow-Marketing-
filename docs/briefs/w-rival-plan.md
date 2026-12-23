ROLE: WORKER

# W-RIVAL-PLAN: split the rival gaps into parallel build units

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal: org/rival-gaps/*.json holds 483 rows from the rival comparison
(docs/plan/rival-gaps.md): about 226 open and 174 building. The owner:
"many of those are upgrades to the library and code and the knowledge
pool"; build them in parallel. Your job is the plan only, the way
docs/plan/gaps-units.md did it for org/workflow-gaps.json (read it as
the model).

Do:
1. Read every open and building row (id, rival, aspect, gap, unit,
   theirBest, ours). Many `unit` names are stale (old U-numbers,
   scheduling merged into the content service by 4un, ads parked as a
   separate service by 4un and 4uo). Check each row's gap against the
   code as it is now (grep, read); a row already met by merged code is
   listed as "met, close with proof <path>".
2. Sort every remaining row into one kind:
   - knowledge: new or better pack text in the pool. These enter only
     through ingest (`node tools/pool.mjs ingest <file> --service
     <id|common> --segment <seg> --dry-run`, LEDGER 4uv), never by
     hand-editing skills/ or pool/. Name the service and segment.
   - library: the element, effects, template or asset libraries
     (packages/site-runtime, shader-library, scene-kit, scroll-kit,
     the element library, docs/plan/element-library.md).
   - code: product, flow, form, page or connector code.
   - owner: needs an owner decision or lift (4sm judging, 4ro prices,
     4me Arabic gate, 4tr visual making, 4uo live accounts, 4ky the
     site order); say which, no build.
3. Group the knowledge, library and code rows into units of about 2 to
   3 hours whose file sets do not overlap with each other, or with the
   ads units now running (gu-ads-accounts, gu-ads-meta, gu-ads-preview,
   gu-ads-run, gu-ads-replies, gu-ads-wire: their files are in
   docs/plan/gaps-units.md). For each unit: id `rv-<short>`, rows
   closed, files created and changed, tests that prove it, the live
   proof (4kg) and where it is filed, what it needs first.
4. An order section: which units start at once (as many as are
   independent, up to 25), which wait and on what.
5. Write docs/plan/rival-units.md (each line at most 80 characters).
   Do not edit org/rival-gaps/*.json; list each row's proposed new
   `unit` value in a table at the end so the lead applies it.

Rulings that hold: 4fq UAE only; 4ro no prices; 4un and 4uo the
content service makes and schedules posts, the ads service runs ads
and replies; 4sm model steps are recorded stand-ins until the owner
lifts the hold; 4uv knowledge enters only through ingest.

Checks: node tools/check-lines.mjs. Not the whole npm run check.

Branch `claude/w-rival-plan`, based on `claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 45 minutes. Report by
send_message to the lead: unit count by kind, rows met already, rows
held for the owner (by ruling), and the start-now list.
