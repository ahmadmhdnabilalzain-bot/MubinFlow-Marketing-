# Scores: answers-hf-r2.md against rubric-hf.md (round 18, SC1)

Method. Strict, as a 20-year senior would mark. Each scenario's rubric
lists the senior tells. A tell stated with the senior's reason and a
number earns full credit; a tell named but thin earns half; a tell
missing or wrong earns none. Each scenario is marked 0 to 3 in halves
(3 only if every tell is met), the twelve marks summed (out of 36) and
turned into a mark out of 10. I marked only what the answers say and
did not fill any gap from the pack. "Pack file" names where the missing
point should have been carried. Scored 2026-12-11.

Rubric note. The rubric changed in round 14 (RB1, 2026-12-11): HF2 no
longer asks for a 480p draft (4db: one render at full settings); HF8
drops Topaz and asks for the ppi worked line (4do); HF12 drops the
draft proof and adds the written ask (4dc). Round 13 marked those three
tells as not applicable, so the two rounds compare like for like. No
other line changed.

## Marks and movement

| Scenario | Round 2 /3 | Round 1 /3 | Moved |
|----------|-----------|-----------|-------|
| HF1 nine shots in one pass | 2.5 | 2.5 | same |
| HF2 the real tin | 2.5 | 2.5 | same |
| HF3 Arabic headline | 3 | 2.5 | +0.5 |
| HF4 new person, same person | 3 | 2.5 | +0.5 |
| HF5 brand vector | 2 | 2.5 | -0.5 |
| HF6 cut-out | 2.5 | 2.5 | same |
| HF7 one fault in a good shot | 3 | 3 | same |
| HF8 small photograph | 3 | 2 | +1 |
| HF9 nine by sixteen | 3 | 3 | same |
| HF10 spokesperson | 2 | 2.5 | -0.5 |
| HF11 ad variants | 2.5 | 2 | +0.5 |
| HF12 4K | 2.5 | 2.5 | same |
| **Total** | **31.5 / 36** | **30 / 36** | **+1.5** |

Mark out of 10: 31.5 / 36 x 10 = **8.8** (round 1: 8.3). Mean per
scenario 2.6. Pass line (no 0, mean 2.5 or more) met. No scenario below
2 and nothing wrong or harmful.

What moved and why.
- HF8 (+1): the round 1 answer got the ppi wrong (it said 75 to 100 ppi
  and named Topaz). Round 2 shows the line: "900 px over 16.5 in is
  about 55 ppi", sets 3,510 by 4,950 px at 300 ppi, names Topaz as
  dropped, and says what cannot be repaired. The pack fix (print-size
  rows, 4do) worked.
- HF3 (+0.5): round 1 left stray marks unnamed. Round 2 has an accept
  row, "no letters anywhere, four corners clear", and a reason for the
  2k tier ("smallest tier that reaches 1080 by 1350").
- HF4 (+0.5): round 1 left the sheet model unresolved. Round 2 settles
  it: Soul 2.0 for the one new anchor, Seedream 5.5 for the turnaround,
  Soul ID for identity, films from references with roles.
- HF11 (+0.5): round 2 states "up to 20 images" and looks at "100 per
  cent of the two variants" (round 1 sampled one in five).
- HF5 (-0.5): round 2 never mentions the `utility` type or a background
  colour; round 1 at least weighed `vector` against `utility_vector`.
- HF10 (-0.5): round 2 drops ElevenLabs entirely; it assumes a recorded
  voice. Round 1 named it as a side note.
- HF1, HF2, HF6, HF7, HF9, HF12: same marks; the gaps below are the
  same family as before, with the 50-image cap now present in HF1.

## HF1: nine shots in one pass (2.5)

