ROLE: WORKER

# W-CODE-FILMS: the film, sound and motion code says what was decided

Read `docs/briefs/attachments/lean-rules.md` first. Do the work yourself,
start no sub-sessions. Never read `HANDOVER.md` or `LEDGER.md`: the rules you
need are here; the full answers are in `org/settled/` (`README.md` stands
above the rest).

The line audit found code that still does what the owner ended. Mend it,
each point with a test seen failing first. `docs/verification/
second-read-films.txt` gives files and lines ("CODE").

The rules:
- Films are 1080p or 720p, never larger, 1920 wide at most. A 720p shot goes
  to 1080p by a plain resize. No generation upscaler, no in-between frames
  made by a service.
- 24 frames a second for a cinematic film only; all other movement 30 to 60
  new frames. A frame is never repeated, held or blended to reach a rate.
- Only Muse Video 2 and Happy Wan make film, chosen per shot from kept
  results.
- No generated music in a client piece until the music plan covers it.
- No object, scene or person is built from code shapes in a client's piece.
- Speech: 2.5 words a second in a script for a set length.
- Words on screen: 1.5 s plus 0.3 s a word.

Points:
1. `video-routing.ts` (model by type, "cheaper first"); the film ports and
   plan in `tools/lib/social-genfilm-*.mjs` where they still ask for 480p or
   filter the rate by repeating frames. Merge `origin/claude/w-film-method`
   into your branch first: it owns those files and may have done it.
2. `blender-tpl-common.ts` and the 4K switches and sizes in
   `packages/delivery-profiles` and `packages/edit`: gone.
3. `packages/edit` `refuse.ts`: offers no upscale, in-between or in-painting
   service we do not use.
4. Rate defaults in `audiogram.ts`, `gif.ts`, `captions-cues.mjs`,
   `broadcast-data.ts`; the denoise limit that says 25 in one place and 30
   in another.
5. `speech-timing.ts`, `captions-limits.ts`, `audio-data.ts`,
   `data-instagram.ts`, `data-li-snap-x-ads.ts` as the settled answers say.
6. Blender templates and `build-tower-block.py` that build a shape: usable
   for a camera plan or a test only; a client render that asks for one is
   refused with what to do instead (a supplied, scanned or generated model).

Never weaken a test: where one asserts the old answer, turn it to the new
and say so. Live proof (4kg): one free run a point through the real tool, no
paid call; outputs in `docs/verification/w-code-films.txt`.

Checks: the suites you touched, side by side with the base; `node
tools/check-lines.mjs`; `node tools/weak-tests.mjs`. Branch
`claude/w-code-films` from `claude/adoring-rubin-ijyjx6`, push only there,
after each point; no pull request. 90 minutes. Report to
session_013JoX2gufpA9B8Vif9hnGGA: per point what was, what is, the test.
