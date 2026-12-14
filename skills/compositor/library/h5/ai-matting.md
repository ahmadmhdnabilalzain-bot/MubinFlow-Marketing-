# AI matting and segmentation

Verified: 2026-12-14

When you need X, read from the line of Y:
- A mask of one subject in a clip from a click: "SAM 2".
- A person with soft hair and motion blur: "Matting models".
- A single still: "Stills".
- May we use it, and on whose machine: "Licences".
- Which model for which brief: "Choosing".

## When to use

Use when there is no screen, or a screen shot badly, and a subject
must be cut out of film or a still. A segmentation mask is a hard
shape; a matte has soft edges and partial alpha. Most models give
the first; the second needs a matting model or a refine step.

## SAM 2 (segmentation, prompts, tracking)

- What it does: a click or box on one frame gives a mask, and the model
  carries it through the clip as a masklet. It tracks several objects
  and takes new prompts after tracking starts [S7200].
- Rule: prompt on the frame where the subject is clearest; add a
  positive click on every part that is missed and a negative click on
  every part that leaks; propagate; scrub and add clicks where it
  slips. Never trust a propagated mask past a cut or a full occlusion.
- Start: the large 2.1 checkpoint for a hero shot; the smaller ones to
  test the idea [S7200].
- Depart when: the edge is soft (hair, fabric, motion blur). The mask
  is binary or nearly so; turn it into a trimap (a band around the
  edge, unknown inside it) and give that to a matting step.
- Trap: a mask that flickers 1 to 2 px at the edge frame to frame.
  Run the flicker measure (`frameworks/matte-quality.md`) before
  accepting.

## Matting models (soft alpha)

- Robust Video Matting: a recurrent model for human subjects that
  needs no mask or trimap, and runs at 104 FPS at HD and 76 FPS at 4K
  on a GTX 1080 Ti with a downsample ratio of 0.25 at HD and 0.125 at
  4K [S7201]. Good for a person in a talking shot; not for objects.
- MatAnyone: matting from a first-frame mask, built for video [S7205].
  Licence is non-commercial (see "Licences").
- Rule: matte a clean copy at the model's working size, then upscale
  the alpha and refine the edge on the full-size plate with the
  original's colour (edge extend; `matte-craft-2.md`).
- Start: downsample ratio set so the short side the model sees is
  about 512 to 1080 px [S7201 gives the ratios; the range is judgment].
- Depart when: two people overlap, hands cross the face, or the
  subject wears the colour of the background. Fix by hand.
- Trap: a model matte has no motion-blur logic. A fast arm gets a
  hard edge on a blurred plate. Soften the matte by the blur length
  (`camera-match.md`).

## Stills

- BiRefNet gives a high-resolution cut-out of a still, MIT licence
  [S7206]. For a product shot it often beats a manual path on fur,
  mesh and chains; for glass and liquid it fails (opaque result).
- Rule: a still cut-out for a client pack always gets a human edge
  check at 200% on white, black and the final background.

## Licences

A model has a code licence and a weights licence; read both on the
day. Findings read today:

- SAM 2 code: Apache 2.0 [S7200]. RVM code: GPL-3.0 [S7201]; running it
  as a tool is not the same as shipping it inside a product. This is
  not legal advice and not a claim of compliance.
- MatAnyone and ProPainter: S-Lab licence 1.0, non-commercial only
  [S7205] [S7204]. Not for a paid client job without written
  permission. The weights of other models may add limits; the hosting
  page decides, and where a page was not readable, say so in the log.
- BiRefNet: MIT [S7206]. Depth Anything V2 Small: Apache 2.0; Base
  and Large: CC-BY-NC-4.0 [S7202].
- Log each model in `frameworks/licensed-element-log.md`: name,
  version, licence read, date, use.
- Needs the owner: any rented GPU or hosted model with a fee. Nothing
  is bought here.

## What was run here

No GPU and no weights are installed, so no model was run; weights are
binaries and the brief forbids downloading them. What ran: the flicker
and edge measures on synthetic mattes (see `matte-craft-2.md`). A
hand-held run of a model is done by the owner's chosen service or a
person, and the result is held for machine check.

## Choosing

- Fits a person, no screen, a talking shot, HD: Robust Video Matting
  first (licence: check GPL use), then a hand fix on the rim.
- Fits any object or moving product with a first-frame prompt: SAM 2
  with a trimap step. Not RVM; it is for people.
- Fits a still product pack: BiRefNet then a human check. Not for
  glass or liquid.
- Fits a paid job: only a licence read as permitting it. Not
  MatAnyone or ProPainter without permission.
- Does not fit: hair against a similar colour, crossing hands, fast
  motion with a long shutter. Choose roto by hand or reshoot.
- The profession's practice and the models' own pages are ideas, not
  standards.
