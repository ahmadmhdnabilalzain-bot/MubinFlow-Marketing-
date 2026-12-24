# Enlargement and added frames

Verified: 2026-12-06

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## When to use

When a shot must be bigger or smoother than it was made. Not a way to
rescue a weak shot, and never routine: see the playbook
[enlarge and add frames](../playbooks/enlarge-and-add-frames.md).

## What each does

- **Plain resize**: scales pixels by interpolation; adds no detail. It
  is what the edit bench does when a clip is conformed to the canvas.
- **Enlargement by a model** (super-resolution): produces a larger
  image with detail that is inferred, not recorded; the image-
  processing family of methods builds a higher-resolution image from
  lower-resolution data [S11]. A face, a label or a pattern can be
  changed by the inference.
- **Frame interpolation**: synthesises frames between two; it can
  produce smooth motion and also artefacts such as a soft, "soap
  opera" look [S12]. FFmpeg's motion-compensated interpolation filter
  exists [S7]; this repository's edit bench does not offer it for
  client work because it tears on real footage.
- **Repeat or blend of frames**: adds no real frame. Not used in a
  delivered film (5ai); only in a draft preview for review.

## What is connected today

The edit bench refuses enlargement and added frames with a
`not-connected` answer. We use no generation upscaler: a 720p shot
goes into a 1080p film by a plain resize, nothing goes past 1080p
(5ay), and only Muse Video 2 and Happy Wan make video (4pa). A clip
reaches the timeline rate by true in-between frames, never repeated
frames, or the take is refused (5ai). Who does the work has the routes.

## Reading what a service costs

No price is held here: a vendor's price changes and none was read for
this pack. The price comes from the connected adapter and the signed
generation plan, dated; treat it as the estimate's input, never as a
promise, and count each test span as a paid request.

## Decision rules

1. Re-render before enlarging: where the source was generated, a
   second run at the right size beats an enlargement of the first.
2. Scale factor by plain resize: 720p to 1080p is 1.5 times; no
   film is enlarged past 1080p. [judgment]
3. Always test two seconds first: a face, an edge, a fine texture.
4. Faces: if the face after enlargement is not the face before, reject.
5. Text and labels: any change is a rejection.
6. Frames: ask what speed is needed; a ramp to 25 per cent needs a
   source at four times the final rate; otherwise do not slow it.
7. Enlarge before inserts. Retime the plate before inserts too, and
   put inserts, graphics and grain on at the output rate; a retimed
   composite smears the insert's edge and holds its grain. [judgment]
   Exception: an insert that must slow with the plate takes the
   plate's time map as data, not a retime of its pixels.
8. Record service, version, settings, factor and cost in the pass.

## Numbers for a check

- Structural similarity against the plain resize of the source, in the
  face and label areas: above 0.9 is a reasonable floor [S17]
  [judgment]. The score cannot tell whether detail is true: the blind
  viewers (`viewer-frames`) read the face and the label.
- Round trip: scale the result back down to the source size with the
  same plain resize and compare it with the source: the similarity
  should be above 0.95 [S17] [judgment]. A result that does not come
  back to its source has changed content, not only added detail.
- Flicker: luminance series of the enlarged shot against the source's:
  no new frame-to-frame jump above 2 per cent. [judgment]
- Time: seconds of service work per second of film, recorded.

## When the standard move is wrong

- A vertical short at 1080 x 1920 destined for a phone does not need
  4K. Enlarging it costs money and risks the faces.
- A film for a cinema or large screen is not made above 1080p; tell
  the Creative Director.

## Failure modes

- A face that subtly changes between frames after enlargement.
- Added frames across a cut.
- Interpolating after the insert is placed: the edge morphs.
- Paying for enlargement on a shot that is then covered by a graphic.
