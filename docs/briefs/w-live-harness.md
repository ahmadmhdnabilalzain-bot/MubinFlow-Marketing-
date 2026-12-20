ROLE: WORKER

# W-LIVE-HARNESS: one command to run every held step live (4sm)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

21 rows of org/workflow-gaps.json are held by the owner (blocker
"owner"): agent chat, briefs, senior seat, captions, drafts, Arabic
gate. They run as recorded stand-ins until the owner lifts the hold
(4sm, 4ts). Goal: when the owner lifts it, one command runs each of
them live through the real door and files proof, so nothing waits on
building.

Build `node tools/live-run.mjs plan|run [--row id] [--dry]`:
- plan: list every owner-blocked row, the journey or step that proves
  it, the model and seat it would call, and an estimated cost from the
  door's usage history (spend/*.jsonl).
- run: refuses while judgingHeld() and the row needs judging, and
  while 4sm holds (read org/judging-hold.json and the rows' blocker
  text); with --dry it runs every step through the stand-in door and
  writes the proof file each row would file
  (docs/verification/live-<row>.txt).
- Each live step goes through tools/lib/model-door.mjs (pool prefix,
  cache, usage line), never around it.
- Tests: node --test tools/live-run.test.mjs: plan lists all 21;
  run refuses while held; --dry writes the files; a planted call
  around the door fails a test.
- Live proof (4kg): `live-run.mjs plan` and `run --dry` outputs filed
  at docs/verification/w-live-harness.txt.

Files: tools/live-run.mjs, tools/lib/live-run*.mjs, the test, the
proof. Not: the journeys themselves, the hold files, the door.

Branch `claude/w-live-harness`, based on
`claude/magical-wright-yhgtbn`; push there only; no pull request. Time
limit 75 minutes. Report by send_message to the lead.
