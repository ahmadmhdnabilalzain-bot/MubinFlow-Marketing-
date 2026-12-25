# Production quality: can AI footage match a global brand's film?

Written 2026-12-10 for PQ1 (LEDGER 4cm). Method: the packs were read;
nothing was generated, bought or fetched. What a global brand's film
delivers comes from general craft knowledge, no brand named. What the
chain delivers comes from the pack files named in each row. The packs
describe specs and routes: no real generation has been run on our own
account (LEDGER 4cm, 4cg), so every "today" line is a claim from
pages and judgment, not a measured result. Where a pack is silent or
dated, the row says so.

The chain: `skills/higgsfield/` (the generator: Seedance 2.5 and 2.0,
Wan 3.0, Kling 3.0, Cinema Studio 4.0, Genjutsu), `generation-
specialist/` and `media-generation/` (plan, request sheets, attempt
cap, judging), `video-production/` (craft), `video-editing/` (cut,
titles, mix, export), `colour-grading/`, `compositing/`, `sound-design/`,
`elevenlabs/` (voice, music, effects), `motion-design/` (titles and
end cards in code), `blender/` (3D product and finishing).

Verdicts: **Match** (a person at the brand could not fault it on this
quality), **Close** (visible to a trained eye; a named step closes
it), **Gap** (a global brand would see it; what closes it is stated).

## Verdict table

| # | Quality | Verdict |
|---|---------|---------|
| 1 | Resolution, frame rate, bit depth, delivery | Close |
| 2 | Shot length and one look across a film | Close |
| 3 | Product fidelity | Gap |
| 4 | People, hands, motion of sport and pour | Gap |
| 5 | Camera, lenses, depth of field, slow motion | Close |
| 6 | Light and texture | Gap |
| 7 | On-screen text and Arabic type | Match |
| 8 | Upscale, clean-up, composite, grade, sound | Close |
| 9 | Edit rhythm and finishing to the brand | Close |
| 10 | Speed and cost per finished film | Match |
| 11 | Failure modes and the checks that catch them | Close |

Counts: Match 2, Close 6, Gap 3. The first six qualities are below;
7 to 11, the two lists and the verdict on the whole are in
`quality-2.md`; the paid test plan is `test-plan.md`.

## 1. Resolution, frame rate, bit depth, delivery

**Category delivers.** Social films exported 1080 x 1920 (9:16),
1080 x 1350 or 1080 x 1080, H.264, 24 to 30 fps, a loud clean mix;
a hero film online at 4K or 2K from a 10-bit master, graded in a
cinema-style 24 fps, with several aspect cuts and a 6 s cut-down. The
platform re-encodes everything, so the viewer sees about 1080p.

**Chain today.**
- Pixels: Seedance 2.5 to 1080p, 4 to 30 s, ratios 16:9, 9:16, 1:1,
  4:3, 3:4, 21:9 (`higgsfield/seedance-2-5.md`). Seedance 2.0 reaches
  4k, 4 to 15 s (`seedance-2-0.md`); Kling 3.0 has a 4K tier; LTX
  Fast 4k at 6, 8 or 10 s (`catalogue-video.md`). Cinema Studio 4.0
  stops at 720p (`cinema-studio.md`).
- Delivery: `video-editing/export-and-delivery.md` makes one master
  and cuts each destination at its ceiling, never above it
  (`platform-specs/delivery-ceilings.md`). Master codec is ProRes
  family, 10-bit 4:2:2 at the project rate.
- Frame rate: no `fps` field on Seedance 2.5, 2.0 or Cinema Studio
  (`seedance-2-5.md`); only LTX shows `fps` 24, 25, 48, 50
  (`other-video-models.md`). The pack states no native rate for
  Seedance output: silent. Conform at the edit (`conform-and-
  interchange.md`).
- Bit depth: generators return an MP4 (or MOV on 2.5 text-to-video,
  `output_format`); the pack gives no bit depth. A 10-bit master made
  from an 8-bit source still bands (`colour-grading/frameworks/generated-
  footage-faults.md`: "steps already in an 8-bit source stay").

