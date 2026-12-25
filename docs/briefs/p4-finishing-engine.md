# Phase 4: a finishing engine that is not a draft

ROLE: WORKER

Branch `claude/p4-finish`. Time limit 180 minutes. First merge
`origin/claude/s4-ed` (the edit suite, `packages/edit`).
`docs/briefs/p-common.md` binds you (how you work, checks, rules,
report). Report to the lead (the session named in your kickoff
message).

Read first: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4au, 4av; `docs/research/s4-sf-editing-software.md`;
`packages/edit/README.md` and `src/finishing.ts`, `timeline.ts`,
`otio.ts`, `cdl.ts`, `lut.ts`, `mix.ts`, `render.ts`;
`packages/studio/three-d/` (how Blender is installed and run
without a screen here); `docs/briefs/p3-delivery-profiles.md`
(another unit builds the delivery profiles; until it is merged,
take the export settings as an argument).

## Why

The owner's direction: film is finished as professionals finish
it, on real finishing software and a rented GPU machine, never by
FFmpeg alone. The edit suite has the interface for a finishing
engine and only a draft engine behind it.

## Goal

Two engines behind `FinishingEngine`: Blender, working and proved
here; DaVinci Resolve Studio, written against its scripting
interface and proved against a recorded stand-in, ready for a live
proof the day a GPU machine and a licence exist.

## Decisions already made

1. **Blender engine.** From the suite's own timeline it builds the
   film in Blender without a screen: clips with trims, speed
   changes and holds; crops and reframes of one source into
   several angles; joins (cut, dissolve, dip to a colour, push,
   slide, wipe, zoom and whip with motion blur, a light leak or
   luma fade: say which you built and show each); the grade from
   the suite's CDL and LUT in the film editor; picture and film
   layers with transparency over the film (titles and graphics
   come from the studio as files); sound on several tracks with
   levels, fades and ducking as the suite's mix plan gives them;
   export with the settings it is given. It uses a GPU where one
   is present and says which device rendered.
2. **Every answer names the engine and whether it is a draft**: a
   Blender render at the full size with delivery settings is not a
   draft.
3. **The same film twice gives the same file**, or the report
   says exactly what differs and why.
4. **Frames are the proof.** A film of about twenty seconds from
   made-up footage (the studio's scene route and the suite's own
   test footage): eight or more shots, every join you built, a
   grade, two layers of graphics, three sound tracks. Contact
   sheets and the film go outside the repository; look at the
   frames yourself and say what you saw, faults included.
5. **Resolve engine.** Read the scripting interface's own
   documentation (it ships with the application; say which copy
   you read and its date). Map each call of `FinishingEngine` to
   it: the project, the media, a timeline brought in from the
   suite's interchange files, grades (CDL, a LUT, a saved grade),
   the mix, the render settings, the queue and its state. Write
   the adapter against an interface you define for those calls,
   with a recorded stand-in in tests, and a small bridge script
   that would run beside the application. State what a machine
   needs (system, GPU, drivers, how the application starts without
   a screen, how the licence is activated, start and stop for a
   job) and what the documentation does not say.
6. **The live proof** for Resolve is behind
   `MARKETING_RESOLVE_LIVE=1` and is not run by you.

## Out of scope

Any change outside `packages/edit/**` except a new package for an
engine if you judge it cleaner (say why); the agents' tools; the
packs; `HANDOVER.md`, `LEDGER.md`.
