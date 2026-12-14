# Reference: Premiere Pro and After Effects, for hand-over

Verified: 2026-12-14. Status: Adobe's help pages refused an
automated fetch (403) on 2026-12-14, so none of this file was read
from the vendor today. Every line is the editor's working knowledge,
tagged [judgment] by default; check each against the vendor guide
before a handover depends on it.

## When to use

The agency holds no Adobe seat (LEDGER 4bv; a purchase needs the
owner). Read to brief a freelancer who works in Premiere and After
Effects, to read a project file they return, and to pick the route in
[nle-seats-and-routes](../../frameworks/nle-seats-and-routes.md) and
[After Effects and CapCut](../../frameworks/after-effects-and-capcut-routes.md).
References are ideas (4gx).

## The shape of the application

- Premiere: a project holds bins and sequences; a sequence has video
  and audio tracks; the Source and Program monitors do three-point
  edits. [judgment]
- Nested sequences group a stack, as compound clips do elsewhere;
  changes inside show in every copy. [judgment]
- Multi-camera: a source sequence is made from synced clips and
  switched in the Program monitor. [judgment]
- Proxy workflow: ingest settings can make proxies, and a toggle
  switches between proxy and full media. [judgment]
- Lumetri panels hold the colour tools; they are clip effects, so the
  colourist usually rebuilds from source. [judgment]
- Captions: a caption track and a text panel hold timed text; Arabic
  needs the right text engine and a font check before sign-off.
  [judgment]

## After Effects

- A composition is a timeline of layers; precomps nest.
  [judgment]
- Dynamic Link joins a Premiere sequence and an After Effects
  comp, so a change shows without a render; the cost is slower
  playback and a fragile link if files move. [judgment]
- Motion graphics templates export from After Effects and open in
  Premiere's graphics panel, where a person changes text without
  opening After Effects. [judgment]
- The render route is through Media Encoder or an export module; for
  a film that ends in Premiere, render a ProRes or DNxHR file with
  alpha only where transparency is needed. [judgment]

## The route that survives

1. Cut in the house engine or Resolve; lock picture.
2. Send the motion artist a flat reference movie, the clip list and an
   EDL or XML of the cut, not the project itself.
3. Take back a rendered file per graphic with its alpha, at the
   timeline's frame rate; never take back a project to open without
   the fonts and plugins.
4. Check at the lock list in [picture lock](../../frameworks/picture-lock.md).
Trap: the same graphic exported at 29.97 into a 25 fps timeline runs
slow; state the frame rate on every request. `edit-checks.mjs tc`
converts frame counts to timecode in both modes.

## What to write in a brief to an Adobe editor

1. Sequence settings: frame rate, size, audio rate, colour.
2. Fonts used, especially the Arabic ones, and their licences.
3. A list of every effect that is not native (so it is not lost).
4. A "do not touch" list (locked tracks, locked picture).

## Choosing

- Premiere: fits a client team that already works in Adobe and wants
  to open the cut. It does not fit a job where no one outside the
  agency opens it: deliver files.
- After Effects: fits designed motion graphics and kinetic Arabic
  type. It does not fit a one-line lower third a title tool makes.
- Dynamic Link: fits a team on one fast machine. It does not fit a
  hand-over across offices; export files.
- The nearest alternative is Resolve with Fusion
  ([Resolve reference](resolve-edit-page.md)): one project for
  edit, graphics and grade, at the price of fewer third-party
  templates.

Related: [index](index.md).
