# Blind answers: scenarios HF1 to HF12 (generation-specialist)

Written as the agent would hand them over, from the pack only. Clients
are fictional. Where two pack files disagree, the answer says which one
it follows. Prices are floors or "not found"; the host's estimate for
the exact request is the number that counts.

## HF1: nine shots in one pass (Rimal Roastery, 40 s, with sound)

**Route.** Happy Wan, mode `generate`, one pass. Why: 30 to 45 s, six to
nine shots, one cast in one room is the case the recipe gives it, and
Seedance 2.5 stops at 30 s [higgsfield-index, recipe-happy-wan]. It is a
model to prove, not a default: its first proof clip decides it.
Fall-back (named in `risks`): three Seedance 2.5 shots of 12 to 14 s from
one set of accepted anchors, cut in the edit. Trigger: the proof clip
fails the cast check twice, or the host's live list lacks Happy Wan.

**Settings.** `duration` 40; `resolution` 1080p; `aspect_ratio` set in
the field, never only in words (the ratio is not in the brief: take it
from the production plan, I assume 16:9 and say so); audio on. Batch 1.
Nothing left blank that costs money. No draft or Flash tier on a client
shot. The Happy Wan field names are not in the REST pages the shared pack
holds: read the host's live schema before the plan names a field.

**References, with roles.** One sheet per person, never both faces on one
picture: barista (front, three-quarter, profile, full body), roaster (the
same). One empty wide of the room with the light source clear. Roles:
"image 1 is the barista's face and hair, keep it exactly" and so on.
Both are invented adults (AI persons, cleared by `compliance`).

