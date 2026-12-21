# Playbook: logo sting and 3D type

Verified: 2026-12-14 (read in full; the worked example is a calculation,
not a render; arithmetic re-done: 96 frames x 1.5 s x 2 lock-ups =
288 s, 0.08 h, USD 0.087 at 1.09, 0.105 with 20 per cent, AED 0.39,
so AED 1 is a ceiling; alpha encodes were run in `b4-logo-and-type-3d.md`
[S19011]).

Read for: a 3 to 5 second logo or wordmark animation with an alpha
channel, from brief to FFmpeg finish. Methods:
`b4-logo-and-type-3d.md`; Arabic: `three-d-arabic-text.md`.

Fits: a 3 to 5 second logo or wordmark animation with an alpha channel, from
brief to FFmpeg finish.

Not for: a product film or a loop, which have their own playbooks
(b4-playbook-product.md, b4-playbook-loop.md).

## Trigger

The client's vector logo (and Arabic version if any), brand colours,
the needed length, and where the sting is used (intro, end card,
overlay).

## Steps

1. **Collect and check rights**: vector file, colour values, permission
   to animate (`../compliance/SKILL.md`). Done when each is on the
   job note.
2. **Prepare the vector**: strokes to filled outlines; one path per
   piece to move; names kept.
3. **Build the mesh**; extrude to the depth rule; front-view overlap
   check at 99% or better; palette check.
4. **Choose the devices**: one for the symbol, one for the wordmark;
   hold on the master artwork.
5. **Light and material** (`b4-logo-and-type-3d.md` section 4).
6. **Draft**; then final PNG sequence with alpha.
7. **Finish** in FFmpeg; deliver the masters and a preview.

## FFmpeg finish

- ProRes 4444 master with alpha; WebM VP9 alpha for the web; an MP4
  preview over the brand backdrop (`b4-logo-and-type-3d.md` section 6).
- Sound: a short sting from the sound pack, mixed at the end.
- Name files by client, version and length.

## Quality gate

- Overlap score and palette check pass; the hold frame is the master.
- No change to the logo's shape, spacing or colour.
- Alpha edges clean over light and dark (test over both).
- Arabic read back by the Arabic editor; no raw string text object.
- Seam identical if the sting loops.

## Worked example (invented business)

Ghaf Studio, an invented design studio in Dubai, wants a 4-second sting
with English and Arabic lock-ups, as alpha clips.
- Symbol of three pieces assembles in 1.2 s; the wordmark wipes in over
  0.6 s; hold 1.5 s on the master. The Arabic wordmark is shaped
  outside Blender and imported as curves, and animated as one word.
- Render: EEVEE, 96 frames each, 1.5 s a frame, two lock-ups: 288 s,
  0.08 h, USD 0.09; with 20% about USD 0.11, AED 0.4, so AED 1
  [S23][judgment].
- Finish: ProRes 4444 masters, WebM alpha, MP4 preview over the dark
  brand backdrop.
- Gate: overlap 99% or better; Arabic read right to left.
- Why it fits: a three-piece symbol suits assembly; a swing suits only a flat
  mark, chrome suits no matte studio identity, flat motion would lose the depth
  the intro needs.

## Failure modes

- A "close enough" logo: no overlap check.
- Edge fringes: alpha premultiplied twice; check the matte.
- Arabic letters unjoined: a raw string in a text object.
- Colour shift: the view transform changed the brand colour.

## Choosing

Deepened 2026-12-14, read in full; no setting here beyond those the
linked method file reads.

- A flat brand mark that must stay exact: extrude the client's
  vector and check the overlap in front view; not a re-drawn
  "close enough" copy.
- Arabic in the mark: the shaped outlines route
  (three-d-arabic-text.md); not a text object with a raw string,
  which leaves letters unjoined.
- A sting for editors: PNG sequence or ProRes 4444 with alpha;
  not an H.264 on black.
- A short title card with no depth: motion design (design in
  Remotion or HyperFrames); not Blender, whose gain is lighting and
  depth.
