# Parity audit: video-a (AI cinematic video)

Worker W-PARITY-AUDIT, branch claude/gap-parity-video, 21 Dec 2026.
Slice: docs/plan/cap-map/video-a.md, service social-content. Rules:
LEDGER 4vy (capability first), 4wh (deferred), 4wg (no real orders),
4tr (nothing is called good). Nothing was bought or judged here.

## How the truth was found

The map was written on 20 Dec. Since then every unit it named was
built (`docs/verification/va-*.txt`). The question now is the brief's:
can an order place the technique? A social-content reel carries one of
two asks: `motion` (studio catalogue) or `film` (generated film). The
`film` ask is made by tools/lib/social-genfilm*.mjs and nothing else
(grep over tools/, worker-service, runner, host-prod, marketing: no
other caller of storyboard, film-chain, the takes ladder, edit-video,
video-to-video, extend-video or the film grammar). Maker agents can
call media-gen through packages/marketing make-routes, which holds
only film-from-still, film-from-words and voice.

Tests run today, all green: `node --test` social-genfilm, reach,
gap-video-voice, film-describe, social-film (44 run, 43 pass, 1
skipped); vitest video-tools (77 pass), media-gen voice, join, dub,
catalogue, continuity, speech (56 pass). Reach is read from the code,
not from a run: no real order (4wg), no paid call.

## Legend

- GF = tools/lib/social-genfilm.mjs, -plan.mjs, -ports.mjs
- GT = tools/social-genfilm.test.mjs and social-genfilm-reach.test.mjs
- GV = tools/gap-video-voice.test.mjs
- MG = packages/media-gen/src, VT = packages/video-tools/src
- Verdicts: BUILT, BU = BUILT-UNREACHED, MISSING, BARRED, DEFER =
  DEFERRED

## Table

Evidence names are in the legend and the notes below.

| id | technique | verdict | evidence | unit |
| - | - | - | - | - |
| T01 | Shot from words | BU | shotPrompt is plain | f-grammar |
| T02 | Start frame to video | BUILT | plan start=plate | - |
| T03 | First and last frame | BU | end_image_url unused | f-refs |
| T04 | Tagged person, place | BU | no place ref | f-refs |
| T05 | Character bible | BU | one speaker only | f-refs |
| T06 | Trained character | DEFER | 4wh | - |
| T07 | Multi-shot to 45 s | BU | LIMITS 3 shots 14 s | f-long |
| T08 | Extend a clip | BU | extend-video unused | f-extend |
| T09 | Last frame chain | BUILT | GF shots; VT frames | - |
| T10 | Sound with the clip | BUILT | ports shot audio:true | - |
| T11 | Spoken line with clip | BUILT | GF voiceOf; GT | - |
| T12 | Made voice drives mouth | BUILT | makeShot audio; GV | - |
| T13 | Voice bound to character | BUILT | speaker.voice; GV | - |
| T14 | Lip-sync measured | BUILT | GF measures; sync-check | - |
| T15 | Dub, then re-sync | BUILT | GF dubbed; dub-relip | - |
| T16 | Film restyle, edit, swap | BU | no client clip | f-restyle |
| T17 | Motion from a film | BU | no client clip | f-restyle |
| T18 | Script to job waves | BU | storyboard-batch unused | f-long |
| T19 | Animatic before spend | BUILT | GF previs; animatic | - |
| T20 | Takes, retry ladder | BU | takes-ladder unused | f-takes |
| T21 | Face drift measured | BUILT | GF measures; face-hold | - |
| T22 | Colour match, shots | BU | join is plain | f-finish |
| T23 | Loudness, assembly | BU | join only; W-CAPTIONS | f-finish |
| T24 | Music score | BU | eleven-music unused | f-finish |
| T25 | Enlarge to 4K | DEFER | 4wh, 4wf | - |
| T26 | Relight, blend | DEFER | 4wh | - |
| T27 | Made-content record | BU | provenance unused | f-record |
| T28 | Arabic voice-over | BUILT | voice ar; dub; GV | - |

Counts: 28 rows. BUILT 11, BU 14, MISSING 0, BARRED 0, DEFERRED 3.

## Evidence detail

Code that exists and is tested but that no order can place (BU):

- T01 MG prompt-grammar-film.ts, lint-film.ts, storyboard-camera.ts.
- T03, T08, T16, T17 MG fal-ops.ts, fal-run.ts (end_image_url,
  extend-video, edit-video, reference_video_urls); priced in the plan
  proof of the map; GF-ports shot() sends only start, refs and audio.
