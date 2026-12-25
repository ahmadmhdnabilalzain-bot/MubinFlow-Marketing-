# Fusion and Fairlight: where a colourist touches them

Verified: 2026-12-14

When you need X, read from the line of Y:
- What the colourist does on the Fusion page, and what not: "Fusion".
- Colour nodes inside Fusion and Resolve FX (CDL, OCIO): "Colour in Fusion".
- Why the colourist stays out of Fairlight: "Fairlight".
- Which page for which job: "Choosing".

## When to use

Use it when a grade brief touches a shot that needs compositing, or a
film that needs sound finished beside the grade. Resolve is divided into
pages, with visual effects on the Fusion page, colour on the colour
page and audio on the Fairlight page [S10704]. The compositing craft
itself is held in the `compositor` pack (Fusion in Resolve free, Natron)
and sound in the `sound-designer` pack; this file holds only the
colour hand-offs.
Nothing was run: neither page is installed here.

## Fusion

- A Fusion page is a node graph; the colour page is another node graph
  with a different job. A Fusion composite on a clip shows on the colour
  page as a Fusion effect that the viewer can bypass together with the
  grade (the viewer's "Bypass Color and Fusion Effects" menu) [S10703].
- Order of work: lock the composite, then grade. A grade done before a
  composite changes the plates that the composite matches
  (`../../playbooks/grade-generated-footage.md`).
  Trap: grading a clip, then compositing over it, grades the plate
  twice if the pre-grade is left on.
- Rule: hand the compositor a clip in the film's working space and say
  which transform to display under, in one line; take the composite back
  as a clip in the same space (`../h3/pipeline-for-a-source.md`).
  Trap: a composite rendered display-referred (already tone-mapped) and
  graded again as scene-referred looks flat and clipped.
- Not a colourist's job: roto, keying, tracking for removal, 3D. Send it
  to the compositor.

## Colour in Fusion

The manual lists OpenColorIO tools in Fusion and as Resolve FX
[S10703]:
- OCIO CDL Transform: loads a `.cc` file or one entry of a `.ccc` by
  its id, or lets you type Slope, Offset, Power and Saturation; Forward
  applies it, Reverse "attempts to remove" it, and not every colour
  correction can be undone; Export writes a new `.cc`.
- OCIO Color Space: a transform between two spaces of a `.ocio`
  config, listing the config's own spaces.
- OCIO File Transform: loads a LUT.
- Colour Space Transform FX: the manual's own alternative to a LUT per
  clip type; it says matrix transforms keep out-of-range data, where a
  LUT can clip it and interpolation can differ between applications
  [S10703]. It agrees with the pack's rule (`cdl-and-lut-discipline.md`
  in `../../frameworks/`).
In Fusion Studio ACES is done through OCIO; in Resolve it follows the
project colour management [S10703]. The built-in OCIO config and the
command-line tools to author a LUT are in `ocio-tools-and-lut-baking.md`;
a CDL can go in a `.cc` file that these nodes read.
Starting point: send a graded shot to Fusion as CDL numbers plus the
space, not as a burned-in render, when a composite will follow.

## Fairlight

The Fairlight page is the audio post workspace [S10704]. A colourist
does not grade, mix or master sound there. The touchpoints are only:
- the render still carries the sound; check the audio track survives the
  colour render (`../../checklists/pre-handoff.md` lists the file
  checks);
- sound is finished by the sound designer, who set loudness and the mix;
  the colourist passes the picture lock version and does not re-time
  picture after sound is signed.
Rule: if a grade pass changes frame count, speed or length, tell the
film editor before sound is sent out; sound sync is theirs.

## Choosing

- Colour only, no composite: the colour page. Not Fusion: a node graph
  with no colour scopes is a worse place to judge a grade.
- A shot with a CG element or a screen replacement: composite first
  (compositor), grade after, with the plate and element in one space.
  Not a grade of the plate then a composite: the match breaks.
- A client who wants the grade and the sound in one Resolve file: split
  by page and by agent; the colourist owns the colour page. Not a
  colourist mixing audio.
- A CDL that must travel to a Fusion or Nuke-style comp: a `.cc` or
  `.ccc` file read by an OCIO CDL node. Not a baked cube: it cannot be
  reversed.