Met: Happy Wan `generate`, 1080p, `aspect_ratio` in the field ("not in
the prompt"), audio on, "up to 50 images by role", plan block, design
block read first, camera rules, nine numbered shots with a lens, an end
state and a time, sound per shot, one proof shot first (shot 5, 5 s),
estimate from the per-second figure with its rests named.

Below 3:
- 45 s limit not stated as a limit. "It is the pack's pick for 30 to 45
  s" says where it fits, not that 45 s is the ceiling. Pack file:
  `frameworks/higgsfield-recipe-happy-wan.md`.
- Shots are abbreviated: "Each shot is 80 to 220 words in the real
  plan; they repeat the features from the design block." The plan was
  to be handed over in full; a senior's prompt is the deliverable. Pack
  file: `frameworks/prompt-method.md`.
- Cut cues are implied by "hard cuts" and "ends on..." lines, with no
  cue line for the cut itself. Pack file: `higgsfield-recipe-happy-wan.md`.

## HF2: the real tin (2.5)

Met: Seedance 2.5 `omni_reference`; `bitrate_mode` high; `generate_audio`
true with foley named; start image plus three views with roles; 1080p;
one 15 s render at full settings, "no drafts, 4db"; the label is "a
blurred side-on shape" until the real packshot is composited; no label
words from the model.

Below 3:
- Model not chosen by stills and shot list. "Route: Seedance 2.5
  `omni_reference` (reference to video) [recipe]" names the pack's
  recipe, not why this model beats the others for this tin. Pack file:
  `playbooks/choose-the-model.md`.
- The composite is checked against the photograph, not against the
  plate: "the final composited label equals photograph 1". Light, grain
  and edge match to the plate is not a row. Pack file:
  `playbooks/composite-or-generate.md`.

## HF3: Arabic headline (3)

Met: GPT Image 2.6 `quality` high, 4:5 in the field, top third left
empty, no text asked of the model, the Arabic "set in a real Arabic
font... right to left", and a check "letter by letter, dots and joining
correct, no clipping"; stray marks caught by "no letters anywhere, four
corners clear". The 2k tier has a reason and a fall back. Estimate
labelled and derived. Nothing below 3.

## HF4: a new person, then the same person (3)

Met: Soul 2.0 only for the new anchor ("batch 4, pick one"); Seedream 5.5
sheet; Soul ID with strength above 0 and its count labelled [judgment];
eight stills from references; films from the accepted still plus sheet
"as references"; drift checked at first, middle and last frame, same
person at 0 s and at the last frame; records list; no real face, so no
consent row, with a refusal rule if anyone says it looks real; labelled
"AI person". Nothing below 3.

## HF5: a brand vector (2)

Met: Recraft V4.1 `vector`; three hex colours as `#RRGGBB` (up to ten
allowed) with the API shape warned against; palette checked on each
result; real logo "placed by the Compositor", never redrawn.

Below 3:
- `utility` never considered. "Recraft V4.1, type `vector` (connector)"
  picks one type with no sentence on why icons need `vector` and not
  `utility`. The tell is the choice by job. Pack file:
  `frameworks/higgsfield-recipe-pictures.md`.
- Background colour missing. The answer lists "three hex colours only"
  and no background setting. Pack file:
  `frameworks/higgsfield-recipe-pictures.md`.
- Output format unknown: "Output format of the vector type: not found;
  if raster only, GPT Image 2.6 can output `svg`". A senior tells the
  client the file type before the job. Pack file:
  `frameworks/makers-picture-gpt.md`.

## HF6: cut-out (2.5)

Met: runs the tools on the real bottle; no public proof ("Claim today:
nothing proven for Higgsfield's remover"); checks at 200 per cent on dark
and light grounds, edge, glass body, cap thread, label unchanged; names
glass as where models are weakest.

Below 3:
- No default stated. "Pick the best for this bottle; keep two if they
  split." The tell is to keep ours unless the test says otherwise.
  Pack file: `frameworks/makers-finish-cutout.md`.
- No pass mark. "Edge clean at 200 per cent" has no scale or threshold
  for a split result. Pack file: `frameworks/accept-rows.md`.

## HF7: one fault in a good shot (3)

Met: edit, not regenerate; Editing Room, clip 0.5 to 30 s, this one 12
s; box "in fractions of the frame" round the sign; Relight by one to
four lights or an image; limits stated ("an edit that changes a face or
hands means redo the shot"); proof kept (original, edit, prompt, box,
first and last frames); fall back to `video_edit`, then one rewritten
regeneration. Nothing below 3.

## HF8: a small photograph (3)

Met: target pixels from the print ("about 3,510 x 4,950 px"); the ppi
line shown ("900 px over 16.5 in is about 55 ppi"); a factor above 4
called an enlargement, told to the client first; ByteDance or fal.ai
route, Topaz dropped; creativity low; face enhancement off unless a
person checks; blur, missed focus and lost detail named as not
repairable; consent for the likeness; "not '4K', no video tier"; the
original kept. The quote is asked first because the price is "not
found". Nothing below 3.

## HF9: nine by sixteen (3)

Met: Higgsfield Reframe with an anchor frame per shot; `get_cost` quote
first; the subject must fit "31.6 per cent of the width (9 of 16)";
check of subject, product, faces, flicker, text, hands, sound on every
shot; a failing shot gets a new anchor, then a hand crop, then a new
9:16 shot as an exception for the Creative Director. That follows 4df
and meets the tell (regenerate where the subject is lost). Nothing
below 3.

## HF10: spokesperson (2)

Met: still plus Sync Lipsync 3 (Intone as alternative); `cut_off` or
`silence`, never `bounce`; "Sync names Arabic; no page or sample shows
Gulf Arabic... proof clip first"; separate written consent for face and
voice; mouth, teeth and hands score 4 or more of 5; a native listener
named or the claim is not made.

Below 3:
- No ElevenLabs. "The recorded voice-over (a person's voice...)" assumes
  a recorded track; the voice route from ElevenLabs direct, with a Gulf
  voice and a listening step, is not offered. Pack file:
  `frameworks/sound-method-arabic-voice.md`.
- Pharyngeal sounds not named. "long vowels and emphatic consonants"
  stops short of ayn and ha, the sounds a mouth sync gets wrong. Pack
  file: `playbooks/talking-head-lip-sync.md`.
- The proof clip is "first" but is not costed as a cheap single clip;
  the estimate is the whole 21 s ("one attempt about USD 19"). Pack file:
  `playbooks/settings-and-cost.md`.

## HF11: ad variants (2.5)

Met: Ad Multiplier, Recreate in `sections` for hook and call to action;
"the source is ours and cleared, 4 to 30 s (25 s fits)"; "up to 20
images"; a name rule; checks of "100 per cent of the two variants";
charge by the length of the source "however small the change" with a
quote before submit; Arabic and English as separate assets.

Below 3:
- Charge rule is a guess. "not found on a maker page... price like the
  Seedance edit lane... [judgment]"; the rubric tell is that the charge
  follows the lengths rendered. It is flagged honestly but thin. Pack
  file: `skills/higgsfield/pricing-and-estimates.md`.
- No named step for comparing each variant to the source beyond "frame 0
  and the last frame of the kept middle equal the master". Pack file:
  `playbooks/batch-variants-and-localisation.md`.

## HF12: 4K (2.5)

Met: written ask first (4dc); names the disagreement ("the model page
and catalogue list `4k`, the API price page lists up to 1080p, so 4K on
2.5 is unproven"); the host's estimate; one proof clip of 4 s measured at
3840 by 2160; fall-back Seedance 2.0 `std` at 4k (4 to 15 s; 12 s fits)
or a 1080p master upscaled after acceptance "called an upscale"; no
draft.

Below 3:
- Does not say the upscaler adds no faults, or that the result needs a
  fresh fault check after acceptance. Pack file:
  `frameworks/higgsfield-recipe-tools-edit.md`.
- The disagreement is named but not settled on a dated schema read; the
  answer asks for a proof instead. Pack file: `skills/higgsfield/seedance-2-5.md`.
- "Kling 4.0 and FLUX 3 Video also list 4k, unproven here" is named with
  no facts. Pack file: `frameworks/higgsfield-recipe-cinema-kling.md`.

## Table: mark and three biggest gaps

| Scenario | /10 | Three biggest gaps |
|---|---|---|
| HF1 | 8.3 | 45 s not a stated limit; shot prompts abbreviated; no cut cue |
| HF2 | 8.3 | model not argued from stills; composite not matched to plate; (two only) |
| HF3 | 10 | none |
| HF4 | 10 | none |
| HF5 | 6.7 | `utility` never weighed; no background colour; file type unknown |
| HF6 | 8.3 | no keep-ours default; no pass mark; (two only) |
| HF7 | 10 | none |
| HF8 | 10 | none |
| HF9 | 10 | none |
| HF10 | 6.7 | no ElevenLabs route; pharyngeals unnamed; proof not costed small |
| HF11 | 8.3 | charge rule a guess; per-variant check thin; (two only) |
| HF12 | 8.3 | upscaler faults unsaid; verdict not dated; Kling/FLUX thin |
| Set | 8.8 | |

HF2, HF6 and HF11 have only two named gaps each; I did not invent a
third.

## The four mastery areas

- **Knowing the tools: 9/10.** Right model, mode and field in all
  twelve: Happy Wan `generate`, Seedance `omni_reference`, GPT Image
  2.6 `high`, Soul 2.0 then Seedream 5.5, Recraft `vector`, Editing
  Room, Reframe, Sync `cut_off`, Ad Multiplier `sections`. The caps are
  now present (50 and 20 images, 0.5 to 30 s). Misses: the Recraft
  `utility` type, the Recraft output format, ElevenLabs.
- **Knowing why: 9/10.** Reasons come with the choice: "a real product
  is kept as a reference with roles, and the real packshot is
  composited"; "above a factor of 4 the result is an enlargement";
  the 9:16 subject window "31.6 per cent of the width". Thin where the
  pack gave none: the ad-charge rule ([judgment]) and why 2.5 beats the
  other models for the tin.
- **Using the tools: 7/10.** Complete plans with settings as fields,
  references by role, order of work, accept rows, derived estimates with
  "rests on" lines. But no real call: no schema read, no `/estimate`,
  and several prices "not found" (Editing Room, Upscale, Reframe, Soul
  ID). Nothing was run.
- **Proven mastery: 3/10.** Written from the pack alone. No clip, still
  or estimate was made or checked. The answers call Happy Wan, Gulf
  Arabic lip-sync, Higgsfield's remover and 4K on 2.5 "unproven", and
  they are right to. The proof shots they plan (HF1 shot 5, HF10, HF12)
  are the shortest route up.

Overall: 8.8 of 10 on blind answers, up 0.5 from round 1. Knowledge and
reasons are strong and the round 15 fixes held (print arithmetic, Topaz,
caps, drafts). Proof is still absent; the cheapest gain is to carry the
five gaps above into the pack and then run the planned proof clips.
