# Coverage: colour-grading against the senior bar

Pack: skills/colour-grading/. Bar: docs/assessment/bars/colour-grading.md.
Paths below are inside the pack. Eval items are in
evals/colour-grading/ (scenarios-bar.md B1 to B12, questions-bar.md Q1
to Q13). Read: Blackmagic Studio page, ITU BT.1886 and BT.2035
(title pages only), ACES docs, OpenColorIO docs, Apple ProRes, W3C
WCAG 1.4.3 and 1.4.6. Not read: Baselight, Lumetri, CapCut help,
ITU figures, EBU R 103 page (403).

Counts before: Matches 14, Partial 9, Missing 0, Route 2.
Counts after: Matches 23, Partial 0, Missing 0, Route 2 (both
closed with a person's route; the agent cannot do the in-person
part).

## 1 Managed colour pipeline
- Before: Matches; files: frameworks/colour-pipeline.md, two-engines.md.
- After: Matches; files: same, plus playbooks/resolve-node-finishing.md (ACES
  set-up, OCIO).
- Eval items: B2.

## 2 Resolve node-based finishing
- Before: Partial; files: tools.md, two-engines.md.
- After: Matches; files: playbooks/resolve-node-finishing.md; tools.md.
- Eval items: B1; Q1, Q2.

## 3 Cross-tool fluency
- Before: Partial; files: cdl-and-lut-discipline.md.
- After: Matches; files: frameworks/tool-fluency.md (Baselight unverified).
- Eval items: B3; Q4.

## 4 CDL, LUT, hand-off
- Before: Matches; files: cdl-and-lut-discipline.md, version-and-hand-off.md.
- After: Matches; files: same; item 6 corrected on skin protection.
- Eval items: B4.

## 5 Scopes and measurement
- Before: Matches; files: reading-scopes.md, measures-and-tolerances.md.
- After: Matches; files: same.
- Eval items: none new.

## 6 Display calibration
- Before: Route; files: SKILL.md principle 2, uae.md.
- After: Route (closed); files: playbooks/calibration-and-viewing.md: targets,
  phone check, report form; person does it.
- Eval items: B11; Q11.

## 7 Correct, match, look
- Before: Matches; files: grade-a-film.md, SKILL.md.
- After: Matches; files: same.
- Eval items: none new.

## 8 Shot matching
- Before: Matches; files: match-shots.md.
- After: Matches; files: same.
- Eval items: none new.

## 9 Secondary grading
- Before: Partial; files: skin-and-dress.md.
- After: Matches; files: playbooks/secondary-grading.md; two-engines.md;
  tools.md.
- Eval items: B4; Q3.

## 10 Look design
- Before: Matches; files: build-a-look.md, looks-by-sector.md.
- After: Matches; files: same.
- Eval items: none new.

## 11 Skin tone, Monk range
- Before: Matches; files: skin-tone-range.md.
- After: Matches; files: same.
- Eval items: none new.

## 12 UAE dress, light, gold
- Before: Matches; files: uae.md, skin-and-dress.md.
- After: Matches; files: same.
- Eval items: none new.

## 13 Brand and product fidelity
- Before: Matches; files: keep-the-product-true.md.
- After: Matches; files: same.
- Eval items: none new.

## 14 Retention and hook
- Before: Partial; files: uae.md (screens).
- After: Matches; files: playbooks/hook-and-cover-frame.md.
- Eval items: B5; Q5.

## 15 Brand across media
- Before: Partial; files: build-a-look.md.
- After: Matches; files: playbooks/brand-across-media.md; owner of stills is
  graphic-designer.
- Eval items: B6; Q6.

## 16 Shoot partnership
- Before: Partial; files: keep-the-product-true.md.
- After: Matches; files: playbooks/brief-the-shooter.md; person shoots.
- Eval items: B7; Q7.

## 17 AI footage grading
- Before: Matches; files: grade-generated-footage.md.
- After: Matches; files: same.
- Eval items: none new.

## 18 Variants, same day
- Before: Partial; files: deliver-for-platforms.md.
- After: Matches; files: playbooks/variants-and-same-day.md.
- Eval items: B8; Q8.

## 19 HDR / SDR decision
- Before: Matches; files: deliver-hdr-or-not.md, hdr-and-wide-gamut.md.
- After: Matches; files: Instagram row aligned with rubric.
- Eval items: Q13.

## 20 Platform re-encoding
- Before: Matches; files: platform-re-encoding.md.
- After: Matches; files: same.
- Eval items: none new.

## 21 Deliverables to spec
- Before: Partial; files: pre-handoff.md.
- After: Matches; files: frameworks/masters-and-spec.md; TV, cinema, outdoor
  specs not read: outside blocker, spec sheet from destination.
- Eval items: B9; Q9.

## 22 Arabic localisation
- Before: Partial; files: uae.md.
- After: Matches; files: frameworks/arabic-and-bilingual.md.
- Eval items: B10; Q10.

## 23 Compliance, claim-safe
- Before: Matches; files: keep-the-product-true.md.
- After: Matches; files: same.
- Eval items: none new.

## 24 Client in the room
- Before: Route; files: SKILL.md, rework-after-refusal.md.
- After: Route (closed); files: playbooks/client-review-session.md; person
  runs room.
- Eval items: B12; Q12.

## 25 Consistency proof
- Before: Matches; files: prove-consistency.md.
- After: Matches; files: same.
- Eval items: none new.

## Open
- Baselight, Lumetri and CapCut details stay unverified (no page
  read); the hand-off route (CDL, LUT, EDL) is the covered part.
- Gamma value of BT.1886 and room figures of BT.2035 not read.
- TV, cinema and outdoor master specs come from the destination.
- Resolve is not wired: film_finish is Blender-only unless the host
  passes it; node-tree work is a written spec until then.

## Settled faults fixed
- Instagram HDR row: pack and rubric now agree (verified for phone
  uploads, unverified for an edited master).
- `protectSkin` and local grades no longer offered; engine refusal
  stated in cdl-and-lut-discipline, two-engines, tools.
