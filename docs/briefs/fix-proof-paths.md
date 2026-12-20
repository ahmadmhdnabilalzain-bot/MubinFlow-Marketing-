ROLE: WORKER

# FIX-PROOF-PATHS: voice and picture proofs that tonight's units could
# not finish

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner: "Nothing is done on unit tests alone" (4kg): each built
technique needs a live run through our real code.

## 1. Voice without a separate key

The voice adapter calls ElevenLabs directly and this host has no key
for it (401). Only fal and Render are reachable with keys. Lead ruling:
voice runs through fal. Add a fal text-to-speech route to the media
path (planFalOp / runFalOp, priced in our table, spend filed) that
gives the same result shape the ElevenLabs adapter gives, chosen when
no ElevenLabs key is set. Pick the fal endpoints from fal's own model
pages (read them today; name the page in the code comment), one that
speaks Arabic and English. Tests: route chosen without the key; the
plan carries voice and language; a refusal in words when a language is
not offered. Then finish, live, at most USD 6 in total:
- va-char-voice: both speakers of the stall script voiced, measured
  with take-check (docs/verification/va-char-voice.txt, append);
- va-dub-relip: English to Arabic dub of
  lab/cap-map/video-a/shot1-speaks.mp4 through dubThenRelip, then
  syncCheck on the result (docs/verification/va-dub-relip.txt,
  append). Report the numbers; do not judge the look (4tr).

## 2. Picture proofs held by the plan gate (4tz)

The typed fal path refuses a render that names no pool-carrying plan
call (LEDGER 4tz: every agent action opens the pool first). This is
correct and stays. Units could not make that plan call. Build the
sanctioned path: tools/fal-proof.mjs that (a) makes the real plan
call through the host model door (tools/claude-seat.mjs, the job id
and MF_USAGE_SERVICE named on the command line; no API key, 4us),
(b) passes its planId to the render, (c) files both spend lines.
Test it with a recorded seat in the test only. Then run, live:
- cm-ss-picture-pipe people frames:
  `node --import tsx lab/cap-map/social-static/cm-ss-picture-pipe/run.mjs`
  with the planId (about USD 0.2);
- lab/cap-map/social-static/pictures.mjs (the hero pictures) and the
  cm-ss-overlay proof with a real photograph instead of the stand-in.
Append each output to that unit's docs/verification file.

## Scope

packages/media-gen (voice route only), tools/fal-proof.mjs and its
test, the lab proof scripts named above, the verification files named
above. Not org/rival-gaps, not LEDGER.md, not HANDOVER.md.

## Rules quoted for you

No price shown to a client (4ro). UAE only (4fq). British spelling.
No claim of compliance. Workers never call a visual good (4tr).

Merge origin/claude/magical-wright-yhgtbn first. Branch
`claude/fix-proof-paths`; push there only; no pull request; no
sub-sessions. Time limit 120 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: endpoints chosen,
tests, each live run's numbers and spend.
