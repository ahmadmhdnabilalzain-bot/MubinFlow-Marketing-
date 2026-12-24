# Playbook: drive the edit suite

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

You need to look at footage, try an edit change, or render a draft,
stills or a final. The tools and their bounds are in [tools](../tools.md).

## Steps

1. Look first: `edit_look` on the sources, with `times` for the frames
   you need, `align` for several recordings, `beats` for music. Done when
   each source has measures and a sheet. Do not cut blind.
2. Try one change at a time with `edit_try` and one `op` (trim, split,
   order, remove, beat-cut, grade, expose, match, steady, denoise, local,
   look, takes, choose). Each answer gives a before and after sheet and
   both measures [S19]. Done when you have looked at the sheet, not only
   at the numbers.
3. Keep the timeline as the single source of truth: positions in
   frames, one picture track, any sound tracks, layers for titles
   [S19]. Save the timeline file after each accepted try.
4. Render a draft only to judge pace and joins; stills for any joins
   and covers; the final only from the finishing engine for the film's
   delivery. A draft is marked `draft: true` and is never delivered
   [S19].
5. Count the budget: per task 20 looks, 30 tries, 6 stills, 3 drafts,
   2 finals; over a piece 60, 90, 24, 12, 6 [S19]. Stop when the budget
   holds only what is needed to finish.
6. Refusals: speech as words, relighting, cut-outs, object removal,
   enlargement and added frames return `not-connected` [S19]. Do not
   work round them with a filter that tears; write the need in the
   `rough-cut`'s `openIssues` with its frames and who it goes to.
7. When a person or the `colourist` works in professional software,
   hand the timeline in an interchange form (OTIO, FCPXML, EDL) and
   read the view that a round trip must keep: each clip's source, in
   and out, speed, join and grade [S19][S7][S8]. The agency owns no
   Resolve Studio or Adobe seat (LEDGER 4bv); the person brings their
   own. Follow [hand over to a person](hand-over-to-a-person.md).

## Decision points

- A draft looks right but the final from the finishing engine differs:
  the final is the truth; look again at the joins.
- A change tried and rejected: say so in the note so it is not tried
  again.
- Tools unavailable: do not claim a look you did not make; write
  `not checked: <input>`.

## Quality gate

Every accepted change has a looked-at sheet; every draft is marked; no
refused need is faked.

## Failure modes

- A budget spent on many looks of one source.
- A timeline edited by hand and not saved.
- A final from the draft engine.

## Effort

Inside the other playbooks; a look takes under 5 minutes of work.

## Choosing

- **A draft render** fits a look at joins and pace; **a final from the
  finishing engine** fits any check of the delivered look, because the
  final is the truth.
- **`edit_try` for a change** fits one idea at a time; trying three
  changes at once cannot say which one helped.
- **`not checked: <input>`** fits a tool that is unavailable; claiming a
  look you did not make is the rejected alternative.
- **Write the rejected change** in the note so it is not tried again.
