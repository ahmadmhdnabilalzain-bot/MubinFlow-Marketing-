# Playbook: a toon or anime-style character film

Read: 2026-12-13; method from the character files, not yet run end
to end; its steps were spot-tested with the bpy 5.3.1 module [S755].

Read in full 2026-12-14; the playbook has not been run end to end.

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

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

## Steps

1. **Style sheet.** Tone ramp steps (2 or 3), shadow hue shift, rim
   colour, outline thickness range, eye design; one hero frame
   mocked on a plain model.
2. **Model and rig** a generated, scanned or supplied model
   (`LEDGER.md` 5bd; see modelling and rigging files); face by shape
   keys [S707]; hair as clumps.
3. **Shader.** EEVEE: Shader to RGB plus a Color Ramp [S726]; Cycles:
   Toon BSDF [S722]. Outline by inverted hull or Line Art [S724].
4. **Animate** every frame at 30 to 60 fps, no twos (5ai)
   ([character-looks-toon-npr.md](character-looks-toon-npr.md)).
5. **Test frames** in the final engine: close, wide, hardest.
6. **Render** every frame at 30 fps.
7. **FFmpeg finish.** Encode and join as in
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
[S726]; every frame rendered; three timed frames; style
sheet filed.

## Worked example: Daleel Home Care

An invented 20-second explainer for Daleel Home Care (fixture
client): a cheerful cartoon technician, Saleh (invented, no real
person), shows why air-conditioning is serviced before the April to
September peak. Arabic voice-over (see
[elevenlabs](../../../elevenlabs/SKILL.md)), English captions.
- 1920 x 1080, 30 fps, 600 frames, every one rendered. EEVEE at an
  example 3 seconds a frame is 1,800 s, 0.5 hours, USD 0.55 on an L40S,
  plus 20 per cent USD 0.65, about AED 3 after rounding up. [judgment]
- The claims (response time, price) come only from Daleel's confirmed
  terms; no figure is invented.

## Failure modes

- Flicker in outlines: thin parts; thicken or use inverted hull
  [S724].
- Muddy ramps in the encode: banding; raise the bitrate.
- Wrong look in one shot: engine mixed [S722][S726].
