# Brief: `motion-design` (shared pack)

ROLE: WORKER

Branch: `claude/kb-motion-design`. Lead: the session that started
you. Time limit: 150 minutes. Open no pull request. Do the work
yourself. Build to `docs/standards/knowledge-pack.md` (all of it;
section 4 for a shared pack). Read `CLAUDE.md` first.

## Goal

The owner's specification of a professional media creator
(`docs/direction/2026-12-06-owner-direction-27-blueprint.md`,
sections 10, 14 and 16.1; the lead's reading is `LEDGER.md` 4s, 4t
and 4x) asks for mastery of motion graphics, animation and visual
effects. A check of the packs found this the thinnest area: simple
title timing exists in `skills/video-editing/motion-and-titles.md`
and `motion-numbers.md`, and almost nothing on kinetic type, animated
data, callouts, interface animation, device frames, or compositing.
The product renders its motion pieces in code (Remotion with
FFmpeg), so this pack is used for real output, not for advice.

Build the pack that lets an agent design, specify and check a motion
piece at the level of a senior motion designer with years at leading
agencies: every decision as numbers (frames, pixels, easing curves,
springs) that a code renderer or any animation tool can carry out,
and the reason for each.

Done when the checks pass and an agent holding only this pack, given
a script, a brand sheet and a destination, writes a motion
specification a senior motion designer would sign, and, given
sampled frames and measurements of a render, finds what is wrong
with it and says exactly what to change.

## Decisions made (do not revisit)

- Pack id `motion-design`, kind `shared`. Add to `org/packs.json`:
  `"motion-design": { "kind": "shared", "minTopicFiles": 14,
  "minSources": 30, "minQuestions": 28 }`.
- Used by: graphic-designer, creative-director, social-media-manager.
  Say so in `SKILL.md`. Do NOT edit those packs, `video-editing`,
  `video-production` or `media-generation`: another unit links this
  pack in.
- A fact has one home. Already at home elsewhere, to be pointed to
  by name and never restated: title timing to speech, reading time,
  lower thirds and the title sheet (`video-editing/motion-and-titles.md`,
  `motion-numbers.md`); Arabic lettering and direction
  (`video-editing/arabic-titles.md`,
  `creative-director/frameworks/typography-arabic-latin.md`);
  flashing limits and reduced motion (`video-production/accessibility.md`,
  `video-editing/final-check.md`); safe zones and output sizes
  (`platform-specs`); brand motion principles
  (`creative-director`, imagery and motion); generated footage
  (`media-generation`); grade and colour management in the edit
  (`video-editing`). Read each before writing so that you build on
  it.
- This pack is the home of: the principles of motion as numbers;
  easing and springs; choreography and hierarchy of a frame; kinetic
  typography; logo reveals and brand stings; animated data (charts,
  counters, timelines, maps); callouts and product feature
  highlights; interface and app walkthrough animation, device frames
  and screen replacement; transitions between scenes; compositing
  literacy (alpha, mattes, blend modes, masks, keying and spill,
  rotoscoping, motion and planar tracking, clean plates, object
  removal, stabilising and rolling shutter repair); two-dimensional
  character and object animation and rigs; three-dimensional
  literacy (camera, light, materials, a product turn); templates and
  reusable systems; transparency in video files; restraint.
- Tool-neutral, with one applied chapter. Every rule is written so
  that After Effects, Motion, Resolve Fusion, Lottie or code can
  carry it out. One file, `in-code.md`, says how each is carried out
  in a code renderer of the Remotion kind (frame-indexed
  interpolation, springs, sequences, series, compositions and
  props, fonts loaded before render, deterministic renders: no
  clock and no random value without a seed), citing Remotion's own
  documentation as it is today.
