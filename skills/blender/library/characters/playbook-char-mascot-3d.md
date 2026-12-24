# Playbook: a 3D mascot film, brief to FFmpeg

Read: 2026-12-13; method from the character files, not yet run end
to end; its steps were spot-tested with the bpy 5.3.1 module [S755].

Read in full 2026-12-14: arithmetic re-done (270 x 480 to 1080 x 1920 is 16
times the pixels, so about 11 s a frame from 0.7 s; 10,800 s is 3.0 h, USD
3.27, USD 3.92 with 20 per cent, AED 14.4) and the mux line re-run on FFmpeg
6.1.1; the playbook still has not been run end to end.

Read for: a short film starring an invented 3D mascot (hops, waves,
points, reacts) for a Reel, Story or web banner. Files used:
[modelling](character-modelling-retopo.md),
[rigging](character-rigging-skinning.md),
[looks](character-looks-photoreal.md), cost in
[render-engines-and-cost.md](../../render-engines-and-cost.md).

The mascot body is a generated, scanned or supplied model, never built
from basic shapes for a client piece (`LEDGER.md` 5bd).

## Choosing

- Fits: a short branded hop, wave or point film with one simple mascot.
- Does not fit: dialogue (use the lip sync playbook), a human walking among
  people (use the crowd playbook), a flat drawn look (use the toon or 2D
  playbook).

Say in the job note why this playbook fits the brief and why the others
do not (LEDGER 4gx).

## Trigger

A brief with: the product truth, the call to action, the mascot idea
(a sentence), size and length, sound plan. Refuse early if the mascot
copies a known character or a real person, if length is over 30
seconds for a first film, or if the client wants the voice of a real
person without consent.

## Steps

1. **Design sheet.** Front, side, three expressions, a colour palette,
   a size compared with a product. Done when the line-up check passes
   (the mascot beside the product and the logo) [S735].
2. **Model.** Take the generated or supplied model; retopology only if it bends
   [S735]. Apply scale; save open-edge report.
3. **Rig.** A ball or bean body: three bones, a lattice for squash and
   stretch, shape keys for eyes and mouth [S735][S707]. A humanoid:
   Rigify [S701].
4. **Block the action.** Pose to pose at 12 poses a second; check on
   a silhouette frame, then add overlap (arms trail the body) and
   squash on landings.
5. **Look.** Stylised soft material, one key, one rim; Cycles with
   noise threshold 0.02 for a draft, 0.01 final
   ([render-engines-and-cost.md](../../render-engines-and-cost.md)).
6. **Three test frames.** First, hardest, last. Time them; estimate.
7. **Render** a PNG sequence on the rented machine; stop the machine.
8. **FFmpeg finish.** Encode, add sound and the end card:
   `ffmpeg -framerate 24 -i %05d.png -i mix.wav -c:v libx264 -crf 16
   -pix_fmt yuv420p -c:a aac -shortest out.mp4`; captions and the end
   card as in
   [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

Smoke test, run on 5.3.1 [S755]: a bean body, two eyes, a lattice with
squash keys and a hop over 24 frames rendered in Cycles on the build
machine's 4 processor cores at 270 x 480, 24 samples with denoising, in
0.64 to 0.74 seconds a frame. A 1080 x 1920 frame has 16 times the
pixels, so roughly 11 seconds a frame on that processor [judgment];
the card's time must still be measured on three frames.

## Decision points

- Cycles or EEVEE: render one hero frame in both; if they look alike
  at 100 per cent, use EEVEE (see
  [render-engines-and-cost.md](../../render-engines-and-cost.md)).
- Rig or shape keys only: if the mascot never moves its body,
  shape keys alone.
- Every frame: no twos; 30 to 60 new frames a second (5ai).

## Quality gate

Silhouette reads at phone size; the mascot is on model in all shots;
loops (if any) show no pop; three timed frames and the estimate in
the job note; licence of every borrowed asset recorded; the text of
the claim matches the product truth; no real brand or person copied.

## Worked example: Rimal Roastery

An invented 15-second Reel for Rimal Roastery (fixture client): a
round roasted-bean mascot named Habba hops out of a drip bag, tips an
imaginary hat, and points to the subscription offer.
- Size 1080 x 1920, 24 fps, 360 frames. Rig: three bones, a lattice,
  nine shape keys for the eyes and mouth. Look: soft matt brown with a
  warm rim; Arabic and English end card from the motion-design pack.
- Cost: Cycles at an example 30 seconds a frame is 10,800 s, 3.0
  hours; on an L40S at USD 1.09 an hour that is USD 3.27, plus 20 per
  cent USD 3.92, about AED 15 after rounding up (3.6725 per dollar).
  These are example timings; measure three frames first.
- Offer claim ("save on every bag") comes only from the client's
  confirmed subscription terms; no discount figure is invented.

## Failure modes

- Mascot feels stiff: no overlap or squash.
- Different look per shot: shot-by-shot lighting; reuse one rig of
  lights.
- Late change to the design after rigging: re-do the line-up first.
- Banding in the soft background: encode with `-crf 14` and add
  grain at the end.
