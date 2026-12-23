ROLE: WORKER

# W-NO-DRAWN-2: every thing a visitor sees comes from a picture, film or
# model file

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions. Never read `HANDOVER.md` or
`LEDGER.md`. Branch `claude/w-no-drawn-objects`: go on from what is
there; merge `claude/dazzling-meitner-68qe52` first. You make no visual.

## The owner's rule

"didnt i say all pictures have to be generated and we dont use such cheap
quality". No object, product, person, device, room or place is drawn by
code. It comes from a file with a record: the client's own, generated,
or a licensed model. Code makes layout, type, colour, light, weather,
sky, ground and particles, motion, licensed icons, the logo, charts.

## How it is enforced: what is allowed is listed, all else is refused

A list of forbidden names is always one name short. So:

1. **Code our agents write** (pages, workspaces, scenes, shaders, film
   parts): one check, called by every route that turns code or data into
   something seen, at the last door before a file is made, never only at
   the writer's step. In 3D code only listed kinds pass: a flat plane
   that carries a picture or film file, points, a sky dome, ground from
   a height file, text from a font file, and models loaded from a file
   with a record. Every other way of making a solid is refused, however
   it is written (class, JSX, helper library, built-up name). SVG in a
   page only from the icon set, the logo files and the chart maker. No
   SVG in a data address. Canvas 2D only inside our own listed pieces.
2. **Our own pieces** (blocks, effects, templates, studio components,
   cursors, starters, base style sheets) are on one list with what they
   may show. A piece that shows a thing takes a file for it. No file: it
   refuses. A test walks every piece and every style sheet, so a new one
   that is not on the list fails.
3. **What code cannot tell** (CSS shapes, shaders): the finished frame is
   looked at. Where the flow already has a judge that sees the rendered
   piece, its first question becomes: "Is there any object, product,
   person, device or place here that is not from a photograph, film,
   generated picture or detailed model?" A yes sends it back. Find those
   judges, add the question in the one place they share, and list any
   road to a client on which nobody looks. The judging hold in
   `org/judging-hold.json` is not lifted by you: say what it stops.

## Decisions made

- Device frames: a photographed or generated device with the client's
  screen set in, or the plain screen with no frame. No drawn window bar.
- A flat panel showing the client's own picture is allowed.
- Maps and globes: a real map picture or film with its licence; no drawn
  map or globe.
- Drawn hand, heart and star cursors go. Type and dot cursors stay.
- A supplied stone, ring, bottle or any other model with a record must
  work on every route that shows models: carry the order's files (and
  fonts) into the 3D shot. Prove it with one supplied model file.
- A starter that needs pictures says which, and the build stops naming
  each one that is missing. Never an empty frame.
- Where a kit had drawn mock-ups, the order asks the picture seat for
  them and waits, or leaves them out and says so to the team.
- Guides: every passage that tells an agent to draw a thing in code is
  rewritten to say where the file comes from; no warning above an old
  text. Run the test's patterns over all of `skills/`.

## Checks

A planted fault for each point; tests call the real route, never read its
source. Bad data (null, a list where an object belongs) is refused by the
schema, never a crash. Full runs of the packages you touch. One live run
per route: a drawn thing refused, a supplied one shown.

## Report

Each road to a client with its check and who looks; what still depends on
a judge's eye; what was taken away and what replaces it.