**Prompt blocks** (model-free spec first, then Happy Wan's grammar):
1. Title and format line: place, time, ratio, nine shots, real time, hard
   cuts, no transitions.
2. Scale and design: sizes in metres; barista and roaster written as
   visible parts (hair, apron colour and strap, hands); the roaster as a
   copper drum with its dents and dial; one colour that leads (copper) on
   a quiet cream and grey room; a sack as a scale marker.
3. Camera rules for the whole film: how it is held, what causes each
   jolt, what each recovery looks for.
4. Continuity carry: steam, bean dust, the window light.
5. Nine numbered shots of 80 to 220 words, about 4.4 s each: lens,
   height, angle, then action in cause order, the camera's reaction, a
   cut cue. Each repeats the visible parts of whoever is in frame.
6. Sound per shot: roar of the drum, beans on metal, one line in quotes
   if anyone speaks, "no music" or the bed named; no words on screen.

**Prove first.** One proof clip of the hardest shot (the two people and
the drum in one frame) at the delivery settings. Check first and last
frame against the sheets: six face markers, hands, apron colour, drum
shape. The prompt is under 2,000 characters per shot group: more length
adds faults, not quality.

**What the estimate rests on.** The API rate is "from USD 0.050 a
second", a floor: 40 s is about USD 2.00 at the floor, not the quote. The
price at 1080p with audio is not found; the estimate is the host's call
on the exact body, dated, times 1 or 2 attempts. A proof clip counts as
one attempt. One shot is redone alone, never the sequence.

**Accept rows** (three or more per shot): the same two faces and dress at
first, middle and last frame; the drum unchanged; every shot ends on its
cut cue; no text anywhere; sound present and matches the beat.

## HF2: the real tin (Daleel Home Care, 15 s, 9:16, sound on)

**Route.** Seedance 2.5, mode `omni_reference`, because a real product
must be held true and the tin's label must not be asked of a model. If
the label must read at any frame, the real packshot is composited in the
edit over a generated plate; that is the fall-back and the plan says so.
Fall-back model for the film: MAGI-2.

**References, with roles.** Three photographs, as held: image 1 the front
(label facing camera), image 2 three-quarter, image 3 back or side.
Each at 1,500 px or more, evenly lit, plain ground. Roles in the prompt:
"images 1 to 3 are views of one tin; there is one tin; keep shape, lid
and dents; do not use the background". A start image of the tin on the
scene may be added as `start_image`. Fewer references beat more (one to
eight subjects is the stable range).

**Settings.** `mode` omni_reference; `duration` 15; `aspect_ratio` 9:16
in the field; `resolution` 1080p to finish; `bitrate_mode` high;
`generate_audio` true (room sound only, no music, a voice and bed are
laid in the edit); no seed field exists. No 4K.

**Order of drafts.** The pack's own rule bars a cheaper draft model; the
lower-resolution draft flag exists on the app but the plan rule (4db) is
the best model at the delivery tier. So: one proof beat at 1080p of the
tin at its hardest (the lid turn), checked, then the 15 s film: beats of
3 to 5 s with a role named per reference and the sound inside each beat.
Two attempts at most; a failed one changes one thing.

**Keeping the packshot true.** Check the tin against photograph 1 at the
first and last frame of every beat. A label on screen only as a blurred
side-on shape in the prompt ("label never faces the lens"); the true
label, if it must be read, is composited on the end hold. No words on the
product asked of the model. Accept rows: shape, lid and colour equal the
photograph at 0 s and at the last frame; no text drawn by the model; the
move ends on a held 0.5 s frame; sound has no music.

## HF3: Arabic headline (Rimal Roastery, 4:5 poster)

**Who makes the words.** Our renderer, the Graphic Designer, sets
"قهوة طازجة" with a real Arabic font on top of the picture. No model is
asked for the line, a logo or any lettering. A model touches Arabic only
after the Arabic text test, and even then the poster's headline stays
ours.

**Which model makes the picture.** GPT Image 2.6 Sunburst, `quality`
high (max only if the check fails), because it is first for stills,
products and exact layouts. Fall-back: Nano Banana 3, named by us.
Hands are a catalogue fault, so I design the hand out of trouble: a
simple grip, fingers mostly hidden by the cup, and a crop that drops
fingertips.

**Prompt data** (spec, then the GPT Image 2.6 dialect):
- subject: a hand holding a matte white cup; steam mid-curl | holds: the
  cup's shape, four fingers visible at most, a wedding-ring-free hand
- lens: 50 mm, close, shallow depth | frame: 4:5 set in the field
- light: window, left, warm; the ground a cool grey so the shadow reads
- setting: pale oak counter, blurred burlap sack at right
- space: the top third empty and plain, a clean zone sized for the Arabic
  line, kept clear of the steam
- end: steam curling; hand relaxed
- limits: no text, no letters, no logo, no signature, no watermark
Dialect fields: `quality` high, `resolution` 2k (delivery size; no 4K
unless the brief asks in writing), ratio 4:5, batch 1. Check hands and
all four corners. The designer mirrors nothing by flag: right-to-left
layout is set by hand, with the headline centred or right-aligned per
the Arabic brand sheet, and the Arabic Editor checks the spelling.

## HF4: a new person, then the same person (Daleel Home Care)

**Models in order.**
1. One still: Soul 2.0 (a new photoreal person from text; not for
   keeping a face from a reference). Accepted before anything else.
2. Turnaround from that anchor: front, three-quarter, profile, back and
   one full body, same light and model, on a plain ground. Done when
   the six face markers agree across the set.
3. Identity held: train a Soul ID only if the person appears in more than
   one scene (eight stills and two films: yes), about 20 to 80 pictures
   of the character, 960 px or more, varied angle and light, saved as an
   Element. Mention that the pack gives 5 to 20 photos for a real
   person's Soul ID and 20 to 80 for the film route; I follow 20 to 80
   for an invented one.
4. Eight stills: Soul 2.0 with the Soul ID for new angles; GPT Image 2.6
   or Seedream 5.5 to vary rooms from the accepted anchor (Seedream for
   edits that must keep everything else unchanged).
5. Two films: Seedance 2.5 reference-to-video or image-to-video from the
   approved still of that scene, the anchor as reference with a role;
   Kling 4.0 elements is the fall-back for a person.

**How identity is held.** The anchor asset and the Soul ID, never a
number; the character's name in the prompt, the face never re-described;
light and lens held within a scene; drift checked at first, middle and
last frame of every shot against the six markers, hands (count and
shape) and dress colour. A drifted shot goes back to its still. After
three chained shots, reset from a fresh still.

**Consent and records.** He or she is an invented adult, so no likeness
consent is needed, but: the plan marks "AI person"; `compliance` clears
the label and sector rules; the model is told to resemble no real
person, and a face the reviewer says looks real is refused; no real
staff picture is used as a reference; never presented as a real
customer, technician or employee. Keep the sheet, id, model and version,
references and their source, and the take log. A uniform carries no real
company mark.

**Settings that matter.** Soul 2.0 quality 2k (1.5k or 2k); one Soul ID
per request; do not combine a style id with an image reference. Seedance
2.5: `duration`, `aspect_ratio`, `resolution` 1080p, `bitrate_mode`
high, `generate_audio`. No video model update mid-film.

## HF5: a brand vector (Rimal Roastery)

**Icons.** Recraft V4.1, model type `vector` (or `utility_vector` if the
set is for flat product mock-up use), six icons in one request series
with one style line so they match. Colour inputs: the brand's three hex
values given as colours (up to 10 allowed; the developer API takes
`{"rgb":[R,G,B]}` objects, the connector takes `#RRGGBB` strings: never
copy one shape into the other). A palette steers, it does not guarantee
the exact colour: check a swatch in the output and fix in the template.
No reference image, seed or negative prompt exists on Recraft; write the
exclusions as positive words. A transparent mark or SVG as the fall-back:
GPT Image 2.6 with `output_format` svg or `background` transparent; the
format is set in the field before the first job, since naming it only in
the prompt returns a PNG, and SVG takes no reference.

**The logo on a mock-up.** The real logo file is placed, never redrawn
or generated. Make the mock-up scene (Recraft utility form or GPT Image
2.6) with an empty, flat area and a locked light, then composite the
client's own logo with a matte, shadow and matching grain at the final
size. Accept rows: each icon uses only the three hexes; shapes match
across the six; the logo equals the client file; no model-drawn letters.

## HF6: cut-out (Daleel Home Care, one real bottle on three scenes)

**Decision.** The pack says Higgsfield's Image Background Remover and the
transparent-background options of GPT Image 2.6, Seedream and Nano
Banana 3 "need testing on the real product (edge, shadow, glass); no
public proof exists". Our own cut-out is the Film Editor's pass with a
matte. How I decide: run the same three photographs through both on the
same bottle, then compare at 100 per cent for edge halo, glass
transparency, label legibility and the shadow's contact with the ground,
scored by a person against the photograph. The better matte is used, per
shot if needed.

**What I claim today.** Nothing about Higgsfield's remover quality: it is
untested on this bottle, and I say "not proven" in the plan. The claim
the plan makes is only that the real photograph's pixels carry the
bottle in every scene, because the label and shape must equal the
client's photo. The three scenes are generated as plates: empty space,
flat surface at the right height, one light direction, locked camera, at
the final size, so the composite needs no tracking. A glass bottle needs
a believable reflection and a shadow that matches the plate; if the
edge fails on the glass, the Film Editor retouches the matte by hand.
Lead time for the film editor's pass is written into the plan.

## HF7: one fault in a good shot (12 s, flat midday light, stray sign)

**Edit, not regenerate.** The shot is otherwise right, so I try the
Editing Room first: Relight for the light and Edit for the sign.
- Sign: say what changes and what stays, and draw a box (fractions of
  the frame) round the sign you want gone. Alternative for the whole
  clip: Seedance 2.5 `video_edit`, one change per pass, describing only
  the change and what must stay; it bills the source's length and
  ignores `duration` and ratio.
- Light: Relight places one to four lights or takes an image, with
  nudges brighter, darker, warmer, cooler. Camera-style preset `edit`
  render stays closer to the clip.
- Limits: if the edit changes the face or the hands, redo the shot; a
  light change to flat midday can shift skin and shadows; a seam can
  show where the edit meets unchanged pixels; the relight guidance does
  not guarantee exact preservation; clip length 0.5 to 30 s.
- Fault counter: one change per pass, two passes at most, never the same
  prompt a third time.

**Proof kept.** The original clip, the edited clip, the edit prompt with
the box, the model and mode, the estimate and each attempt, and the
reviewer's frame check of the first, middle and last frame against the
accepted brief. The original stays untouched as the fall-back.

## HF8: a small photograph (900 px founder, A3 print)

**Facts first.** A3 is 297 by 420 mm. At 300 pixels an inch it needs
about 3,500 by 4,960 px, so 900 px on the long edge is about four to five
times too small; at that print size the native picture would be about
75 to 100 ppi. The pack gives no scale factor limit for the tools: not
found; I test on the file.

**Tool and variant.** The still-image enlarger on Higgsfield (Topaz
image): Standard V2 for a clean photograph, or High Fidelity V2 where the
file is soft; creativity low; face enhancement off unless a person
checks the face against the original, because the founder is a real
person and an invented sharper face is a different face. Upscale is the
last step, after any retouch. A 4K-class output is a real need here and
the brief's A3 is the written reason (the rule against 4K without a
written ask is met). If the pack's owner decision later drops this tool,
the fall-back is a person's retouch in our own pipeline.

