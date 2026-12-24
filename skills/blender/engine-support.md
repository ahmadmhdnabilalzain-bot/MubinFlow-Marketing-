# What the finishing engine builds today

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Source: `packages/edit/docs/finishing-blender.md` (the product's own
engine note, tested with Blender 5.3.0). Re-read it when this file is
more than a month old; the engine changes faster than Blender.

Rule: **never specify an effect from the refused list.** The engine
refuses it by name and the job fails after the machine is paid for.
Use the workaround column or route the shot elsewhere.

Fits: checking what the finishing engine builds today, before specifying any
effect.

Not for: specifying an effect from the refused list; use the workaround column
or route the shot elsewhere instead.

## Built

- **Clips**: a movie strip trimmed to a source range. Speed and
  ramps are retiming keys from the suite's speed map; a hold is a
  speed effect of zero; reverse is the strip's reverse.
- **Reframes**: `x`, `y`, `zoom` on a clip, a window into the source.
  One source becomes several angles (a 4K frame gives three 1080p
  crops with room to spare).
- **Joins**: `dissolve`, `dip` (colour in `props.color`), `push` and
  `slide` (`props.direction`), `wipe` (`props.angle`), `zoom`, `whip`,
  `light-leak` and `luma`. Any other kind is refused.
- **Grade**: clip and film grade as compositor node groups on the
  strip: slope, offset, power, contrast about mid-grey, saturation,
  then a look table (OpenColorIO file transform). The maths is the
  suite's own, on encoded values. Measured against the draft engine
  on a ramp: 52 dB PSNR for CDL and contrast and for the look table,
  33 dB with saturation 1.4.
- **Layers**: picture and film layers over the film, above the
  grade, with alpha over: a still, a PNG sequence, a movie with alpha.
  Studio layers are rendered over black and over white and straight
  alpha is recovered from the pair.
- **Sound**: strips on separate tracks with gain keys: level, fades
  and ducking (`duck: { by, db, attack, release }`). The sound of a
  picture clip is heard only at its own speed.
- **Export**: container, codec, quality, preset, audio codec and
  rate, GOP, from a delivery profile or the default.

## Refused by name

- A grade inside a mask (`local`).
- Stabilising and denoising (`fix`).
- The studio's finish steps (`finish`).
- Skin protection in a look.
- The audio of a clip that is ramped, held, reversed or not at 100%.

## Workarounds, in order

1. **Local grade needed** (a sky, a face): grade the whole clip to
   serve the main subject; if the shot fails, key or mask in a
   separate pass outside the engine and bring the result in as a
   picture or film layer. Say so in the job note.
2. **Shaky footage**: ask for a re-take or a locked shot; else
   stabilise in a separate Blender job (tracking-and-stabilisation.md)
   and import the stabilised clip as the source.
3. **Noisy footage**: denoise in a separate pass (compositor Denoise
   node, lens-and-finish-effects.md) and feed the clean file.
4. **Skin going orange in a look**: lower look strength or choose a
   neutral look; skin protection is not available.
5. **Ramped clip with sound that matters**: cut the sound as its own
   item in the sound plan; do not expect the clip's own audio.

## Device

The sequencer renders on the CPU. The compositor runs on the GPU
only where `nvidia-smi` lists one, else on the CPU, and says so. Every
render report names the Blender version, GPUs seen and `deviceUsed`.
Check `deviceUsed` before paying for a second render (render-engines
-and-cost.md).

## What this means for planning

- Plan joins from the nine kinds, not from a taste for effects.
- Plan every titled or lettered element as a layer, not a Blender
  text object (arabic-and-uae.md).
- An effect the pack describes (glow, grain, depth of field) is
  available to the film only through a separate pass or a layer
  until the engine lists it. Mark it `needs pass` in the plan.

## Choosing

Deepened 2026-12-14.

- A join: pick from the nine kinds listed; not an effect from
  the refused list.
- A local grade, stabilise or denoise need: a separate pass outside
  the engine, imported as a layer or a clean source; not a
  refused step.
- A clip whose own sound matters and is ramped: cut the sound as
  its own item; not the clip's audio.
- Near alternative: the draft engine or Resolve for an effect the
  engine does not list; mark it `needs pass` in the plan.
