# Grade round trip: conform, relink and carrying a grade between tools

Verified: 2026-12-14

When you need X, read from the line of Y:
- What must be true before a grade starts on a conformed timeline:
  "Before the grade".
- Check that a relinked or proxy clip is the same clip: "Relink check".
- Copy a grade from one timeline to a changed one: "Re-using a grade".
- What survives each hand-off file: "What travels".
- Which route fits which brief: "Choosing".

## When to use

Use it when picture changes after the grade has started (a re-cut, a
new version, a proxy swap) or when a grade must move between tools.
The editor's side, frame rates and interchange files, is held in the
`video-editing` pack (`conform-and-interchange.md`); this file holds
only what the grade needs on top. The ColorTrace facts are from the
Resolve 20 Reference Manual, chapter 149 [S10703]; the relink check
ran here (FFmpeg 6.1.1, `ffprobe`) on 14 Dec 2026.

## Before the grade

Rule: grade only on a timeline whose clips are the originals (or full
quality mezzanine files), at the final frame rate, with the colour
space of each clip read from the file (`../h3/pipeline-for-a-source.md`).
Done when: every clip's source timecode, reel or file name and frame
rate match the edit's list, and no clip is a proxy.
Trap: grading on proxies. A proxy's range, matrix or chroma can differ,
so a grade that looks right on it is wrong on the original.

## Relink check

A relink check proves the same clip came back, without comparing
pixels. Run here: a 2-second 24 fps ProRes original (640 x 360, start
timecode 01:00:00:00), an H.264 proxy of it at 320 x 180, and a second
proxy made through a 25 fps conversion.

    ffprobe -v error -count_frames -select_streams v:0 \
      -show_entries stream=r_frame_rate,nb_read_frames,width,duration:\
    stream_tags=timecode -of csv=p=0 clip.mov

- original: 24/1 fps, 48 frames, 2.000 s, timecode 01:00:00:00;
- good proxy: 24/1, 48 frames, 2.000 s, 01:00:00:00 (only the width
  differs, which a proxy may);
- bad proxy: 25/1, 50 frames, same timecode. The timecode matched and
  the clip was still wrong: the frame count and rate caught it.
Rule: a relink passes only if rate, frame count, duration and start
timecode all match. Starting point: do it for every clip, scripted.
Trap: matching on name and timecode alone passes a retimed copy.

## Re-using a grade

Resolve's ColorTrace copies grades from one timeline or project to
another and has two modes. Automatic mode finds corresponding clips by
reel name and timecode and marks each clip with a thumbnail outline:
green for a match found, blue for several candidates (often from
overlapping timecode, as with VFX and graphics clips that start at
zero), red for no match [S10703]. Manual mode lets you pair clips by
hand. VFX shots with their own reel names can be listed with asterisk
wildcards so the closest match is offered first [S10703]. The Clip
Info pane shows reel, source and record timecode and clip name for the
two clips [S10703].
Rule: after ColorTrace, open every blue and red clip by hand and
confirm. Never accept a colour-only match.
Trap [judgment]: a re-cut that trims a clip changes record timecode but not the
source timecode; match on reel and source timecode, which survive.
Trap: a copied grade that was made before an input-space change is
wrong in the new space; copy, then re-read the pipeline set-up.
Not Resolve: other tools carry grades by CDL (see below).

## What travels

- CDL: Slope, Offset, Power, Saturation only; no windows, curves or
  keys (`../../frameworks/cdl-and-lut-discipline.md`). It travels in
  an EDL as `ASC_SOP` and `ASC_SAT` lines, or as `.cc` and `.ccc`
  files that OCIO nodes read (`fusion-and-fairlight-touchpoints.md`).
- LUT: a fixed path; check it with `../../scripts/lut-check.mjs`
  and name its input space (`ocio-tools-and-lut-baking.md`).
- The project or a still with its node graph: only inside the same
  tool and a compatible version; say which version made it.
- A rendered clip: the safe common form; pick the codec and tags from
  `../../frameworks/masters-and-spec.md`.
Rule: send the lightest form that carries the grade, and say what it
does not carry. Trap: telling a client "the grade is in the EDL" when
the grade has a mask.

## Choosing

- A re-cut after a client note, same tool: a ColorTrace-style copy,
  then check every unmatched clip. Not a regrade from nothing: it
  loses the approved look.
- A post house in another tool: CDL per shot plus a LUT for the look,
  with a reference render. Not a project file: it will not open.
- A proxy edit conformed to originals: relink check first, grade
  second. Not a grade on the proxies.
- A grade with masks, tracking or curves: deliver the rendered master
  and the node spec. Not a CDL: it would drop the secondaries.
