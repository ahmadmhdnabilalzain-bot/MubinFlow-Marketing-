ROLE: WORKER

# W-CAP-INTAKE: the capability rows enter the gap lists cleanly

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Each W-CAP-MAP worker files new rows at org/rival-gaps/pending/
<group>.json (today social-static and video-a; web-a, web-b, web-c
and video-b follow tonight). Each file names a `service` that is a
map group, not one of SERVICES in tools/lib/rival-gaps.mjs, and uses
aspects (capability, last-frame, ...) outside ASPECTS.

Build:
1. tools/rival-gaps-intake.mjs: reads every pending file, maps the
   group to its service (web-* -> website; video-*, social-static ->
   social-content), sets aspect "capability" (add it to ASPECTS, with
   a test) and keeps the technique id in the row id, validates each
   row with the existing validator, appends rows whose id is new to
   org/rival-gaps/<service>.json in that file's exact formatting, and
   removes the pending file once its rows are in. Idempotent: a second
   run changes nothing. `--check` exits 1 while any pending file waits.
2. tools/rival-gaps-intake.test.mjs: mapping, formatting kept
   byte-for-byte for untouched rows, idempotence, a bad row refused
   with its reason.
3. Wire `--check` into `npm run check` so a pending file cannot sit.
4. Run it on today's pending files, then node tools/rival-gaps-index.mjs
   and the rival-gaps tests. File the run at
   docs/verification/w-cap-intake.txt.

Scope: the two new tools files, tools/lib/rival-gaps.mjs (ASPECTS
only), package.json check script, org/rival-gaps/*.json (only by the
tool), docs/plan/rival-gaps.md (generated). Nothing else.

Merge origin/claude/magical-wright-yhgtbn first. Branch
`claude/w-cap-intake`; push there only; no pull request; no
sub-sessions. Time limit 60 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: rows added per
service, test counts, check results.