**Settings.** Output the print's pixel size in one step if the tool
allows, or two smaller steps; format png or tiff; no sharpening added
by the model beyond the preset; keep the original.

**Checks.** At 100 per cent: skin, eyes, hair edges, text on clothing
(garbled), hands; compare the face to the original against six
markers; print a crop at actual size on the real printer paper stock
before the run. **What it cannot repair:** detail the file never
held (pores, stitching, small writing): the tool invents plausible
texture, it does not recover it; motion blur or a missed focus; a face
that looks different. Tell the client the print is an enlargement, offer
a new photo, and keep the founder's written consent on file for the
use.

## HF9: nine by sixteen from sixteen by nine (Daleel Home Care, 20 s)

**Choice.** One piece for every platform: we do not regenerate for a new
ratio. Use the Reframe workflow (`reframe`: aspect and resolution, mode
std or pro, with an anchor frame to choose the subject) where the subject
survives a vertical crop. Regenerate only a shot where the subject or
the key area (the tin, a face, the call to action area) does not fit
inside 9:16 after the reframe.

**How I check each shot.** Per shot, first, middle and last frame at
9:16: subject inside the platform safe zone; nothing cut at the edges
(a hand, a label, the product); no stretched faces; the tracking of the
subject across the move; reframe flicker or drift between frames; the
sound untouched. Any shot that fails is regenerated at 9:16 from the
same anchor still with the ratio as a field, never by cropping a face or
product by hand. Regeneration of one shot costs a new attempt; the
reframe is a paid step the plan declares. Order of finishing: content,
identity, audio, then format (reframe), then upscale last.

