# Tool route: which seat cuts this brief

Verified: 2026-12-14. Topic T78. The seats and their set-up are in
[NLE seats and routes](../../frameworks/nle-seats-and-routes.md) and in
the h4 and h9 libraries; this file is the decision rule by kind of brief
(4gx).

## The rule

Choose the route that gives the least change between the brief's need
and the tool's strength, in this order of questions:

1. Does it need judgment frame by frame? Yes: the house engine or an
   editor seat (Blender VSE; Resolve free edition held in reserve). A
   person's Premiere or Final Cut is an optional hand-over the client
   takes; nothing waits for it.
2. Is it many versions from one master, by rule? Yes: FFmpeg or a
   scripted cut ([scripted editing](../h9/scripted-editing.md)).
3. Does it start from a transcript or a shot list? Yes: auto-assembly
   ([playbook](../h9/playbook-auto-assembly.md)), then a seat.
4. Is it a hand-over to a person's own seat? Yes: interchange
   ([reference](../h9/interchange-reference.md)) and a cut note.

## By brief

- 30 s hero film in three sizes: the house engine (Blender with FFmpeg),
  then FFmpeg for the sizes. Not a scripted cut: it cannot judge rhythm.
- 40 versions of one spot: FFmpeg or MoviePy by list. Not a seat: it
  repeats the clicks 40 times.
- Interview film: a transcript paper edit, then a seat. Not
  auto-assembly: it finds shots, not sense.
- Same-day event: a seat with proxies. Not scripts: they need a plan
  you do not have.
- Cut beside a 3D scene: Blender VSE. Not export and re-import: it
  loses the time link.
- Client's editor takes over: OTIO or XML plus a note. Not a flat file:
  it removes the cut.
- Captions only: FFmpeg and libass. Not a seat: it adds no judgment.

## Trap

Picking the seat the editor knows best. The routes are for the brief;
a favourite tool is not a reason.

## Choosing

- **A seat** fits judgment-led work; does not fit batches.
- **FFmpeg** fits exact, repeatable work; does not fit taste.
- **Scripted (MoviePy, melt)** fits templates with titles; does not fit
  a film whose beats move.
- **Auto-assembly** fits a first pass from a long source; does not fit
  a short film where each shot is chosen.
- **A person's own seat** fits a client who asks to edit; the route is
  the hand-over note, and no agency step waits for them.
