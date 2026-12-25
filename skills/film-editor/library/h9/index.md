# Index: unit H9, open tools depth (film editor)

Verified: 2026-12-14

What this unit adds, and which file answers which question. Each method
states the rule, a starting point, when to depart, the trap and a
"Choosing" part: what each option fits, what it does not and why (4gx).
FFmpeg itself is in the ffmpeg pack and is linked, not repeated; the
sound and image measures for the video-editing pack are in
[its own unit index](../../../video-editing/library/h9/index.md).

## Frameworks

- [Interchange reference](interchange-reference.md): EDL, FCP 7 XML,
  AAF and OTIO field by field, and what a round trip loses (measured).
- [Code-rendered video](../../frameworks/code-rendered-video.md):
  HyperFrames against a timeline edit; Remotion is not used.
- [OTIO scripting](otio-scripting.md): install, adapters, build, read,
  the rate and range traps.
- [Scene and shot detection](scene-and-shot-detection.md): five
  detectors, thresholds measured on a cut and a dissolve.
- [Scripted editing](scripted-editing.md): MoviePy v2 and melt, with the
  codec and inclusive-out traps.
- [Open desktop editors](open-desktop-editors.md): Kdenlive, Shotcut,
  Olive (paused), and how to test them.
- [ffprobe reports](ffprobe-reports.md): counts, rate gaps, keyframes.

## Playbooks

- [Conform by OTIO](playbook-conform-by-otio.md): a locked cut to
  another seat, checked.
- [Auto-assembly](playbook-auto-assembly.md): a shot list and first
  assembly from detected shots.
- [Scripted cut-down](playbook-scripted-cutdown.md): many outputs from
  one master by rule.

## Script, questions

- [otio-check.mjs](../../scripts/otio-check.mjs) with its test: checks an
  `.otio` file and a PySceneDetect shot list.
- Questions with keys: `evals/film-editor/h9-questions.md`.

## What was run here (14 Dec 2026)

OpenTimelineIO 0.18.1 and OpenTimelineIO-Plugins (EDL and FCP 7 XML round
trips), PySceneDetect 0.7.4 (cuts and a dissolve), FFmpeg 6.1.1 `select`
and `ffprobe` (frames, packets, variable rate), MoviePy 2.1.2, melt 7.22.0,
and the checker script. melt came from the Ubuntu package archive, not
PyPI. Not run: AAF and FCPXML, and any editor window (Kdenlive, Shotcut,
Olive); those are marked in the files. Paid tools: none used; Resolve,
Premiere and Final Cut stay hand-over routes (4bv) and need the owner.

## Choosing

- **A cut leaves the tool**: interchange reference first (it holds the
  measured losses), then conform by OTIO.
- **A cut is built by code**: scripted editing and OTIO scripting; for
  many versions of a fixed layout, [code-rendered
  video](../../frameworks/code-rendered-video.md).
- **Shots must be found or counted**: scene detection and ffprobe
  reports.
