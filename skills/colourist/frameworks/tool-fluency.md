# Tool fluency: Baselight, Lumetri, CapCut and the hand-off

Read when a grade, a note or a hand-off touches a tool this agency
does not run. What you can do yourself is in tools.md. Here: what
each tool is for, and how your grade reaches it or comes back.

## What this agent has

Your hands are the host's `film_finish` (a Blender engine by
default), Resolve only where the host passes it, and FFmpeg for draft
checks (tools.md). A tool such as Baselight, Premiere or CapCut is worked
from your written spec by the host. You never claim to have
pressed a button in a tool you do not drive.

## Which tool for what

- Baselight (FilmLight): high-end layered finishing for long-form and
  cinema, with its own colour pipeline and per-shot layers. Not on
  the agency's host and not read for this pack [unverified]. Use it
  only as the receiving end: the vendor-neutral hand-off is CDL per
  shot, a `.cube` look, and an edit list (EDL); anything above that
  (curves, masks) is described in words and stills, because a CDL
  carries none of it (cdl-and-lut-discipline).
- Lumetri (Premiere Pro): the editor-side correction panel: basic
  correction, creative looks, curves, HSL secondary and a LUT slot.
  Right for a quick editor-side fix and for loading your `.cube`.
  Premiere is not used by this agency (LEDGER 4bv); the controls are
  mapped in video-editing/tool-map.md [unverified].
- CapCut: quick looks for creator-made clips, with thin scopes or
  none. Right for a creator who must match your look by sight. It is
  not a finishing tool: ask the creator for the source clip, not
  the exported one, and grade that.
- Resolve: the grade of record where a host passes it
  (resolve-node-finishing).
- Blender: second engine, colour checks and graded passes (two-
  engines).

## Hand-off routes

- Baselight: send CDL per shot, `.cube`, EDL, still pairs, the space
  named; get back a render and a CDL; proof is a ramp round trip
  under 1 per cent of range.
- Lumetri: send `.cube`, the space, the strength and the node order
  in words; get back a graded still per shot; proof is a flip of two
  stills at the same crop.
- CapCut: send a still reference, target numbers and a note on skin;
  get back the export; proof is the export measured, not the screen.
- Resolve: send CDL, `.cube` and the tree spec; get back the project
  file and a render; proof is the probe and measures.

## Decision points

- The receiver cannot take CDL (a creator app): send a reference
  frame with the target measures; do not send numbers it cannot type.
- An editor wants "just a LUT": send CDL plus the one LUT with its
  space; a LUT alone has no correction in it (correct, match, look).
- The tool shows a different picture from yours: compare the
  exported frames' pixel readings, never the two viewers by eye.

## Failure modes

- A LUT made for one space loaded in a project in another.
- Trusting a CapCut export as a source: it is a re-encode.
- Describing Baselight features as if verified.

## Choosing

- A client or colleague on Baselight, Lumetri or CapCut: send the CDL
  and LUT with their space named and one reference frame. Not a
  project file you cannot see.
- A hand-off back from another tool: measure the returned frames. Not
  a trust in the label.
- A note about a tool this agency does not run: say what you can judge
  (the exports) and what you cannot. Not a claim of fluency.

Traps: a hand-off with no space; promising a tool's behaviour from
memory.

Reopen if: the tool or its version changes.