- What an agent can and cannot do. It cannot watch a render. It
  checks from sampled frames, frame-difference scores, the
  per-frame luminance series and technical data (the inputs of
  `video-editing/inputs.md`, by number), and marks the rest
  `viewer-or-person` as that file defines it. Smoothness, weight and
  feel are never asserted from stills. For compositing that needs a
  person at a desk (a difficult key, hand rotoscoping), the pack
  says what the agent specifies and checks, and what a person does.
- A paid generation call is never the default: where code can draw
  it, code draws it. Where a shot needs generation, the pack points
  to `media-generation` and its attempt rule.
- Screens of real software in a piece: labels and figures exact,
  demo data only, nothing secret or personal on screen, and a
  rebuilt screen must stay true to the product. State the rules
  here for animation and device frames; the capture of screens is
  `video-production`'s (a file on software demonstrations is being
  written there: point to the pack, not to a file name).

## Coverage, as a floor

Topic files (shape and names are yours; the standard's limits
apply): principles as numbers (timing, spacing, easing,
anticipation, follow-through, overshoot, arcs, staging, secondary
action; which matter for type and interface and which for
character); easing curves and springs with values and when each;
choreography (order, stagger, direction, hierarchy, one thing moves
at a time unless grouped, entrances and exits); kinetic typography;
logo reveals and stings; animated data with honesty rules (axes,
counters that do not mislead); callouts and highlights; interface
animation, cursor paths, zooms, device frames, screen replacement
and perspective; scene transitions and when a cut is better;
compositing (two files if needed); character and object animation
and rigs; three-dimensional literacy; templates and systems (named
fields, variants per ratio and language, right to left by pointer);
transparency and delivery of motion elements (alpha formats by
pointer to `platform-specs` and `video-editing` for delivery;
state the formats that carry alpha with sources); in code; the
motion specification (the document an agent writes: one row per
event with frame in, frame out, property, from, to, curve); faults
and their diagnosis from frames and scores (judder, strobing,
text that moves faster than it can be read, a hold too short,
overshoot that clips the safe zone, a key with a fringe, a track
that slips); a scoring sheet of one to ten per line with anchors;
at least ten worked decisions, each a real senior call with the
junior alternative and why it is worse, on fixture clients only;
feedback notes in the form of `video-editing/feedback-notes.md`.

Evals: at least 28 questions and 8 scenarios with a rubric that
separates a senior from a fluent junior (a motion specification
from a script; a render's frames with three planted faults; a data
animation that misleads; a walkthrough with a secret on screen; a
bilingual piece; choosing code or generation for a shot; a logo
reveal for a brand whose guidelines forbid distortion; restraint
for a serious brand).

Sourcing: the makers' own documentation (Adobe After Effects and
Premiere user guides, Apple Motion, Blackmagic Fusion, Lottie and
Bodymovin, Remotion, Rive), platform motion guidelines (Material,
Apple's Human Interface Guidelines), the W3C on animation and
seizures, the standard literature on animation principles and on
compositing, named by title and author. Where a number is your own
professional judgement, tag it `[judgment]`; where you could not
open a page, `[unverified]`.

## Limits

Touch only `skills/motion-design/`, `evals/motion-design/` and the
one entry in `org/packs.json`. No real company or person in any
example (fixture clients: `docs/standards/fixture-clients.md`). No
prices. No claim of compliance. Lines at most 80 characters; files
under about 300 lines. British spelling. If a check needs something
this brief did not foresee, or a rule here cannot be met, stop and
report.

## Checks

`pnpm install --frozen-lockfile`,
`node tools/validate-pack.mjs skills/motion-design`,
`node tools/check-org.mjs`, `node tools/check-lines.mjs`,
`npm run gen:check`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`kb-motion-design: pushed <sha>`; each check's result; files and
line counts; sources by tier; `[judgment]` and `[unverified]`
counts; every place you pointed to another pack and found the home
missing or thin there; facts you could not confirm; skipped;
deviated and why; risks. End commit messages with the trailer your
session's own attribution reminder gives.
