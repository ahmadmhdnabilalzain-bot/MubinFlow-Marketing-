# Production quality, part 2: qualities 7 to 11 and the lists

Continues `quality.md` (same method, same verdict words). Written
2026-12-10. Nothing here was generated or bought.

## 7. On-screen text and Arabic type

**Category delivers.** Crisp brand type, exact logo lock-ups,
animated titles and an end card, in English and Arabic, laid by a
designer; Arabic that joins, aligns right and mirrors the layout.
Global films add this in finishing, never in the camera.

**Chain today.**
- The packs never ask a film model for text: "never ask a film model
  for readable text, a logo or Arabic script" (`higgsfield/prompting-
  video.md`, `uae-use.md`). Text is added in the template stage.
- Arabic titles: `video-editing/arabic-titles.md` sets direction per
  line, a font family with both scripts, right-to-left motion and
  mirrored layouts, and says an agent cannot judge Arabic shaping: a
  person who reads Arabic confirms every row.
- Motion type in code: `motion-design/` (Remotion, Hyperframes,
  FFmpeg assembly, `kinetic-type.md`, `end-cards.md`, `logo-
  reveals.md`); the real logo file is placed, not generated.
- Blender has its own Arabic path (`blender/three-d-arabic-text.md`).

**Verdict: Match.** This is the same method the category uses: real
fonts, real logo files, laid over footage. The condition is a human
Arabic reader on every Arabic row, which is a step, not a gap.
**Closes it.** Nothing to close beyond that step on the test.

## 8. Upscaling, clean-up, compositing, grade, sound, music, VO

**Category delivers.** Clean plates, comped product and set
extensions, a graded film with matched skin, a designed mix (foley,
ambience, impacts), a scored track and a human voice-over, finished
to a loudness target.

**Chain today.**
- Upscale: the media-generation pack says no tier should be upscaled
  past the ceiling, names an app upscaler as "[unverified]" for
  callable use, and found no upscale endpoint on the Higgsfield pages
  read (`media-generation/transformations.md`). Listed failures:
  smeared texture, plastic faces, flicker. Status: unverified.
- Clean-up and composite: edit suite does denoise, steady, mask and
  titles; it refuses cut-out, relight, removal and enlargement; the
  finished composite is a person's work in a desk tool
  (`compositing/tools.md`). Generative edit exists as Seedance 2.5
  video-edit and Genjutsu object swap (`seedance-2-5.md`,
  `genjutsu.md`) but both redraw the object.
- Grade: a strong pack (`colour-grading/`: CDL and LUT discipline, scopes,
  skin range, faults of generated footage, platform re-encoding) that
  needs Resolve or Blender to apply; HDR is off by default.
- Sound: `sound-design/` writes the design; ElevenLabs makes sound
  effects (0.5 to 30 s, `eleven_text_to_sound_v3`), music (`music_v2_5`,
  prompt or section plan, instrumental option) and speech (Eleven v4)
  (`sound-design/tools.md`, `elevenlabs/models-and-limits.md`).
  Loudness to target: `video-editing/loudness-standards.md`.
- Voice-over in Arabic: v4 lists Arabic, but no page names a Gulf
  accent setting; the accent comes from the voice's own training
  audio; the platform states no accuracy figure; a native listener
  must judge (`elevenlabs/arabic-and-gulf.md`). Generated Arabic is
  "unreliable in dialect and diction" (`higgsfield/uae-use.md`).
- Native audio from the film models is a generic bed; the pack says
  set it false for drafts and build the track separately.

**Verdict: Close.** Grade, effects, music and English voice: Close to
Match on paper. Upscale, real compositing and Gulf Arabic voice are
the open items.
**Closes it.** Verify an upscaler on one clip and record it; give the
film editor a desk tool run by a person for hero shots; choose and
audition two Gulf-Arabic voices with a native listener before any
client use.

## 9. Edit rhythm and finishing to the brand's look

**Category delivers.** A cut that lands on the beat, a hook in the
first second, an end card that holds, one finish (grade, grain,
type) that is recognisably the brand's.

**Chain today.**
- Craft is deep: `video-editing/rhythm-by-format.md`, `cutting-
  craft.md`, `music-editing.md`, `variants-and-sound-off.md`,
  `video-production/structure.md`, `story-craft.md`, `formats-and-
  trends.md`.
- The brand's look: `colour-grading/frameworks/looks-by-sector.md` and
  `playbooks/build-a-look.md`; brand across media
  (`brand-across-media.md`).
- Limit stated in `higgsfield/judging-output.md`: an agent cannot
  watch film; it checks sampled frames, file data and the brief, and
  says what needs a person. Rhythm and feel are `viewer-or-person`
  in the editing pack. So no step proves rhythm without a person.

**Verdict: Close.** Method matches; proof needs a person watching.
**Closes it.** A named human reviewer watches the cut at full size,
sound on and off, on a phone, before it goes to a client.

## 10. Speed and cost per finished 15 s, 30 s and 6 s film

**Category delivers.** Weeks and a production budget per hero film;
cut-downs and versions cost extra days each.

**Chain today (credit door, estimates from the pricing page).**
Seedance 2.5 1080p is 80 credits per 5 s, 720p 35; Wan 3.0 480p draft
3.75; a still on GPT Image 2.6 1.75 (`higgsfield/pricing-and-
estimates.md`). On Plus (USD 49 for 1,000 credits) a credit is about
USD 0.049, about AED 0.18 at 3.6725 AED per USD.
- A 6 s film: 2 shots finished at 1080p, 160 credits, AED 29 before
  retries; with the pack's cap of two attempts per step, up to AED 58.
- A 15 s film: 4 shots, 320 credits, AED 58 before retries; up to AED
  115 at the cap. Add stills, drafts, music, effects and voice: see
  `test-plan.md`.
- A 30 s film: 7 to 8 shots at 1080p, 560 to 640 credits, AED 100 to
  115 before retries; up to about AED 230 at the cap.
- Wall time per generation, queue time and the price of a tier are
  not on the pages; "measure and record" (`catalogue-video.md`). The
  API door and the credit door do not reconcile (pricing file).
- Speed and variants are where the chain is strongest: aspect ratios
  and a 6 s cut-down re-use the same footage.
Cost of the live-action category is not measured here; the comparison
is by kind (a shoot against a render), not a figure.

**Verdict: Match** on cost and cut-down speed; wall time unmeasured.
**Closes it.** The paid test records every wall time.

## 11. Known failure modes of the routed models and the checks

**What the packs list.** Label letters change between frames; extra
or fewer fingers; liquids that float or reverse; shadows with no
source; identical objects change count; face morph on turns; teeth
merging; jump at 4, 5 or 10 s where a model joined segments; generic
music, speech that is not a language, a loop seam; drift late in the
clip; waxy skin; banding; flicker; mirrored or garbled Arabic
(`higgsfield/judging-output.md`, `colour-grading/frameworks/generated-
footage-faults.md`).

**Checks that exist.**
- Sample frames at start, quarter, half, three quarters, end, at full
  size; score 0 to 3 on brief match, product fidelity, motion,
  technical finish, brand fit, text and legal; ship at no zero and a
  mean of 2.5 or more; a zero on product or legal rejects
  (`judging-output.md`, `media-generation/scoring-sheet.md`).
- Product fidelity is a hard gate (`product-fidelity.md`); the
  film editor's measures catch flicker (1.5 per cent frame-to-frame
  luma) and banding; the editing pack's `final-check.md`.
- Attempt cap: two attempts per step, twice the estimate per piece
  (`media-generation/attempt-budget.md`).

**Gap in the checks.** Nothing automatic catches a label that
changes mid-move, a count that changes or an impossible pour; they
rest on sampled frames and a person. Five sample frames can miss a
two-frame glitch.

**Verdict: Close.** The checklist is sound; coverage of motion faults
needs more than five frames.
**Closes it.** A frame sampler at 8 to 12 fps for the product shot
and the label region, with a person scrubbing those clips; a defect
log kept per model so the bench grows.

## Where we beat the category

Said plainly, from the packs and the arithmetic above:
1. Cost and time per version: a 15 s film in the low hundreds of AED
   of generation credit and a 6 s cut re-uses it; a shoot cannot.
2. Variants: ratios, cut-downs, sound-off and bilingual versions from
   one set of footage (`variants-and-sound-off.md`).
3. Shots that need no set: a long single move up to 30 s on Seedance
   2.5, macro and impossible camera paths, a Gulf location without a
   permit (the packs warn that landmarks need real references).
4. Arabic and English finishing as one pipeline with right-to-left
   motion rules, which many global spots do by hand late.
5. A written gate on every shot: product hard gate, attempt cap,
   score sheet, defect log. This is process, not picture.
6. Iteration: five drafts at 480p cost less than one finished shot.

## Where we do not yet

1. The exact product in motion: shoe in a sprint, cup lifted and
   poured; no proof the label survives; real compositing needs a
   person and a desk tool.
2. People: one face, hands on product, sport physics and sweat.
3. Micro-texture and physics: skin pores, crema, steam, splash.
4. True high-speed slow motion and a native 24 fps cinema look; the
   pack gives no fps or bit depth for Seedance output.
5. A verified upscale; a 4K 10-bit hero master.
6. Gulf-Arabic voice-over that a native listener has passed.
7. Proof: no run on our own account; every verdict above rests on
   pages and judgment until the paid test in `test-plan.md` is run.

## Pack gaps found (for the lead; no pack edited)

- `higgsfield/` and `media-generation/model-parameters.md` give no
  native fps, bit depth or per-tier wall time for Seedance output.
- Cinema Studio's camera fields are not in the adapter (`adapter.md`).
- No verified upscaler; transformations.md says "[unverified]".
- No pack measures label legibility or product drift on our account;
  `product-fidelity.md` says the pages do not state it.
- `compositing/tools.md`: cut-out and relight refused; no desk-tool
  runner exists for a hero composite.
- `elevenlabs/`: no Gulf voice form; no Arabic quality measure.
- No automated defect detector for label and count changes.
- Credit and API prices do not reconcile (`pricing-and-estimates.md`).
