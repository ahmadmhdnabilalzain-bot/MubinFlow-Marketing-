# Playbook: graphics over film

Verified: 2026-12-06

## Trigger

Type, a logo, a price, a shape, a stamp or an animated element sits
over moving picture, and the piece declares it as compositing (not as a
title in the edit).

## Who owns what

Titles and captions as text, their timing with the voice and Arabic
lettering belong to the Film Editor and the video-editing pack. You
own graphics that must be married to the shot: a mark on a surface, a
logo reflected on glass, an outline around a moving subject, a lower
shape tracked to a product, a screen replaced on a device.

## Inputs

The shot, brand assets with licence lines, the design tokens from
`brand-guidelines`, the platform zones from `platform-specs`.

## Steps

1. Say which kind it is: a layer on the picture (screen space), or a
   thing in the scene (scene space). A logo on a wall is scene space; a
   price badge is screen space.
2. Screen space: place by the safe zones of the platform; contrast of
   text against the picture at least 4.5 to 1 measured on the busiest
   frame under it [S30] (use a scrim if needed); keep out of the top and
   bottom bands the platform covers. Sizes come from `platform-specs`.
   Test on light, not on codes: a contrast figure made by dividing
   encoded values, or by averaging a bright and a dark area in code
   space, misleads. Convert to linear luminance first, then take
   (L1 + 0.05) / (L2 + 0.05) [S58]. White type over a wall at 70 per
   cent of the code scale is 2.1 to 1, not the 1.4 a code ratio gives;
   at 50 per cent it is 4.0 to 1 against 2.0 (arithmetic on [S58]).
   So 4.6 on a sunlit exterior means a dark spot was sampled or a
   scrim is working: sample the brightest 32 px patch under the type
   [judgment].
3. Scene space: track (track and attach), then match perspective,
   light, softness and grain. A logo on a surface takes the surface's
   texture: multiply, with the plate's highlights kept on top.
4. Real words, real type: letters on screen are set by the type
   engine as live text from the Arabic brand sheet or the copy; never
   asked of a model. If a generated shot carries malformed letters,
   cover them with correct artwork or change the shot.
5. Animation numbers come from the motion-design pack; keep to one
   curve family for the piece.
6. Check legibility on a phone-size view for the full duration of
   the graphic, not only the first frame.
7. Check the graphic with the sound off: it still makes sense.

## Choosing

- Screen space (a layer on the picture): price badges, titles, lower
  thirds; place by the platform's safe zones.
- Scene space (tracked into the shot): a logo on a wall, a screen
  replaced; needs a track, light on the element and reflections.
- Near alternative: type set by the designer and laid in the edit; fits
  all real words in Arabic or Latin, since a model must never draw
  letters.

## Decision points

- Logo must be in the product's reflection but the plate has none:
  add a faint reflection (10 to 20 per cent) only if the surface is
  glossy. [judgment]
- Graphic overlaps a face: move it. A face always wins.
- A bilingual graphic: Arabic reads right to left; place the Arabic
  where reading starts. The Arabic is set separately, never mirrored.

## Quality gate

Safe zones respected; contrast measured; the graphic does not slide;
brand colours match the tokens within 2 levels of each channel
[judgment];
the licence line exists for every brand asset.

## Output

Row in the `composite-pass`; the graphic's source file reference.

## Failure modes

- A tracked logo with no light on it: a sticker.
- A stroke or glow that clips into white on a bright plate.
- Graphics placed before steadying, then shifted.
- Text in the picture drawn by a model.

## Effort

A screen-space graphic: 15 minutes. A scene-space graphic with track
and surface match: 1 to 2 hours. [judgment]

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Fusion is the node page inside DaVinci Resolve (node tree; merge, insert,
  mask, adjust, fine-tune animation), GPU accelerated, with FBX and Alembic
  import; the page lists Resolve free and Resolve Studio 21 at $295, a page
  price read today, quote it only as that [S16451].
- Blender 5.3 (released 10 November 2026): compositor effects stack, playback
  caching up to 2x faster on GPU, Kuwahara up to 10x faster; Cycles Principled
  BSDF gains Dispersion, anisotropic glass roughness and an NVIDIA DLSS
  viewport denoiser [S16452].
