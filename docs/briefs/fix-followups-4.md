ROLE: WORKER

# FIX-FOLLOWUPS-4: open points from reviews cap-batch4 and cap-batch6

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
For each item: a test that fails before and passes after, then the
fix. Live run where the item is a render (LEDGER 4kg), filed in
docs/verification/fix-followups-4.txt.

1. packages/video-tools src/run.ts job(): a refusal with no JSON makes
   JSON.parse throw inside the 'close' handler (an uncaught exception;
   the same flaw was fixed in src/track.ts). Every job returns a
   VideoToolsError in words instead.
2. Rive timeline animations: an artboard with animations and no state
   machine (fixtures LayoutStatic, starSingle) is refused today by
   pickMachine. Rivals play plain timeline animations, so we must:
   play a named animation (or the first) when no state machine is
   asked for; keep state machines as now. Prove both live.
3. Rive frame memory: frames come back from the page in one call;
   1800 frames at 4096x4096 can exhaust memory. Stream them in
   batches to disk, and add a total-pixels limit refused in words.
4. Rive assets: birb.riv and the test fixtures look.riv,
   rating_animation.riv and switch_event.riv need their source and
   licence recorded beside them (a NOTICE file in their folder). Where
   no licence can be found, replace the file with one whose licence
   is known (or one we make) and update the tests.
5. Rive proof script: file it in lab/cap-map/video-b/cm-vb-rive-play/
   so the proof can be re-run.
6. HLS (packages/site-runtime, cm-b-hls): a failed packHls removes the
   rung folders it made; CODECS names the right H.264 level per rung
   from its size and rate, not 3.1 for all.
7. track.py: sane() refuses a mirrored quad; a label wider than the
   safe zone is centred and shrunk to fit, not pushed to the edge.

Scope: the files these items name and their tests and fixtures. Not
LEDGER.md, HANDOVER.md, org/rival-gaps, org/judging-hold.json.

Rules: UAE only (4fq). British spelling. No claim of compliance.
Workers never call a visual good (4tr). No spend.

Merge origin/claude/magical-wright-yhgtbn first and before you push.
Branch `claude/fix-followups-4`; push there only; no pull request; no
sub-sessions. Time limit 120 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: per item the
test, the fix and the result; package counts.
