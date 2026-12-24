# Playbook: a toon or anime-style character film

Read: 2026-12-13; method from the character files, not yet run end
to end; its steps were spot-tested with the bpy 5.3.1 module [S755].

Read in full 2026-12-14: arithmetic re-done (210 + 60 = 270 rendered frames
at 3 s is 810 s, 0.225 h, USD 0.25, USD 0.29 with 20 per cent, AED 1.08, so
"about AED 2" is a rounded-up budget) and the twos encode re-run on FFmpeg
6.1.1 (12 frames a second in, 24 out); the playbook still has not been run
end to end.

Read for: a stylised explainer or story short with a flat or anime
look. Files used: [looks](character-looks-toon-npr.md),
[rigging](character-rigging-skinning.md),
[modelling](character-modelling-retopo.md).

## Choosing

- Fits: a stylised explainer or story with a 3D character.
- Does not fit: a photoreal look (use the mascot playbook with skin shading),
  a drawn cut-out character (use the 2D playbook).

Say in the job note why this playbook fits the brief and why the others
do not (LEDGER 4gx).

## Trigger

A script of 15 to 45 seconds, a character idea, a palette, a
reference of *conventions* (not a named series). Refuse a brief that
asks to copy a named game or series' character or shader.

## Steps

1. **Style sheet.** Tone ramp steps (2 or 3), shadow hue shift, rim
   colour, outline thickness range, eye design; one hero frame
   mocked on a plain model.
2. **Model and rig** (see modelling and rigging files); face by shape
   keys [S707]; hair as clumps.
3. **Shader.** EEVEE: Shader to RGB plus a Color Ramp [S726]; Cycles:
   Toon BSDF [S722]. Outline by inverted hull or Line Art [S724].
4. **Animate** every frame at 30 to 60 fps, no twos (5ai)
   ([character-looks-toon-npr.md](character-looks-toon-npr.md)).
5. **Test frames** in the final engine: close, wide, hardest.
6. **Render** the twos frames only, camera shots at full rate.
7. **FFmpeg finish.** Duplicate the twos frames and join:
   `ffmpeg -framerate 12 -i %05d.png -r 24 -c:v libx264
   -pix_fmt yuv420p twos.mp4`; join with the camera shots (rendered at
   24) as in
   [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md);
   use `-crf 14` for flat areas.

## Decision points

- Shader to RGB or Toon BSDF: choose by engine; do not mix in one
  film [S722][S726].
- Line Art or inverted hull: Line Art for clean ink on mostly rigid
  parts; inverted hull for a bendy character that runs long [S724].
- Anime eyes: separate objects with a flat highlight that ignores the
  light.

## Quality gate

Ramp steps visible at phone size; outline holds on dark and light
ground; no SSS or pass-based effect on Shader to RGB materials
[S726]; twos and ones shots separated; three timed frames; style
sheet filed.

## Worked example: Daleel Home Care

An invented 20-second explainer for Daleel Home Care (fixture
client): a cheerful cartoon technician, Saleh (invented, no real
person), shows why air-conditioning is serviced before the April to
September peak. Arabic voice-over (see
[elevenlabs](../../../elevenlabs/SKILL.md)), English captions.
- 1920 x 1080, 24 fps, 480 frames; 420 on twos (210 rendered) and
  60 camera frames on ones, 270 rendered. EEVEE at an example 3
  seconds a frame is 810 s, 0.225 hours, USD 0.25 on an L40S, plus 20
  per cent USD 0.29, about AED 2 after rounding up.
- The claims (response time, price) come only from Daleel's confirmed
  terms; no figure is invented.

## Failure modes

- Flicker in outlines: thin parts; thicken or use inverted hull
  [S724].
- Muddy ramps in the encode: banding; raise the bitrate.
- Wrong look in one shot: engine mixed [S722][S726].
