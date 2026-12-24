# Playbook: 2D and mixed 2D-in-3D character film

Read: 2026-12-13; method from the character files, not yet run end
to end; its steps were spot-tested with the bpy 5.3.1 module [S755].

Read in full 2026-12-14 (S753 re-read): the arithmetic of the worked example
re-done (313
rendered frames at 2 s is 626 s, 0.17 h, USD 0.19, USD 0.23 with 20 per cent,
AED 0.84) and the overlay line re-run on FFmpeg 6.1.1; the playbook still
has not been run end to end.

Read for: a drawn or cut-out character, alone or placed in a 3D set,
for an explainer or a social post. Files used:
[2D file](character-grease-pencil-2d.md),
[Grease Pencil API](../../three-d-grease-pencil.md),
[looks](character-looks-toon-npr.md).

## Choosing

- Fits: a drawn or cut-out character, alone or in a 3D set.
- Does not fit: a body that must turn in 3D (use the toon playbook), a
  photoreal film.

Say in the job note why this playbook fits the brief and why the others
do not (LEDGER 4gx).

## Trigger

A script, a character idea, a ratio (1:1, 9:16, 16:9), whether the
camera moves, and whether the character speaks. Refuse a likeness of
a real person and a character copied from another work.

## Steps

1. **Route.** Pick frame by frame, cut-out, Line Art or 2.5D from the
   table in [character-grease-pencil-2d.md](character-grease-pencil-2d.md).
2. **Model sheet.** Turnaround, nine mouths if it speaks, palette as
   materials.
3. **Build.** Layers by job; cut-out parts parented to bones
   [S753]; onion skin on [S754].
4. **Animate** at 30 new frames a second, no twos; mouth by the cue list
   ([character-lipsync.md](character-lipsync.md)).
5. **Set.** 3D set with a real camera; light to match drawn shadows;
   contact shadow.
6. **Render** the 2D layer with alpha, the set separately.
7. **FFmpeg finish.** Overlay the character on the set, add grain:
   `ffmpeg -i set.mp4 -framerate 12 -i char/%05d.png -filter_complex
   "[1:v]fps=25[c];[0:v][c]overlay=shortest=1" out.mp4` (run here,
   24 fps variant); join as in
   [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Decision points

- Camera moves: use the 3D set and parallax; locked camera: flat
  2D is cheaper.
- A character in more than four shots: cut-out, not frame by frame.
- Lines from 3D: Line Art, one modifier per group [S724].

## Quality gate

Pivots at joints; palette in materials; shadows agree with the set
light; alpha edge clean on the final background; three timed frames;
the claim text matches the confirmed service terms.

## Worked example: Tharwa Advisory

An invented 25-second square (1080 x 1080, 25 fps, 625 frames)
LinkedIn explainer for Tharwa Advisory (fixture client): a cut-out
owl character, Bayan, shows the three steps of registering for
corporate tax. English voice, Arabic captions. No claim of compliance
or of savings; the managing partner confirms every statement before
posting.
- Twos: 313 frames rendered; EEVEE at an example 2 seconds a frame:
  626 s, 0.17 hours, USD 0.19 on an L40S, plus 20 per cent USD 0.23,
  about AED 1 after rounding up.
- The deadlines and rates shown come from the firm's own current
  advice; an agent does not state a tax rule from memory.

## Failure modes

- Character floats: no contact shadow.
- Edge fringe: alpha premultiplication; try straight alpha PNG and
  overlay in FFmpeg (the ffmpeg pack's alpha-and-sequences.md
  ran an alpha overlay and a premultiply round trip).
- Pops in cut-out: pivots wrong [S753].
