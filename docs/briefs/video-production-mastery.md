# Brief: `video-production`: the creator's craft, in depth

ROLE: WORKER

Branch: `claude/kb-video-production-2`. Lead: the session that
started you. Time limit: 120 minutes. Open no pull request. Do the
work yourself. Build to `docs/standards/knowledge-pack.md` (all of
it). Read `CLAUDE.md` first.

## Goal

The owner has listed what the agents that make media must master
(`docs/direction/2026-12-06-owner-direction-20.md`; the lead's
reading is `LEDGER.md` section 4s). The edit, the mix, the grade and
delivery are being written in another pack, `video-editing`, by
another worker, and generation in `media-generation`. This unit
brings `skills/video-production/`, the pack for what happens before
the edit, to the same level: cinematography, storyboards and shot
lists, the decisions behind a hook, a narrative and retention, and
how formats and trends are followed. Done when the checks pass and
an agent holding only this pack plans a shoot or a generated piece
the way a senior director of photography and a senior short-form
creator would, and can say why.

## What to add (each a topic file, or two where one would pass about
300 lines; sourced and tagged by the standard)

1. **Cinematography: framing and composition.** Shot sizes and what
   each is for; headroom, lead room, eyelines; the rule of thirds
   and when to break it; depth, layers and leading lines; vertical
   against horizontal framing and framing once for two shapes;
   product, food, interior and people, each with the two or three
   compositions that work and why; common faults and their fixes.
2. **Cinematography: light.** Quality, direction, ratio and colour
   of light in plain terms; three-point and its small-business
   versions (a window, a reflector, one lamp); exposure for skin
   tones of the region; mixed light; reflective products and glass;
   night and interiors in the Gulf's light; what to ask a client to
   do with a phone and a window.
3. **Cinematography: camera movement and lenses.** What each move
   says (push, pull, pan, tilt, track, orbit, handheld, locked);
   speed and motivation; focal length and distance for faces and
   products; stabilisation; frame rate and shutter for motion and
   for slow motion; what a phone can and cannot do.
4. **Storyboards and shot lists.** A storyboard format an agent can
   write in text (frame, shot size, angle, movement, action, sound,
   words on screen, length) and a shot list format ordered for the
   shoot, each with a filled example; how to turn a script into
   both; coverage that saves an edit.
5. **Three decision frameworks**, each as questions with what a good
   answer looks like and worked examples: what makes a good hook;
   what makes a strong narrative for 6, 15, 30 and 60 seconds and
   for a long video; what keeps a viewer watching. Build on
   `structure.md`; move, do not duplicate.
6. **Formats and trends.** The short-form formats in use and what
   each is good for; how to watch trends each month from public
   places (name them and say what each shows); the test for whether
   a trend fits a brand and a sector in the UAE; when to leave one
   alone; how long a format's advice stays fresh, with a refresh
   date in the file.
7. **Scoring a plan before money is spent.** A sheet, one to ten
   with a written anchor at 2, 5 and 8 for each line: the hook, the
   story, clarity of the one message, fit to the brand, fit to the
   platform and its viewer, what it will cost to make against what
   it can return, and what can go wrong on the day. A plan is not
   shot or generated below a stated score; say what to change.
8. **Ten worked decisions.** Each: the situation as an agent would
   hold it, the options, what a senior creator chooses, and why,
   including two where the right answer is not to make a video.

Also: add the files to the router in `SKILL.md`; sources in
`sources.md`; at least ten new questions and four new scenarios in
`evals/video-production/` (one scenario scores a weak plan and must
return it; one must refuse a trend).

## Decisions made (do not revisit)

- An agent cannot hold a camera or watch a file. It directs: it
  writes what a person shoots or what a generation model is asked
  for, and it can look at a still frame. Every file says what the
  agent produces and what a person does.
- One home per fact. Sizes, safe zones and limits per platform:
  `platform-specs`. The edit, sound, colour and delivery:
  `video-editing` (do not write them here; name the pack). How to
  word a generation request: `media-generation`. Consent, permits,
  rights: the files already in this pack.
- Do not touch `editing.md` or the existing lines of the router in
  `SKILL.md` (another branch is changing them); add your router
  lines after the existing ones.
- Craft is judgement: tag it; prefer published work by
  cinematographers and directors, camera makers' training material
  and platforms' own creative guidance to blogs. Trend facts are
  dated.
- English, British spelling; Arabic and UAE practice wherever it
  changes the advice (framing for right-to-left text, modesty and
  settings, Ramadan and the weekend).

## Limits

Touch only `skills/video-production/` (new files, `SKILL.md` router
additions, `structure.md` where a framework moves, `sources.md`) and
`evals/video-production/`. Lines at most 80 characters; files under
about 300 lines. No client names. No claim of compliance. If a rule
here cannot be met, or two conflict, stop and report.

## Checks

`pnpm install --frozen-lockfile`,
`node tools/validate-pack.mjs skills/video-production`,
`node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`kb-video-production-2: pushed <sha>`; each check's result; files
and line counts; sources by tier, `[judgment]` and `[unverified]`
counts; for each of the owner's bullets in direction 20 that this
pack answers, the file that holds it; facts you could not confirm;
skipped; deviated and why; risks. End commit messages with the
trailer your session's own attribution reminder gives.
