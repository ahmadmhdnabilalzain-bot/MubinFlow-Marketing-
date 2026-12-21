# Playbook: plan a hero film

Verified: 2026-12-14

## Trigger

A client's flagship film: the one piece a campaign is built around,
shown first on a large screen or a launch page and cut down into
everything else. Not for a single product reel: that is a normal plan.

## Inputs

`creative-brief` and `video-brief` signed off; `brand-guidelines`;
`arabic-brand-sheet` when the film carries Arabic; the estimate; the
launch date and the campaign calendar (`uae-market` pack, calendar
files). Standards: `frameworks/studio-standards.md`.

## Steps

1. Decide that it is a hero film. Done when the brief names one
   moment, one audience and one change in behaviour, and the estimate
   covers the master plus its versions. If not, plan a normal piece.
2. Write the spine in three lines: who wants what, what stands in the
   way, what changes. A hero film is one story, not a list of
   features [judgment]. Done when the lines name a person or a thing
   the viewer follows from first to last frame.
3. Fix the length. Hero film: 60 to 120 s; the usual choice is 90 s
   [judgment]. It must run long enough to carry a turn and short
   enough that a launch page plays it through. Done when the length
   and its destination are written.
4. Write the look bible, once, before any shot: format (Flat 1.85:1 or
   Scope 2.39:1 for a screen; 16:9 for the web) [S4], 24 fps with a
   180-degree shutter [S11], lens family, light ratio, colour
   temperature, palette, the film's one camera move (a slow push-in,
   or a lateral move). Source of each choice: `frameworks/format-
   and-look.md`, `camera-and-lens-language.md`, `light-design.md`.
   Done when each shot row can be checked against the block.
5. Plan the coverage scene by scene (`playbooks/design-coverage.md`):
   master, singles, inserts, with a reason for each. For a 90 s film
   plan 28 to 36 shots at an average 2.5 to 3.2 s [judgment]. Done
   when the shots sum to the length and each has a reason. Under the
   shot list write "Craft lines used:" with the ids from the
   [craft index](
   ../../generation-specialist/frameworks/craft-camera-colour-index.md).
   Example: CAM-SZ-2, CAM-MV-1, CAM-LT-1, CAM-CT-2, CAM-CT-8, CAM-CR-6,
   CAM-CL-3.
6. Run previs on the costly scenes (`playbooks/previs-and-
   storyboard.md`): a greybox in Blender or a storyboard, with the
   lens and the move for each. Cheaper than a failed generation
   (`tools.md`). Done when each scene that has a move or a crowd has a
   previs frame.
7. Assign a route to each shot: generate, film, composite. Plan filmed
   or composited inserts for any face held over 2 s, lettering, the
   logo and the product's exact shape [judgment]. Done when no shot
   is left to a model that cannot hold it.
8. Plan one test shot per shot class before the main run, as a
   declared step with its own attempts: hero, people, plate,
   product. A test that fails changes the route before the main run
   spends. Done when every class has a declared test.
9. Budget attempts per class (`frameworks/takes-and-attempt-
   budget.md`): two attempts per step at most; the piece never past
   twice its estimate. Done when the sum of steps equals the estimate.
10. Design the sound before the cut: music with a rights record, a
    voice (Arabic and English as two tracks), effects, and the
    silence before the turn. Cinema stems are separate files for
    dialogue, music and effects [S6]. Loudness targets: the
    network's profile, or the exhibitor's sheet (studio-standards).
    Done when the mix sheet has a row for each beat.
11. Plan the master and the versions. Master first, at the best size
    the destinations need (4dc). Versions: 60 s, 30 s, 15 s, 6 s, each
    cut from the master. Vertical 9:16 is its own composition: a 9:16
    window cut from a 16:9 frame keeps 31.6 per cent of its width, so
    plan the shots with a centre-safe subject or plan a second set of
    vertical shots [judgment]. Done when the version table lists
    length, ratio, language and destination.
12. Plan the launch window with the calendar: avoid the days a tone
    cannot hold (`uae.md`). Done when the date is chosen and written.
13. Score the plan (`video-production` pack, `plan-scoring.md`), list
    the rights, send it to review and to the Creative Director. Done
    when both are in the plan.

## Chapter structure for a 90 s film [judgment]

- 0:00 to 0:08, the hook: one image that asks a question.
- 0:08 to 0:30, the world: place, person, the want.
- 0:30 to 1:00, the turn: the obstacle and the choice.
- 1:00 to 1:20, the change: the payoff, the product earned not shown.
- 1:20 to 1:30, the signature: logo, line, one hold of 2 s.

## Decision points

- A person's face held for the film: film it, or plan a stand-in with
  consent rows; never a generated likeness of a real person
  (`compliance` pack, `ai-generated-content.md`).
- The estimate covers 20 shots at two attempts, not 32: 90 s is
  wrong; plan 60 s and let the master be shorter.
- The client wants 4K: only if written (4dc); say what it costs
  (the cost sheet prices 4K for YouTube only).
- A regulated client: no outcome claim; the plan goes to the client's
  release (LEDGER 4a), never "cleared".

## Quality gate

The eight gates pass; the look block is complete; one test per class
is declared; the master and every version are listed; the launch
date is chosen against the calendar.

## Output

A `production-plan` with the look bible and the version table, plus
the previs frames. Inside the agency until the client releases.

## Failure modes

- Two stories in one film: gate 1 fails.
- A look that changes at shot 20: the model's style drifted; repair
  with the reference set, not a new look.
- Making the 15 s first: the master suffers. Always the master first.
- A launch on a day the tone cannot hold.

## Worked mini-example

Rimal Roastery (invented) wants a 90 s film for the Ramadan
campaign: "The First Pour". Spine: a night baker waits for the
first light to roast; the roast arrives; the cup is shared. Scope
2.39:1 for the screen version, 16:9 for the page, 24 fps. 30 shots:
22 generated plates, 6 filmed product inserts, 2 composited title
shots. One test shot for each of hero, people and plate. Versions:
60 s, 30 s, 15 s and a 9:16 set. Launch: after the crescent
announcement, never on a date set before it.

## Effort

A full day for the plan with previs; a half day when the look is
already set by an earlier film.

## Traps

- Planning 90 seconds on an estimate that covers 20 shots at two
  attempts; plan 60 and let the master be shorter.
- Promising 4K without the written request (4dc) and the cost.
- A hero film with one idea per chapter but no turn.
- A real person's likeness generated "for speed".

## Choosing

- **60 seconds** fits an estimate of about 20 shots at two attempts;
  **90 seconds** fits 32 shots at two attempts; the chapter structure
  below fits either.
- **Film the face** fits a real person on camera; **a stand-in with
  consent rows** fits a role that need not be that person; a generated
  likeness of a real person is never chosen.
- **4K** fits a YouTube master that was asked for in writing; **1080**
  fits the rest.
- **No outcome claim** fits a regulated client; the plan goes to the
  client's own release, never "cleared".
