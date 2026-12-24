# Blender against Resolve and Premiere

Verified: 2026-12-10 (Blender 5.3; Resolve 21 pages read the same day).

Read for: deciding whether a film can be finished in Blender or must
go to another tool. The owner's ruling: Blender is the editor;
Resolve Studio and Adobe are not bought; free Resolve stays in
reserve for a film type a test shows Blender cannot finish
(`LEDGER.md` 4bv). This file states the limits plainly so the call
is made on evidence.

Fits: deciding whether a film can be finished in Blender or must go to another
tool.

Not for: buying Resolve Studio or Adobe; the owner's ruling is that Blender is
the editor and free Resolve stays in reserve.

## What Blender does as well as or better than they do

- Everything computed: 3D, particles, true motion blur, depth of
  field, scene strips, procedural type, Python control, no licence
  per machine, runs headless on a rented GPU.
- Compositing in scene-linear with ACES-capable colour management
  [S9]; HDR output through H.265 or AV1 at 10 or 12 bit [S10].
- Repeatability: a job file gives the same film every time.
- Cost: no seat and no licence; pay for the machine by the second
  [S23].

## Where Blender is weaker today

1. **Colour page ergonomics**: no power windows with tracked
   qualifiers in the editor; local grades need compositor masks. The
   engine refuses local grades (engine-support.md).
2. **Noise reduction**: Blender has the Open Image Denoise node for
   render noise [S32]; Resolve Studio adds temporal and AI spatial
   noise reduction for camera noise [S39]. Not available in our
   engine for footage.
3. **Magic mask, AI isolation, text-based editing, voice
   isolation**: Resolve Studio lists these [S39]; none is built into
   Blender's sequencer. Substitute: separate AI tools, then import.
4. **Audio post**: no dialogue repair, no loudness target in the
   sequencer (sound-in-blender.md). Resolve's Fairlight and
   dedicated tools do more.
5. **Codec and format breadth**: Blender encodes H.264, H.265, AV1,
   ProRes (profiles 422 Proxy to 4444 XQ) and image sequences [S11];
   some camera raw formats and professional intermediate formats
   are better read in Resolve.
6. **Interchange**: OpenTimelineIO import and export is "initial"
   in 5.3 [S4]; round-tripping with other editors loses effects.
7. **Collaboration**: no multi-user timelines.
8. **Playback**: heavy 4K is slower without proxies [S1].

## The free Resolve in reserve

The free version works with virtually all 8-bit video formats up to
60 fps and Ultra HD; Studio ($295, one-time) adds 10-bit up to 120
fps, resolutions beyond 4K, temporal and AI noise reduction, magic
mask, text-based editing and more [S39]. Free Resolve is therefore
unsuitable for: 10-bit grading deliveries, over 60 fps, and noise
reduction. Rule: before moving a film to free Resolve, say which of
those limits it hits; if it needs any, the answer is Blender plus a
separate pass; Studio is not bought (above).

## Premiere

Not used (`LEDGER.md` 4bv). Where a client sends a Premiere project,
the agent asks for an XML or OpenTimelineIO export and for the media;
it does not open or promise to preserve Premiere-only effects.
[judgment]

## Decision table by film type (guidance for the lead)

- Live action, interview, event: Blender cut, compositor grade;
  heavy camera noise or a window-power grade: add a pass or escalate.
- Creator style: Blender sequencer plus captions as layers.
- Product and packshot: Blender is stronger than the alternatives.
- Generated: Blender, because most of the work is assembly and finish.
- Motion-led: Blender, with graphics as layers.
- Anything needing a tracked power-window grade across skin
  (a beauty film): flag early; test before promising.

## How to decide in an actual job

1. List the effects the brief needs.
2. Mark each: built (engine-support.md), needs a pass, or refused.
3. If more than two shots need a pass or are refused, run a 10-second
   test of the hardest shot before the work starts.
4. Report limits to the account manager in plain words
   before the work starts. Never promise a look the engine refuses.

## Quality gate

The job note lists each requested effect with its status and the
tool that delivers it. No effect is promised without a status.
