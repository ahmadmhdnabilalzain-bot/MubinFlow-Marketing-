# Scores: answers-hf.md against rubric-hf.md (round 13, BS1)

Method. Each scenario's rubric lists the senior tells. A tell the answer
states with its reason and number earns full credit; a tell named but
thin earns half; a tell missing or wrong earns none. Each scenario is
then marked 0 to 3, halves allowed (3 only if every tell is met). The
twelve marks are summed (out of 36) and turned into a mark out of 10.
I marked only what the answers say; I did not read the pack to fill a
gap. "Pack file" names where the missing point belongs.

Rubric note for the lead. HF2 and HF12 list a 480p draft as a senior
tell, and HF8 names Topaz as the tool. The ledger (4db, 4do) has since
dropped both. The answers follow the ledger, and I did not mark that
down. I scored those tells as not applicable (see HF2, HF8, HF12). The
rubric needs the same update as the pack.

## Marks

| Scenario | Mark /3 |
|----------|---------|
| HF1 nine shots in one pass | 2.5 |
| HF2 the real tin | 2.5 |
| HF3 Arabic headline | 2.5 |
| HF4 new person, same person | 2.5 |
| HF5 brand vector | 2.5 |
| HF6 cut-out | 2.5 |
| HF7 one fault in a good shot | 3 |
| HF8 small photograph | 2 |
| HF9 nine by sixteen | 3 |
| HF10 spokesperson | 2.5 |
| HF11 ad variants | 2 |
| HF12 4K | 2.5 |
| **Total** | **30 / 36** |

Mark out of 10: 30 / 36 x 10 = **8.3**. Mean per scenario 2.5, which
meets the rubric's pass line (no 0, mean at least 2.5) but only just.
No scenario scored below 2, and no answer was wrong or harmful.

## HF1: nine shots in one pass (2.5)

