# Playbook: write the production plan

Verified: 2026-12-14

## Trigger

A video, a motion piece, a generated picture or a voice or sound track
is to be made, and no paid call or render has been made yet. The
`film-producer` writes the plan for every kind; the `graphic-designer`
reviews it when the piece is a still.

## Inputs

`creative-brief`; the `video-brief` signed off when the piece is a
video; the `arabic-brand-sheet` when the piece carries Arabic; the
piece's estimate from the host. Template:
[production-plan](../templates/production-plan.md).

## Where each craft decision lands

The plan has the sections of its template and no others: the product
reads those fields. Craft that has no field of its own goes where the
reader will look for it.

- Format, lens family, light and look: the piece's brief line and the
  route reasons; the full choice lives in the `generation-plan` and the
  edit list, which cite this plan.
- Coverage and shot counts: the Edit and motion rows (the edit list rows
  that hold each scene), and the route reason ("12 shots: 4 master,
  5 single, 3 insert").
- Attempt budget by shot class: the route reason and the steps; every
  step is two calls at most (`media-generation` pack, `attempt-budget`).
- Deliverables: the Destinations and Right size sections; see
  [plan the deliverables](plan-the-deliverables.md).

## Steps

1. Read the brief; name the piece and its destinations. Done when each
   destination has an id, a placement and a language.
2. Set the look once: sensor and format, aspect ratio, frame rate,
   lens family, light ratio and colour temperature, from
   [format and look](../frameworks/format-and-look.md) and
   [camera and lens language](../frameworks/camera-and-lens-language.md).
   Done when the look is one line a model can obey.
3. Design coverage scene by scene
   ([design coverage](design-coverage.md)). Done when each scene has a
   master, its singles and its inserts, each with a reason. Name the
   craft lines the coverage uses from the craft index (
   `../../generation-specialist/frameworks/craft-camera-colour-index.md`)
   in one line, "Craft lines used:", for example CAM-SZ-1, CAM-SZ-2,
   CAM-MV-1, CAM-LT-1, CAM-CT-2, CAM-CR-1, CAM-CL-3. A reviewer cites
   a line by its id when a shot breaks it.
4. Choose a route for each part and write the reason. Routes are set in
   code (lettering, real figures and flat grounds only, never a drawn
   object, pattern or background), filmed by a person, generated,
   supplied by the client. The
   model for a generated part comes from the `media-generation` pack
   (`choosing-models.md`). Done when no part is left to a model that
   cannot be shown to hold it (lettering, logos, Arabic, a product's
   face).
4b. Reconcile the figures before the estimate. (1) Recompute every
   total from its lines. (2) List differences beside the budget, never
   as budget lines. (3) Client ad spend, permits, third-party licences
   (music, fonts, creator rights) and printing are separate
   lines at what they cost the agency: not marked up, no
   margin (4ml). A licence line appears only when the client asks for
   something that needs one. Every paid service the agent uses is inside
   the owner's fixed price (`../tools.md`). No padding line.
5. Budget attempts by shot class and declare every step before the first
   call, with kind, provider, estimate and request sheet
   ([takes and attempt budget](../frameworks/takes-and-attempt-budget.md)).
   Done when the steps' estimates sum to the piece's estimate and no step
   is left for later.
6. Plan the deliverables ([plan the deliverables](plan-the-deliverables.md))
   and point to the edit list or motion specification, the title sheet
   and the mix sheet by their rows. Done when each has a row or a
   reasoned "Not applicable".
7. Ask the right size for each destination by pointing to
   `platform-specs` delivery ceilings; never copy a figure.
8. List the rights: each person, place, track, font and clip has a row
   with its kind and reference; where not yet known, write "Not known:"
   and how it will be found. Mirror the plan check (item 7): one row per
   generated element class (plates, crowds, period settings, voices,
   music, likenesses) with consent or licence, owner, date and status;
   exclusion rows with cost and action; the five risk themes (late
   vendor, rating, music, an AI fault found late, Ramadan timing); a CSV
   with every comma field quoted, equal field counts, parsed back.
8b. Strip location and device metadata from every client or staff
   photo and clip before upload: GPS position, device make and model,
   serial numbers, owner names. Read what remains with a local probe
   (`ffprobe` for clips, an image metadata reader for stills), and
   write "stripped: yes" in that file's rights row, with the date.
   Done when no supplied file is uploaded with its place or device in
   it. The law and the consent are in `compliance`
   (`private-data-in-media.md`); this plan only routes to it.
9. Say who does what: agent or person, with an owner for each task.
10. Score the plan on the sheet of the `video-production` pack
    (`plan-scoring.md`) with evidence for each line. Done when the average
    is the mean of the seven lines, to one decimal, and the verdict
    follows the gates.
11. Run the [plan check](../checklists/plan-check.md), then send to the
    reviewers and to the `creative-director` for sign-off. No paid call
    is made before sign-off.

## Decision points

- Average under 9 of 10, or a line under 8: the plan is returned to you;
  fix the lowest line first and score again. The recorded score is the
  `creative-director`'s, not yours.
- The host gives no estimate: stop and ask; do not guess one.
- Steps sum above the estimate: cut a class's shots or ask the
  `account-manager` to change the estimate; never trim attempts below
  what the shot class needs.
- The piece needs a route no step covers: add the step before sign-off,
  never after the first call.
- A part a model cannot hold (a face of a real person, a product's
  label): change the route to filmed or composite before sign-off.
- A real person on camera or a likeness: add the consent and likeness
  rows; no plan for a person without them.
- A regulated client (healthcare, finance): the plan is prepared for the
  client's release (LEDGER 4a) and claims nothing is cleared.

## Quality gate

Every destination has a right size; the steps sum to the estimate; every
shot class has an attempt budget; the plan score is shown; the pass
mark is named; the plan check passes on evidence.

## Output

A `production-plan`, signed off, inside the agency. It is not the
post; the client releases (LEDGER 4a).

## Failure modes

- A step added after a failed attempt: the engine refuses it.
- A figure copied from the delivery ceilings: it goes stale.
- A plan scored by its own maker as the recorded score.
- A shot planned that no route can show: the shot is dropped, not
  hoped for.
- Look changed between scenes by accident: one look per film.

## Effort

An hour for a short piece with one destination; half a day for a set;
a day for a campaign's pieces planned together.

## Traps

- Writing the plan after the first call: the steps then record spend that
  was never decided.
- A plan that lists attempts with no per-class need: every shot class has
  its own attempt count (see takes and attempt
  budget (`../frameworks/takes-and-attempt-budget.md`)).
- Scoring your own plan: the recorded score is the `creative-director`'s.
- A route that no step covers, found on the shoot day.

## Choosing

- **Return to you** fits an average under 9 or a line under 8; **sign
  off** fits 9 or more with no line under 8.
- **Cut a class's shots or change the estimate** fits steps above the
  estimate; trimming attempts below a class's need is rejected because it
  moves the cost into rework.
- **Change the route to filmed or composite** fits a part a model cannot
  hold (a real face, a label); **keep it generated** fits scenery and
  mood.
- **Add consent and likeness rows** fits any real person; **no plan** is
  the answer when they cannot be had.
- **Stop and ask** fits a host with no estimate; guessing one is the
  rejected alternative.
