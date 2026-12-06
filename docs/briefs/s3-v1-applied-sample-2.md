# Brief: stage 3, unit V1: the second finished piece

ROLE: WORKER

Branch: `claude/s3-v1`. Lead: the session that started you. Time
limit: 180 minutes. Open no pull request. Do the work yourself.

## Goal

The owner's test is the work, not the knowledge
(`docs/direction/2026-12-06-owner-direction-21.md`,
`-27-blueprint.md`; `LEDGER.md` 4t and 4x). A first piece was made
from the packs and the lead refused it: correct in measurement and
in its Arabic lettering, weak as a picture. The packs have since
gained what it lacked. Make the piece again from nothing, the way
the product's agents would, so that it passes the release scorecard
of `docs/standards/quality-bar.md` on every area that can be scored
without a person, and looks like the work of a leading agency's
motion team.

Done when the video exists, every measurable test below passes with
its evidence, the documents are complete, and the repository's
checks pass.

## What the first piece got wrong (the lead's verdict from its frames)

Read it as evidence: `git fetch origin claude/s3-v0` and look at
`samples/applied-01/out/contact-sheet.png` on that branch. Do not
copy its source or its layouts.

- The lower third to half of nearly every frame was empty.
- Flat shapes with no depth, light or texture: it read as clip-art.
- Type too small for a phone; the opening frame was an abstract
  shape that said nothing.
- The product never appeared.
- A weak end card whose lines could not be read in the time.
- Two promises that contradict each other on screen.

## The piece

- Client: Rimal Roastery, the invented fixture client
  (`docs/standards/fixture-clients.md`, and its examples in the
  packs: brand guidelines, Arabic brand sheet). Use only facts
  stated there; where a fact is missing, write it in the brief as
  "assumed for the sample" and keep it consistent. One promise only:
  the client's own freshness rule as the fixtures state it. No
  price, no discount, no "free".
- One vertical advert for Instagram Reels, TikTok and YouTube
  Shorts, 15 seconds, motion graphics, no voice. English and
  Arabic: decide one file or two by the rule in
  `skills/video-editing/arabic-titles.md` and show the test's
  arithmetic; if two, make both.
- Everything on screen is made in code (Remotion for picture, FFmpeg
  for sound, measurement and export; installed with npm inside the
  sample folder, not in the workspace; Chromium at
  `/opt/pw-browsers/chromium`, headless, no sandbox). No stock, no
  photograph, no generated image, no downloaded video. The product
  (the bag, the beans, the cup) is drawn in code as the client's
  pack would look from its guidelines, large and early, and the
  documents say it is a drawn stand-in for the client's photograph.
- Fonts: open-licence families from the package registry, Arabic and
  Latin as the brand guidelines and the typography home direct;
  record each licence. Arabic is real text shaped by the browser.
- Sound: designed in code by
  `skills/video-editing/music-led-and-synthesised-sound.md`. No one
  will have heard it: say so, and measure it.

## The order of work

Work in `samples/applied-02/` (`docs/`, `src/`, `tools/`, `out/`).

1. Read, as their routers direct: `skills/motion-design/` (all of
   it: it is the craft of this piece), `skills/video-production/`
   (finding the idea, story craft, script formats, storyboards,
   plan scoring), `skills/video-editing/` (inputs, final check,
   scoring sheet, arabic titles, sound with no voice, media
   management), `skills/platform-specs/` (the three destinations,
   delivery ceilings, encoding settings),
   `skills/creative-director/` (brief, concept routes, honest
   picture, typography home), `skills/copywriter/` (hooks, writing
   for the screen, claims log), `skills/arabic-editor/` (review of
   on-screen titles), `skills/graphic-designer/` (visual language),
   `skills/compliance/` (delivery and dated claims),
   `docs/standards/quality-bar.md`. Note the file behind each
   decision.
2. Documents, each in the pack's own form: the creative brief with
   two concept routes and the one chosen with its reason; gate 0
   and the plan score; script and on-screen words in both
   languages with the claims log; storyboard; the look (palette
   with contrast checks, type with sizes as a share of frame
   height, depth and light, motion rules); the motion specification
   (one row per event); title sheet; mix sheet; the production plan
   with its declared steps (all drawn in code: no paid step);
   delivery sheet.
3. Build and render. Then run, by script, every measurable test the
   packs give and keep the numbers in `out/measurements.json`: the
   empty-band test and the hero's share of the frame on every
   scene; type sizes against the bands; the tone count for depth;
   the difference score on every hold (no undeclared frozen run;
   ambient motion within the stated range); the product on screen
   by the frame the pack names; the first-frame tests; reading time
   of every line against its hold; contrast of every text against
   its ground; flashes; loudness, true peak, range, mono sum,
   silence at head and tail; cuts against the specification; the
   file against the delivery sheet and the encoding rules.
4. The check report: every item of the final check with a status
   from the closed list and its evidence; the items that do not
   apply to a drawn, voiceless piece marked so with the reason.
5. The Arabic: review your own on-screen Arabic by the Arabic
   editor's playbook for titles and write its findings; lettering on
   rendered frames stays `person to confirm`.
6. Score it on the quality bar's scorecard as the maker (areas that
   need the viewer or a person are `not scored` with what is
   missing). Then improve the three weakest scored lines and
   re-render; keep the before and after numbers.
7. `out/contact-sheet.png`: sixteen frames (every scene's first,
   middle and last where they differ), each labelled with its
   timecode, at a size where the type can be read.

## Output files

`out/rimal-reel-<language token>-master.mp4` named by the pack's
pattern (at most 8 MB each), the destination files if they differ,
`out/contact-sheet.png`, `out/measurements.json`. Commit them, the
sample's `package.json` and lockfile, and the source. Do not commit
`node_modules` or intermediates.

## Limits

Touch only `samples/applied-02/`. Notes on where a pack failed you
go in your report to the lead, not in a committed file. Source lines
at most 80 characters; files under about 300 lines; functions under
about 30. British spelling. No real company, person or place of
business. No claim of compliance. If `node tools/check-lines.mjs` or
`npm run check` fails because of a file you must have, do not change
a checker: report it. If a tool cannot be installed or the render
cannot run, stop after the documents and report exactly what failed.

## Checks

`node tools/check-lines.mjs`, `npm run check` (after
`pnpm install --frozen-lockfile` at the root), and your own render
and measurement commands, listed in `samples/applied-02/README.md`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-v1: pushed <sha>`; the files; the measurements; each measurable
test with its number and pass or fail; the check report's counts by
status; the scorecard before and after by area; one file or two and
why; every place a pack was silent, vague, wrong or led to a worse
result, with the file and what it should say; what you could not
do; deviated and why; risks. End commit messages with the trailer
your session's own attribution reminder gives.