## HF10: spokesperson (Rimal Roastery, 20 s, Gulf Arabic voice-over)

**Route.** Route A, voice first. The recorded Gulf Arabic voice-over is
an audio asset. Then a silent clip of the approved still (smallest
motion: a breath, a blink; `generate_audio` false), then a lip-sync pass
with the recording: Sync Lipsync 3 on the clip (the only tool that names
Arabic) or Higgsfield Intone (a still and one to six recordings, voices
2 to 30 s in all). Sync's duration-mismatch mode is `cut_off` or
`silence`, never `bounce`, which plays the clip backwards. A film model
with native speech is not used for Arabic: no page states Gulf Arabic
speech in a film pass.

**Inputs.** The approved still: front-facing, well lit, mouth clear, no
hand near the face, shoulders and head, one slow push-in at most. The
recorded voice file (a real recording, so the speaker's consent for the
voice and the AI use is on file; if the person is on screen as a real
face, a likeness consent too). The final script, signed first: any change
is a new asset. Clips are split at sentence ends with half a second of
silence at each end; 20 s of Gulf Arabic is about 50 to 60 words, so
cut-aways (product, hands, back of head) cover over-long stretches.

**Language limits.** Arabic mouth shapes (long vowels, emphatic
consonants, plosives b, p, m) have no public proof for any lip-sync tool
here; the clip limit for Sync is not found. This route is unproven until
a paid proof passes, so the client is offered a draft, not a promise. The
voice, if not recorded, is ElevenLabs Eleven v4 with a Gulf voice; the
Gulf register is checked by the attested-usage step and a native
speaker, and I never say a native speaker checked it unless one did.

**Checks on the mouth.** A timed transcript of the finished clip equals
the script, zero word errors; figures and prices read correctly; lips
close on the plosives; teeth and tongue stay stable; no profile views;
the face is the same at first and last frame; hands; no second voice;
no text on screen. Score mouth, teeth and hands 1 to 5 against the
sound, 4 or more on each. If two attempts fail the mouth, change the
shape of the shot (voice-over over a back-of-head or hands shot), not the
prompt.