**Verdict: Close.** Social and web at 1080p: Match. A 4K, 10-bit,
true-24 hero film: Gap.
**Closes it.** Measure the native frame rate and bit depth of each
route on the first paid test and write them into
`model-parameters.md`; use Seedance 2.0 4k only for a hero cut;
grain and dither before the final encode (colour-grading rule); an
upscale step only after its tool is verified (see 8).

## 2. Shot length and holding one look across a film

**Category delivers.** A 15 s film holds 6 to 12 shots, many under
2 s; one grade, one lens character, one light logic from first frame
to end card, because it is one shoot.

**Chain today.**
- Length is not the limit: Seedance 2.5 does 4 to 30 s per call, Wan
  3.0 2 to 30 s, Kling 3.0 3 to 15 s (`catalogue-video.md`). The
  shortest shot is 4 s on Seedance 2.5, so a 1 s cut is made by
  trimming a longer take (`cutting-craft.md`).
- A look: each shot is a separate generation with its own white point
  and contrast, even from one prompt (`colour-grading/frameworks/
  generated-footage-faults.md`). Methods: one style frame and the
  same palette words, fixed model and tier across the set
  (`higgsfield/references-and-consistency.md`); shot matching by the
  `colour-grading/playbooks/match-shots.md`; a CDL and LUT with their
  space named (`cdl-and-lut-discipline.md`).
- No seed on Seedance 2.5 or most film models: a rerun differs
  (`seedance-2-5.md`). A winner cannot be regenerated, only kept.
- Light logic (a sun that moves between shots, shadows with no
  source) is a listed tell (`higgsfield/judging-output.md`).

**Verdict: Close.** Length is a Match; the look needs the grade to
rescue it and the colour-grading pack says some drift is only cured by
asking the maker for a new take.
**Closes it.** Generate the whole film on one model and tier from
one style frame; grade as one film with scopes; keep the hero take
of each shot; allow a time box for a grade match on every shot.

## 3. Product fidelity: the exact shoe, cup, logo, label, colour

**Category delivers.** The real product, exact stitching, sole
pattern, logo, label type and brand colour in every frame, often
shot on a real pack with a stand-in only for hands and action.

**Chain today.**
- The pack's own rule: a label is never generated as text; hold the
  real photograph and composite, or image-to-video from the client's
  photograph with a short slow move; reference-to-video "carries the
  highest risk of drift"; never a product from words alone
  (`media-generation/product-fidelity.md`).
- Higgsfield says exact preservation of a product, label or text is
  not guaranteed (`references-and-consistency.md`). Label drifts
  after 3 s on long clips; rotations over 90 degrees in 5 s smear
  labels (`prompting-video.md`). Brand colour: no model holds a hex;
  the grade and the renderer fix colour (`product-fidelity.md`).
- Composite route: `compositing/` says the finished composite is a
  person's work in a desk tool today; the repository edit suite
  refuses cut-out, relight and removal (`compositing/tools.md`).
  `blender/playbook-product.md` can render the exact product from a
  3D model, but a 3D model of a real shoe is not built by the chain.
- No page or run measures label legibility through a move on our
  account: untested.

**Verdict: Gap.** For a held, slow product shot the plan is sound
but unproven; for a shoe in a sprint or a cup poured and lifted it
is a Gap.
**Closes it.** A product bench on the first paid test (three
reference views, 5 s image-to-video, label legible at the last
frame); shoe and logo laid over the generated plate by a person in a
desk compositing artist with the real photograph; a 3D model for hero moves;
generate wide and cut to the real pack for close-ups.

## 4. People: one face and body, hands, motion of sport and pour

**Category delivers.** One athlete or one barista across all shots;
believable hands, grips and fabric; limbs and joints that move with
weight; a pour that falls, splashes and settles correctly.

