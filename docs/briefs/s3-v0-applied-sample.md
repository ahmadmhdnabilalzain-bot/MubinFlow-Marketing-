# Brief: stage 3, unit V0: one finished piece, made from the packs

ROLE: WORKER

Branch: `claude/s3-v0`. Lead: the session that started you. Time
limit: 150 minutes. Open no pull request. Do the work yourself.

## Goal

The owner's test is the work, not the knowledge
(`docs/direction/2026-12-06-owner-direction-21.md`). Make one
finished advert, start to end, the way the product's agents would:
every decision taken from the knowledge packs, every document a
senior team would write, a rendered video, its measurements and its
check report. It must be good enough to put beside the work of a
leading Dubai agency. Where a pack did not tell you what to do, or
told you something that produced a worse result, write that down:
those notes are half of what this unit is for.

Done when the video exists and passes its own final check with
evidence, the documents are complete, the gaps list is written, and
the repository's checks pass.

## The piece

- Client: Rimal Roastery, the invented fixture client
  (`docs/standards/fixture-clients.md`; use only facts stated there
  and in the packs' examples for it, and invent consistent detail
  where needed; no real brand, person or place of business).
- One vertical advert for Instagram Reels, TikTok and YouTube Shorts:
  15 seconds, motion graphics. Message: roasted on Monday, at your
  door on Tuesday. English and Arabic on screen, by the rules of the
  packs. A clear offer and call to action consistent with the
  fixture facts.
- Everything on screen is made in code: shapes, illustration,
  typography, colour, movement. No stock, no photograph, no
  generated image, no downloaded video. Fonts: open-licence fonts
  installed from the package registry (one family with Arabic and
  Latin, or a matched pair); record each licence.
- Sound: a short designed bed and two or three spot effects,
  synthesised in code. No one will have listened to it: say so in
  the check report (`person to confirm`), and measure it.

## The order of work (do not skip a step; each produces a file)

Work in `samples/applied-01/`. Documents in `docs/` there, source in
`src/`, output in `out/`.

1. Read the packs you will use, as their routers direct:
   `skills/video-production/`, `skills/video-editing/`,
   `skills/platform-specs/` (the three destinations and
   `delivery-ceilings.md`), `skills/creative-director/` (brand,
   typography for Arabic and Latin, motion), `skills/copywriter/`
   (hooks, bilingual copy), `skills/uae-market/`,
   `skills/compliance/` (claims in an advert). Note the file behind
   each decision as you go.
2. `01-brief.md`: the creative brief (the creative director's
   template). `02-script.md`: the script with the hook, word budget
   and on-screen words in both languages. `03-storyboard.md`: frame
   by frame. `04-look.md`: palette with hex values and contrast
   checks, type, motion rules. `05-title-sheet.md`, `06-edit-list.md`
   (every event, timecodes at the frame rate you choose and say why),
   `07-mix-sheet.md`, `08-delivery-sheet.md` (the master and one file
   per destination, each at its ceiling by pointer, never above).
   Use the packs' own formats for each.
3. Build it. Use Remotion for the picture and FFmpeg for sound,
   measurement and export, installed with npm inside
   `samples/applied-01/` (not in the pnpm workspace). A Chromium is
   at `/opt/pw-browsers/chromium` (pass it as the browser
   executable, headless, no sandbox). Arabic is real text set by the
   browser's own shaping, never an image of text from elsewhere.
4. Check it as the packs say. You cannot watch or hear: extract
   frames (every cut, the first and last frame, and one every half
   second), look at them as stills, and measure: probe data,
   integrated loudness, true peak, loudness range, mono-sum
   loudness, clipping, silence at head and tail, frame differences
   at cuts. `09-check-report.md`: every item of
   `skills/video-editing/final-check.md` as pass, fail, not checked
   or person to confirm, with its evidence. Fix what fails and run
   the check again; keep the history of what failed first.
5. `10-score.md`: score the piece from one to ten on the hook, the
   story, pacing, clarity of the one message, picture, colour,
   titles, brand fit, platform fit and technical quality, each with
   the evidence, harshly: a reviewer who has seen the best work in
   the market. Then improve the two lowest lines and re-render.
   Sound is "not scored: no one has listened".
6. `11-gaps.md`: every place a pack was silent, vague, wrong or led
   you to a worse result, with the file and what it should say; and
   every decision you had to take from your own judgement.
7. A contact sheet: `out/contact-sheet.png`, twelve frames across
   the piece, so a reader sees it without playing it.

## Output files

`out/rimal-reel-master.mp4` (the master, as the delivery sheet
defines it, at most 8 MB) and the destination files if they differ
from it; `out/contact-sheet.png`; `out/measurements.json`. Commit
them. Do not commit `node_modules`. Commit the sample's
`package.json` and its lockfile.

## Limits

Touch only `samples/applied-01/`. If `node tools/check-lines.mjs`
or `npm run check` fails because of a file you must have (a
lockfile, a binary), do not change a checker: report it and leave
that file uncommitted. Source lines at most 80 characters; files
under about 300 lines; functions under about 30. British spelling.
No real company, person or client. No claim of compliance. If a
tool cannot be installed or the render cannot run here, stop after
the documents and report exactly what failed, with the output.

## Checks

`node tools/check-lines.mjs`, `npm run check`, and the render and
measurement commands of your own, listed in
`samples/applied-01/README.md` so that anyone can run them again.

## Report

Send the lead a message, and repeat it as your final message:
`s3-v0: pushed <sha>`; the files; the measurements (duration, size,
frame rate, bit rate, loudness, true peak); the check report's
counts of pass, fail, not checked, person to confirm; the scores
before and after; the ten most important gaps; what you could not
do; deviated and why; risks. End commit messages with the trailer
your session's own attribution reminder gives.