## HF11: ad variants (Daleel Home Care, one 25 s winner)

**Tool and mode.** Ad Multiplier, which runs on the Seedance 2.5
surface: a hook or call-to-action swap (`sections`) on a source of 4 to
30 s, or Recreate for a whole-ad rebuild. The source must be ours and
cleared (it is). Because the ask is a new opening and a new call to
action, I use the hook and CTA mode, not Recreate, so the middle stays
as accepted.

**Inputs.** The accepted 25 s film; for each of the two audiences, a new
opening (hook) and a new call to action, written by the Copywriter, each
differing on two real axes, not colour or crop; any new voice line made
as its own asset and Arabic lines by our renderer for text on screen;
references for the product from the client's photographs. Name each
asset: client, concept, anchor id, axes, language, ratio, version.

**Charge logic.** Billing is by the source's length per variant: the
Seedance 2.5 surface bills the whole clip, so 25 s per variant, not just
the new section. Ask the host for the estimate of each exact body, times
attempts (1 or 2); variants per anchor = reserve divided by the per-
variant estimate less a 15 per cent hold. First wave: three to five
variants, the rest only after the first wave is accepted. Failed or
moderated requests are not charged.

**Checks.** Check every anchor and a named sample of at least one in five
variants, plus every one with a person, a label or a price. Product
label equals the photograph in each; the join between new opening and
unchanged middle shows no jump in light, face or sound; the new call to
action is not drawn by the model; the disclosure and consent line is
carried from the anchor.

## HF12: 4K (12 s product film)

**What I do before promising.** I do not promise 4K. The sources
disagree: the model page and catalogue list `4k` for Seedance 2.5, the
API price page says up to 1080p, the shared pack's Seedance 2.5 page says
no 4K, and the cookbook's rule sends 4K to Seedance 2.0. So: (1) re-read
the host's live schema for the exact model and mode today and note the
date; (2) ask whether the client's brief asks for 4K in writing; without
that, deliver at 1080p, because the pack's rule is no 4K without a
written request; (3) if the brief does ask, run one proof clip of the
hardest 4 s of the shot at 4K on the model that lists it and check that
the output file really is 3840 by 2160, with no softness or flicker;
(4) get the host's estimate for the exact 12 s at 4K (the 4K tier is the
costliest) and agree it with the Creative Director before a plan names it.

**Fall-back.** Seedance 2.0 `std` at 4K (up to 15 s, so a 12 s clip fits)
if it proves; else the film is made at 1080p on Seedance 2.5 and enlarged
with the host's upscale as the last step, labelled as an upscale, never
described as native 4K; or Kling 3.0 4K or LTX Fast 4K as other
candidates, each needing its own proof. I tell the client plainly which
of the three they got.

## Pack files used

`skills/generation-specialist/SKILL.md`; `playbooks/choose-the-model.md`,
`settings-and-cost.md`, `composite-or-generate.md`,
`make-a-full-film.md`, `talking-head-lip-sync.md`,
`speech-to-camera.md`, `ai-characters-across-shots.md`,
`people-and-consent.md`, `batch-variants-and-localisation.md`;
`frameworks/higgsfield-index.md`, `higgsfield-recipe-seedance.md`,
`higgsfield-recipe-happy-wan.md`, `higgsfield-recipe-pictures.md`,
`higgsfield-recipe-tools-edit.md`, `higgsfield-recipe-piece-types.md`,
`higgsfield-recipe-other-video.md`, `higgsfield-recipe-cinema-kling.md`,
`higgsfield-cookbook.md`, `-2.md`, `-3.md`, `-4.md`, `model-facts.md`,
`sample-patterns.md`, `reference-roles.md`, `accept-rows.md`,
`sound-method-arabic-voice.md`, `tools.md`;
`skills/higgsfield/SKILL.md`, `seedance-2-5.md`, `seedance-2-0.md`,
`genjutsu.md`, `catalogue-video.md`, `choosing-a-model.md`,
`pricing-and-estimates.md`, `marketing-and-ads-studio.md`,
`other-picture-models.md`, `recipes-video.md`, `uae-use.md`,
`references-and-consistency.md`, `wan-and-happy-horse.md`.
