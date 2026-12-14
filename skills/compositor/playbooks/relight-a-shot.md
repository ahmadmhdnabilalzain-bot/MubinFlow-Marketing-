# Playbook: relight a shot

Verified: 2026-12-06

## Trigger

A plate's light does not suit the subject or the scene around it: a
cut-out lit from the wrong side, a face too flat, a product with no
highlight, a shot that must match its neighbours' light.

## Inputs

The shot, the neighbouring shots, the `look` of the grade (if the
grade pass exists, read it; grade is the Colourist's), the brief.

## What the bench can and cannot do

Relighting that moves or adds a light is refused by the edit bench
until a service is connected: a grade changes the whole picture, not
where light falls. The bench can do a shape-masked local correction
(a lift, a balance, a vignette). Anything more is a service or a
person. See [who does the work](../frameworks/who-does-the-work.md).

## Steps

1. Say what is wrong in light terms: direction, hardness, colour,
   contrast ratio, a missing highlight or a missing fill. Done when
   it is one sentence.
2. Choose the lightest fix that serves:
   - a local correction under a soft mask (a window of light on a
     wall, a darker corner, a lifted face): bench;
   - a painted highlight or an edge light on a cut-out, matched to
     the plate's key side: bench or a person;
   - a change of direction on a person or object in motion: a service
     or a person; or a new shot.
3. Keep the correction inside the plate's logic: one key direction,
   shadows fall away from it, colour of light consistent with a source
   that exists (a window, a lamp, a street).
4. Measure: luminance ratio between the lit and shadow sides of the
   subject before and after, and the colour of highlights and shadows
   against the plate's. Targets in the
   [light framework](../frameworks/light-shadow-reflection.md).
5. Check skin: relighting a face changes skin tone; leave tone to the
   Colourist and ask for a hold on the grade for that shot if the
   change is large.
6. Compare with the next and previous shots at normal speed; the light
   must not jump at the cut.

## Choosing

- Local correction under a soft mask (bench): fits a window of light, a
  darker corner, a lifted face on a still subject; does not fit a
  moving subject or a change of key direction.
- Painted highlight or edge light on a cut-out: fits a still or slow
  subject whose key side is clear; does not fit a hair edge in motion.
- Service or person: fits a moving subject that needs a new light
  direction; costs a paid task, so it needs an estimate first.
- New shot: fits a hard shadow across a face in a generated shot; it
  is cheaper than any repair.
- Near alternative: a grade (Colourist) when the whole piece needs the
  mood; a relight cannot do that, and a grade cannot move one light.

## Decision points

- The change is a mood for the whole piece: it is a grade (Colourist),
  not a relight.
- A face needs relighting and the face is a real person's: keep it
  honest; ordinary clean-up only; larger changes need consent on file.
- A hard window shadow across a face in a generated shot: new shot is
  cheaper than a repair.

## Quality gate

Direction of key light agrees across the subject and the plate; no
shadow cast against the key; masks have no visible edge; neighbours'
light agrees at the cut.

## Output

Row in the `composite-pass`: relight, the method, the measures and the
before and after.

## Failure modes

- A highlight painted on the wrong side.
- A vignette that becomes a visible mask on a pan.
- Skin lifted until it is waxy.
- A second light source that nothing in the scene explains.

## Effort

Local correction: 30 to 60 minutes a shot. Service or person for a
moving subject: ask the Creative Director for time. [judgment]

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nuke 17.1: SplatRender can relight Gaussian Splats with Direct, Point and
  Spot lights, with shadow Strength, Softness, Resolution, Bias, Depth
  Quality, Depth Range and Cutoff; the release index runs 14.0 to 17.1
  [S16450].
- Blender 5.3 (released 10 November 2026): compositor effects stack, playback
  caching up to 2x faster on GPU, Kuwahara up to 10x faster; Cycles Principled
  BSDF gains Dispersion, anisotropic glass roughness and an NVIDIA DLSS
  viewport denoiser [S16452].