- T04, T05 MG prompt-refs.ts, continuity.ts, storyboard-bible.ts.
- T07, T18 MG film-chain.ts, storyboard-batch.ts, film-plan.ts.
- T20 MG takes-ladder.ts, take-retry.ts (GF uses take-check on the
  voice only).
- T22, T23 packages/edit grade.ts, mix.ts; video-tools snapCuts and
  loudnessReport: none is called from GF.
- T24 MG eleven-music.ts. T27 MG provenance.ts.

Built and reached (BUILT), the order path in each case being a reel
with `film` (tools/lib/social-order-seams.mjs filmOf, makeGenFilm):
T02, T09, T10, T11, T12, T13, T14, T15, T19, T21, T28. The reach test
is tools/social-genfilm-reach.test.mjs (calls in order: animatic,
portrait, faces, speech, seconds, shot, lastFrame, shot, lastFrame,
join, probe, sync, face). Free proofs: docs/verification/va-*.txt and
gap-video-voice.txt, va-measure-order.txt.

## Notes that change a decision

1. T13 and T15 are built and reached but their live figures (voice
   take-check, mouth re-timing on a dub) were never filed: the plan
   call is held by 4oj and no ElevenLabs key is on a worker host. Their
   rival rows stay open; the proof is a lead run, not a build.
2. T12 covers a voice we make. A client's own recording has no door:
   the order carries no client file at all (see video-b, same cause).
3. T07 and T18 raise spend per order (a 45 s film is many shots at the
   model's rate). The 14 s cap is a deliberate limit; raising it is the
   lead's call with the owner (money), so f-long is last.
4. T16 and T17 need a client's footage, so they wait for the same
   client-file door as video-b unit pu-file-door.

## Build units

One group, serial: every f- unit puts its logic in a new file and edits
only GF-plan (ask fields and refusals), GF-ports (one port) and GF (one
call), plus the playbook skills/social-media-manager/playbooks/
generated-film-for-reels.md and tools/social-genfilm-reach.test.mjs.
Those shared files are why they are one worker, in this order. Each
needs a test that fails without it and a free proof in
docs/verification/ (fake doors, ffmpeg lavfi clips, no fal call).

- f-grammar (2 h) T01. Creates tools/lib/social-genfilm-look.mjs:
  scene words checked and completed from MG prompt-grammar-film and
  lint-film (lens, move, light). Test: a scene without a move is
  completed; a banned word is refused. Proof: planned prompts of the
  playbook example, printed.
- f-refs (3 h) T03, T04, T05. Creates -refs.mjs: `film.place`
  (a picture made by the order's plate step, sent as a reference) and
  `shots[].endsOn` (end frame), second character as an anchor. Test:
  the plan carries start and end frames; a ref over the model's count
  is refused. Proof: planFalOp output for a three-shot ask.
- f-extend (2 h) T08. Creates -extend.mjs: `shots[].extends` continues
  the shot before through extend-video, not the last-frame chain.
  Test: the call differs; total seconds stay within the cap.
- f-takes (2.5 h) T20. Creates -takes.mjs: a shot that fails
  take-check or the face measure is made again once, by the ladder;
  both takes are kept. Test: one retry, never two; cost counted.
- f-finish (3 h) T22, T23, T24. Creates -finish.mjs: matchGrade across
  the shots, loudness report and normalise on the join, an optional
  `film.score` music bed. Test: two shots of different grade end
  within a named distance; loudness lands in range. Proof: ffmpeg
  lavfi shots. Captions are not built here (W-CAPTIONS).
- f-record (1.5 h) T27. Creates -record.mjs: a made-content record
  beside each shot file and in the zip. Test: no prompt, key or name
  in the record. Proof: the record of a fake-door run.
- f-restyle (3 h) T16, T17. Needs pu-file-door (video-b). Creates
  -restyle.mjs: `film.from` a client clip, edit or motion transfer.
- f-long (3 h) T07, T18. Lead decision first (spend). Creates -long.mjs
  over MG storyboard-batch and film-chain; raises LIMITS only with the
  owner's yes.

## Held (4wh): T06, T25, T26

Rows video-a.higgsfield.trained-character, video-a.runway.enlarge-new-
frames and video-a.primordial-soup.relight-hybrid stay open and are not
built before the launch. T25 is also barred for clients by 4wf.
