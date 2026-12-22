# Motion art: piece p2 and a second client

A story film drawn as one motion piece. The order's approved words stay
as they are; a direction seat decides how they look; code draws every
frame, makes the sound and refuses what a viewer would feel.

## How it runs

`tools/lib/social-film.mjs` sends a story to this form when it has the
arc systems, question, one system, app, close (`social-art-story.mjs`).
Other stories are drawn as before.

1. `social-art-direction.mjs`: a seat returns the direction as data. It
   is parsed and the film it would make is checked frame by frame. It is
   told the faults and asked again; if it still fails, code directs.
2. `social-art.mjs`: designed sound, two depths, studio render, stillness
   measured on the result. The direction is filed beside the film.
3. Drawing: `packages/studio/src/families/art/`.

## Refusals (`gates.ts`, tested in `tools/social-art.test.mjs`)

Still over 1.2 s; dead zone over a third of the frame; a list as the main
act; all words one size; text under 44 px; words outside the safe area; a
beat with nothing changing. A layout fault never reopens an approved
script (`tools/social-film.test.mjs`).

## Files here

- `style-a-cast.png`, `style-b-paper.png`, `style-c-letters.png`: the
  three directions tried as style frames; the cast was chosen.
- `animatic-sheet.png`: the first timed render, two frames a second.
- `film.mp4`, `contact-sheet.png`: the final film.
- `direction.json`: the seat's direction for it.
- `sound-report.json`: loudness, true peak, silence, clicks and the rise
  in level at each landing.
- `second-client-frames.png`, `second-direction.json`: an invented UAE
  client from another sector, directed by the same seat.
- `run.mjs`, `story.mjs`, `second.mjs`, `sound-report.mjs`: to run again.

## Limits of the form

- One story arc. Another arc needs its own acts in the same family.
- Latin script only: no Arabic faces or right-to-left layout yet.
- Two to eight systems, one client message, two steps in the app.