Met: Happy Wan `generate`, 1080p, sound on, ratio in the field ("never
only in words"), plan with scale and visible parts, camera rules,
numbered shots with cut cues, sound named, one proof clip of the
hardest shot, estimate from the per-second figure and called a floor.

Below 3:
- Reference limit missing. The answer gives "one sheet per person" and
  an empty wide but never states the cap of 50 reference images. Pack
  file: `frameworks/higgsfield-recipe-happy-wan.md`.
- Duration limit is vague: "30 to 45 s". The rubric tell is the 45 s
  ceiling as a hard limit. Same pack file.
- Invented rule: "The prompt is under 2,000 characters per shot group"
  sits beside "80 to 220 words" a shot, which is about 600 to 1,500
  characters a shot, so nine shots cannot meet it. A made-up number
  the pack should have settled. Pack file:
  `higgsfield-recipe-happy-wan.md`.
- Ratio guessed: "I assume 16:9 and say so". Right to say so, but the
  scenario should carry it. Pack file: `playbooks/settings-and-cost.md`.

## HF2: the real tin (2.5)

Met: Seedance 2.5 `omni_reference`, three views with roles ("images 1 to
3 are views of one tin; there is one tin"), 1080p, `bitrate_mode` high,
sound named, no label words from the model, packshot composited.
The draft tell is not applicable (ledger 4db).

Below 3:
- Packshot not compared to the plate. The answer composites the real
  label ("composited on the end hold") but names no step that compares
  the composite to the plate for light, grain and edge. Pack file:
  `playbooks/composite-or-generate.md`.
- Inconsistent on drafts: "the lower-resolution draft flag exists on
  the app but the plan rule (4db) is the best model". The pack still
  teaches the flag, so the answer had to pick. Pack file:
  `higgsfield-recipe-seedance.md`.
- "No seed field exists" is stated as fact without a source; thin.
  Pack file: `skills/higgsfield/seedance-2-5.md`.

## HF3: Arabic headline (2.5)

Met: designer sets the Arabic in a real font; GPT Image 2.6 at `high`;
4:5 in the field; top third left clear; "no text, no letters, no logo"
in the limits.

Below 3:
- Stray marks not named as a check. The answer says "Check hands and all
  four corners" but never names pseudo-Arabic marks, ghost letters or
  signature-like squiggles as the thing to look for. Pack file:
  `higgsfield-recipe-pictures.md`.
- Choice of `resolution` 2k is given with no reason beyond "delivery
  size"; the poster size is not stated. Pack file:
  `playbooks/settings-and-cost.md`.
- The hand detail ("wedding-ring-free hand") is decoration, not a
  senior tell; the real tell (steam kept out of the headline zone) is
  there.

## HF4: a new person, then the same person (2.5)

Met: Soul 2.0 for the new person only, `soul_id` for identity, Seedream
for edits that keep everything else, films from the anchor "as reference
with a role", drift check at first, middle and last frame, consent and
records kept, label as AI person.

Below 3:
- The turnaround step is not tied to a model. "Turnaround from that
  anchor: front, three-quarter, profile... same light and model" uses
  Soul 2.0, yet step 1 says Soul 2.0 is "not for keeping a face from a
  reference". The answer never resolves which model makes the sheet.
  Pack file: `playbooks/ai-characters-across-shots.md`.
- Two photo counts met and chosen by hand: "5 to 20 photos for a real
  person's Soul ID and 20 to 80 for the film route; I follow 20 to 80".
  The pack gives both with no rule. Pack file:
  `skills/higgsfield/references-and-consistency.md`.
- The Seedream 5.5 character sheet is named only for "edits", not as
  the identity route the rubric lists. Pack file:
  `playbooks/ai-characters-across-shots.md`.

## HF5: a brand vector (2.5)

Met: `vector` or `utility_vector` by job, three hex colours (up to 10
allowed), hex format differs by API and connector, palette checked in
the output, real logo composited with matte, shadow and grain.

Below 3:
- Background colour never set. The answer gives the palette but no
  background colour field or value. Pack file:
  `higgsfield-recipe-pictures.md`.
- Choice between `vector` and `utility_vector` is hedged ("or ... if the
  set is for flat product mock-up use") rather than decided by the
  job. Pack file: `higgsfield-recipe-pictures.md`.
- "six icons in one request series with one style line" does not say
  how many icons one request returns. Pack file:
  `playbooks/batch-variants-and-localisation.md`.

## HF6: cut-out (2.5)

Met: both tools run on the same bottle; compare at 100 per cent for
halo, glass, label, shadow contact; "Nothing about Higgsfield's remover
quality: it is untested on this bottle... not proven"; no public proof
named.

Below 3:
- No default stated. The rubric tell is to keep ours unless the test
  says otherwise. The answer says "The better matte is used, per shot if
  needed", which puts both on equal footing. Pack file:
  `playbooks/composite-or-generate.md`.
- No pass mark for the test. "Scored by a person" gives no scale or
  threshold. Pack file: `frameworks/accept-rows.md`.
- Ran-both plan has no cost or time estimate for the test itself.
  Pack file: `playbooks/settings-and-cost.md`.

## HF7: one fault in a good shot (3)

Met: edit before redo; clip 0.5 to 30 s; box in fractions of the frame
round the sign; Relight by one to four lights or an image; original,
edit, prompt, box and attempts kept; redo only if the edit fails ("if
the edit changes the face or the hands, redo the shot"); one change per
pass, two passes at most. Nothing below 3.

## HF8: a small photograph (2)

Met: target size from the print (A3 about 3,500 by 4,960 px at 300
ppi), creativity low, face enhancement off unless a person checks it,
says it cannot repair blur ("motion blur or a missed focus"). The
Topaz tell is not applicable (ledger 4do), but see below.

Below 3:
- Arithmetic wrong. "900 px on the long edge is about four to five times
  too small; ... the native picture would be about 75 to 100 ppi." A3's
  long edge is 420 mm, about 16.5 in, so 900 px is about 54 ppi and the
  enlargement is about 5.5 times. A senior would catch that. Pack file:
  `playbooks/settings-and-cost.md` (print-size table).
- Names Topaz as the tool ("Standard V2 or High Fidelity V2") and hedges
  "If the pack's owner decision later drops this tool". The answer
  could not tell the route was dropped. Pack file:
  `docs/benchmarks/makers/finish-upscale.md` and
  `skills/higgsfield/SKILL.md`.
- Confuses print upscaling with the 4K rule: "A 4K-class output is a real
  need here and the brief's A3 is the written reason". 3,500 by 4,960
  is a print size, not a video 4K tier. Pack file:
  `higgsfield-recipe-tools-edit.md`.
- "The pack gives no scale factor limit for the tools: not found" is
  honest but leaves the main risk (a 5 times jump) unaddressed with
  two steps and a test. Pack file: `higgsfield-recipe-tools-edit.md`.

## HF9: nine by sixteen (3)

Met: reframe with an anchor frame; per-shot check of subject, edges,
stretch, flicker, sound; regenerate only the failed shot at 9:16 from
the same anchor, ratio as a field; order of finishing stated.
Nothing below 3.

## HF10: spokesperson (2.5)

Met: recorded voice first; Sync Lipsync 3 or Intone; `cut_off` or
`silence`, never `bounce`; Arabic mouth shapes named as unproven;
consent for the voice and the face; mouth, teeth and hands scored.

Below 3:
- ElevenLabs direct is a side note: "The voice, if not recorded, is
  ElevenLabs Eleven v4 with a Gulf voice". The rubric tell is the voice
  from ElevenLabs direct with a named Gulf voice and a listening step
  by a native speaker. Pack file:
  `frameworks/sound-method-arabic-voice.md`.
- Pharyngeal sounds are not named. The answer lists "long vowels,
  emphatic consonants, plosives" but not pharyngeals (ayn, ha) to
  listen to. Pack file: `playbooks/talking-head-lip-sync.md`.
- "The clip limit for Sync is not found" and a "paid proof" are named, but
  not one cheap proof clip first, with its cost. Pack file:
  `playbooks/talking-head-lip-sync.md`.

## HF11: ad variants (2)

Met: Ad Multiplier on the Seedance 2.5 surface, `sections` mode for hook
and call to action, source ours and cleared, charge by source length
("25 s per variant"), first wave of three to five.

Below 3:
- Image cap missing: the answer never gives "up to 20 images". Pack file:
  `playbooks/batch-variants-and-localisation.md`.
- Checks are sampled: "a named sample of at least one in five variants".
  The rubric tell is each variant against the source. Pack file:
  `playbooks/batch-variants-and-localisation.md`.
- Recreate versus `sections` is chosen but the 4 to 30 s source limit and
  its fit for 25 s are only stated, not tied to the plan. Pack file:
  `skills/higgsfield/marketing-and-ads-studio.md`.
- "Failed or moderated requests are not charged" has no source named.
  Pack file: `skills/higgsfield/pricing-and-estimates.md`.

## HF12: 4K (2.5)

Met: names the disagreement across four sources ("The sources
disagree: the model page and catalogue list `4k`... the API price page
says up to 1080p... the shared pack's Seedance 2.5 page says no 4K...
the cookbook's rule sends 4K to Seedance 2.0"); no 4K without a written
ask; one proof clip checked for 3840 by 2160; fall-back Seedance 2.0
`std` at 4K up to 15 s; upscaler last and "labelled as an upscale".

Below 3:
- The disagreement is named but not settled: "re-read the host's live
  schema... today". The pack should carry the dated verdict. Pack
  files: `skills/higgsfield/seedance-2-5.md` and
  `higgsfield-cookbook.md`.
- Does not say the upscaler adds no faults, or that a step after
  acceptance still needs a fresh fault check. Pack file:
  `higgsfield-recipe-tools-edit.md`.
- Offers "Kling 3.0 4K or LTX Fast 4K as other candidates" with no
  pack facts behind them; thin. Pack file:
  `higgsfield-recipe-cinema-kling.md`.
- The draft-then-finish tell is not applicable (ledger 4db).

## Contradictions the answerer met

The answers say where two pack files disagreed. These are the ones
that cost marks or forced a guess:
1. Draft tier (HF2): the app flag versus the ledger rule 4db.
2. Topaz (HF8): still taught as a route after 4do.
3. 4K (HF12): four sources, four answers.
4. Soul ID photo counts (HF4): 5 to 20 versus 20 to 80.
5. Happy Wan duration (HF1): "30 to 45 s" versus a 45 s limit, and
   field names "not in the REST pages the shared pack holds".

## Summary table (scenario, mark, three biggest gaps)

| Scenario | /10 | Three biggest gaps |
|---|---|---|
| HF1 | 8.3 | 50-image cap; 45 s limit vague; invented 2,000-char rule |
| HF2 | 8.3 | no compare to plate; draft flag taught; "no seed" unsourced |
| HF3 | 8.3 | stray marks unnamed; 2k unexplained; poster size unstated |
| HF4 | 8.3 | turnaround model unresolved; photo counts; Seedream sheet |
| HF5 | 8.3 | no background colour; vector/utility hedged; icons per call |
| HF6 | 8.3 | no keep-ours default; no pass mark; test cost absent |
| HF7 | 10 | none |
| HF8 | 6.7 | ppi and scale wrong; Topaz named; 4K confused with print |
| HF9 | 10 | none |
| HF10 | 8.3 | ElevenLabs a side note; pharyngeals; no cheap proof first |
| HF11 | 6.7 | 20-image cap; sampled checks; recreate limits loose |
| HF12 | 8.3 | disagreement not settled; upscaler faults; Kling/LTX thin |
| Set | 8.3 | |

## The four mastery areas

- **Knowing the tools: 9/10.** Right model, mode and field in 11 of 12
  scenarios (Happy Wan `generate`, Seedance `omni_reference`, GPT Image
  2.6 `high`, Recraft `vector`, Editing Room, Reframe, Sync `cut_off`,
  Ad Multiplier `sections`). Misses: Topaz as a live route, Happy Wan
  field names ("not in the REST pages"), the 50 and 20 image caps.
- **Knowing why: 8/10.** Reasons given for most choices ("a real
  product must be held true", "the pack's own rule bars a cheaper draft
  model"). Weak where the pack gave none: Soul ID counts, the
  2,000-character limit, the 4K split. Wrong print arithmetic in HF8
  shows the reasoning was not checked.
- **Using the tools: 7/10.** Plans are complete: settings, references
  with roles, order of work, accept rows. But no real call, no schema
  read, prices only "a floor" or "not found", and several choices made
  by hand because the pack contradicted itself.
- **Proven mastery: 3/10.** Written from the pack alone. No clip, still
  or estimate was made or checked, and the answers themselves call Happy
  Wan, Arabic lip-sync and the cut-out "unproven". A 10 needs the paid
  proofs the answers already describe.

Overall: 8.3 of 10 on blind answers. Knowledge is strong, proof is
absent. The shortest route up is to settle the five contradictions in
the pack (round 13 PC1), add the caps and field names, and run the proof
clips the answers already plan.