**Chain today.**
- Character across shots: Seedance 2.5 and Wan 3.0 reference-to-
  video, or a Soul ID for a long-run character
  (`choosing-a-model.md`, `references-and-consistency.md`). Face
  changes between shots: restart from the same still, not from the
  last frame of the previous clip. Face morph on turns, teeth
  merging, extra fingers are listed tells (`judging-output.md`).
- Hands: "avoid close hands holding small items" (`prompting-
  video.md`). Liquids: "pour from a stated height into a stated
  vessel". Liquids that float or reverse are a tell.
- Sport: Genjutsu motion transfer moves a real clip's motion onto a
  new subject from 1 to 8 pictures (`genjutsu.md`), which suits
  athletic motion if a motion clip exists. No page tests running,
  jumping or ball physics: silent.
- Gulf casting: models default to Western faces; national dress is
  often rendered wrongly (`higgsfield/uae-use.md`).
- Scope note: LEDGER 4cm excludes the people themselves from the
  test; this row is about the footage of any person we depict.

**Verdict: Gap.** One face held for a 15 s film in short shots is
plausible; sport motion, hands on product and a clean pour are the
weakest ground.
**Closes it.** Short shots cut on action; a locked Soul ID or
reference set; motion transfer from a real reference clip; frame the
hands out where the story allows; judge sampled frames at full size
and refuse faults to the maker (`media-generation/second-attempt.md`).

## 5. Camera: moves, lenses, depth of field, slow motion

**Category delivers.** Deliberate moves (dolly, crane, whip), real
lens character, shallow depth that falls off naturally, high-speed
slow motion that keeps detail and motion blur.

**Chain today.**
- Cinema Studio 4.0 exposes about 30 camera moves, five lens looks,
  three apertures, four camera models and light and era controls
  (`cinema-studio.md`). Limit: 480p or 720p only. The adapter sends
  none of the creative fields (`adapter.md`), so today they are not
  used: a Gap in wiring, not in the model.
- Other models take camera words in the prompt; name the move once
  (`prompting-video.md`). `video-production/camera-movement-and-
  lenses.md` holds the craft.
- Slow motion: no high frame rate on Seedance or Wan; the retime
  filter `minterpolate` "tears on real footage and is not offered
  for client work" (`compositing/tools.md`). A slow-motion look on
  everything is a listed tell (`judging-output.md`). Real slow-mo
  from 120 fps capture has no equivalent here.

**Verdict: Close.** Moves and lens looks: Match on paper; slow
motion with micro detail (a splash, a heel strike): Gap.
**Closes it.** Wire the Cinema Studio fields into the adapter; take
the look at 720p as a plate and re-make the keepers at 1080p on
Seedance 2.5; ask the models for the slow move in the prompt and
verify frame by frame; a person's desk retime tool for speed ramps.

## 6. Light and texture: skin, fabric, liquid, sweat, crema, steam

**Category delivers.** Pores, sweat sheen, fabric weave, crema
bubbles, steam that curls and lifts, specular highlights placed by a
lighting designer; the look that sells "premium".

**Chain today.**
- Listed faults: waxy skin, plastic skin, over-smooth look, banding,
  flicker, "AI orange and teal" (`colour-grading/frameworks/generated-
  footage-faults.md`, `judging-output.md`). The film editor cure is
  grain at 1 to 2 per cent and local contrast; "grain does not make
  pores"; the true cure is a better source.
- Steam and liquid physics: named as risks; no pack tests them.
  `blender/three-d-simulations.md` can simulate fluids and smoke
  headlessly, and a 3D plate can be composited, at render cost
  (`render-engines-and-cost.md`).
- A named light source in the prompt fixes flat look
  (`prompting-video.md`, diagnosing).

**Verdict: Gap** on skin, liquid and steam micro-texture; Close on
fabric and broad light.
**Closes it.** Light named in every prompt; macro shots generated as
plates and enhanced with real texture overlays (a compositing artist task);
steam and pour as 3D or stock plates where the model fails; the
film editor rules above; refuse waxy shots rather than paint over them.
