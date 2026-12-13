ROLE: WORKER

# Round 67: from a priced plan to a published post

Owner direction: the live test must only confirm what the build
already proves (`LEDGER.md` 4eu, 4ez, 4fa, 4dc, 4bv, 4ev, 4eg).
Rounds 63 to 66 take a client from the site address to a priced
plan; round 64 C1 joins those steps. What lies between the plan and
the client's approved post is built here. Base `claude/r67-base`.
Three units with file sets that do not overlap, and none overlaps
round 64 (C1 `social-chain`; C2 contract, host-prod, engine and
marketing revisions and pay-month, queue resume; C4 viewer-av,
ig-study, beat-gate).

## Rules for every unit

- No paid call and no key. Every outside service sits behind an
  interface with a recorded adapter (tests) and a live adapter that
  is off unless switched on. Free local tools (ffmpeg, Blender,
  Chromium) may run for real.
- Fixtures are made by you (ffmpeg `testsrc2`, `sine`, generated
  stills). Nothing downloaded from any site is committed.
- The test case is the invented "Nursery Nook" (Dubai baby
  furniture). No client names.
- Lines at most 80 characters, files about 300 lines, functions
  about 30. British spelling. No claim of compliance anywhere.
- Checks: `npx tsc --noEmit -p .` and `npx vitest run` in every
  package you touch, `node tools/check-lines.mjs`,
  `node --test tools/*.test.mjs`; `npm run gen` if you change what
  it generates.
- Time limit 3 hours. Push only to your branch, no pull request,
  report to the lead with send_message: what was built, files, check
  results with counts, what ran for real and what was recorded, and
  anything the brief got wrong.

## D1 piece-make: one PieceSpec to a finished, gated file

Files: new `packages/piece-make`; small exports only in `media-gen`,
`media-studio`, `edit`, `audio-check`, `motion-html`, `captions`,
`finish` and `delivery-profiles` if a needed function is not
exported (no behaviour change there).
- `makePiece(spec, costSheet, refs, seams)` for a reel: the shot
  list and takes from spec-cost; generate each take through the
  media-gen route (recorded: ffmpeg-made clips with faults planted:
  a blurred take, a take with a wrong frame size, a take that is too
  short); choose the best take per shot by measured checks
  (sharpness, motion, length, size; faults refused with a reason);
  assemble the timeline with `edit`; voice, music and sound effects
  laid and mixed with `audio-check` (ducking, loudness to the
  network's target from delivery-profiles); Arabic and English text
  drawn by `motion-html` and laid over; captions; colour and finish
  with `finish`; export at exactly the network's best upload size
  (LEDGER 4dc); then the beat gate against the reference dossiers
  (`beat-gate`, recorded judge). Result: the file, the gate result,
  the cost actually spent against the cost sheet, and a log of every
  choice.
- Carousel and picture paths: slides from the picture route, text
  laid by `motion-html`, exported at the network's feed size.
- The Blender route must run for real once: install Blender with
  `packages/studio/three-d/scripts/install-blender.sh` (or the
  edit package's documented way) and render the Nursery Nook reel
  through the Blender engine; keep an ffmpeg route as the fallback
  and test both. Report the render time and the frame check.
- Tests: the reel end to end (faulty takes refused, the right take
  kept, loudness within the target, size exact, Arabic text joined
  correctly, checked by rendering a frame and reading it back with
  the OCR interface), a carousel, a picture, a gate failure that
  stops delivery with the fix list, and spend above the cost sheet
  stopping the piece before more is spent.

## D2 piece-post: an approved piece to a scheduled post

Files: new `packages/piece-post` only (read, do not change,
`packages/marketing` post-make and publishing-log and the
`connect-*` packages; ask the lead if a change there is needed).
- `postPiece(piece, approval, calendarSlot, seams)`: refuses unless
  the month is paid and the client's authorised user approved this
  exact file (fingerprint match; LEDGER 4a, 4ez 11); writes the
  caption, hashtags, cover and alt text from the spec; schedules
  through the network's connector (recorded adapters for Instagram,
  TikTok and YouTube; live off) at the slot's Gulf time; records the
  publishing log entry and the post address when published.
- A changed file after approval, a missing cover, a caption over
  the network's limit and a slot in the past are each refused with a
  reason. Tests for each, plus a month of 9 posts scheduled from a
  package plan.

## D3 live adapters for the planning steps (off by default)

Files: `packages/package-plan`, `packages/rival-find`,
`packages/shop-read` only.
- package-plan `Writer`: a live adapter that asks Claude through
  the key named `MARKETING_CLAUDE_API_KEY` (never `ANTHROPIC_API_KEY`)
  for hook, cover and beats per piece, with the reference dossiers'
  direction section in the prompt, a strict JSON schema, and the
  beat checks applied to the reply (a refused reply is retried at
  most twice, then the piece stops with the reason). Recorded
  replies in tests, including a reply that breaks the beat checks.
- rival-find: live `SearchProvider` and `SiteReader` adapters over
  the existing search and site-reading packages (off without a key;
  the site reader obeys robots and paces at one request a second).
- shop-read: the live brand reader is exercised for real once on a
  local fixture site served by a local HTTP server in the test
  (Chromium is installed), not on a live site.

## D5 film-producer P1 to P4: the craft (four units)

Files: only those listed for your unit in `docs/briefs/round-62.md`
"P0: wiring and the pack's frame", plus
`evals/film-producer/questions-p<N>.md` and `rubric-p<N>.md`. Follow
that brief's "P1 to P4: the craft", "Rules" and "Checks" sections
exactly; they are part of this brief. Replace the stubs; do not edit
SKILL.md (send the lead any router line change). `sources.md` is
P4's; P1 to P3 send their source lines in the report and keep the
citations in their own files as [S-p<N>-1] and so on, which P4 does
not need to merge. Checks: `node tools/validate-pack.mjs
skills/film-producer`, `node tools/check-lines.mjs`,
`node --test tools/*.test.mjs`.

## D4 fresh-reader scoring (no push)

You score three agents, named in your start message, as a reader
who has never seen the pack. For each: read only
`skills/<agent>/` and the shared packs it links; answer the stretch
questions in `evals/<agent>/rubric-stretch.md` (S1 to S5) from the
pack alone, then score each answer strictly against that rubric,
0 to 3 with half points, quoting the line in the pack that the
answer rests on, or saying none exists. A missing number, an
unsourced claim or a step left to judgement counts against the
pack. Change no file, commit nothing, push nothing. Report with
send_message: per agent, the five scores, the average, and the three
weakest points with the file that should carry the fix. Time limit
1 hour.
