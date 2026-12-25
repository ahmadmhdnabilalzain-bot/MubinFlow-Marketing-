# Colour grading rated against the senior bar

Pack root: skills/colour-grading/ (cited as c/). Shared packs by name.
Blind tests (same model family, lenient): scenario 1 three-shot grade 3;
scenario 16 HDR decision 3; scenario 18 P3 tagged BT.2020 3. All other
scenarios were not scored. Every figure in the pack is tagged
[judgment] unless sourced; none was measured on real footage.
Zero Exceeds: no test shows the pack beyond the bar.

## Colour Science, Tools & Display

1. Managed colour pipeline (ACES / OCIO)
senior: one named input, working and delivery space; one conversion
  each way; Resolve, ACES or OCIO set explicitly.
agent: c/frameworks/colour-pipeline.md gives a 7-step order with done-
  when lines, range limits, stacked-conversion failure. ACES and OCIO
  are named; the ACES stages are in blender/colour-ocio-aces.md.
rating: Matches
evidence: c/frameworks/colour-pipeline.md; c/frameworks/two-engines.md;
  blender/colour-ocio-aces.md. Resolve ACES menu steps are not given.

2. DaVinci Resolve node-based finishing
senior: serial and parallel nodes, windows, qualifiers, tracking, scopes.
agent: c/tools.md and two-engines.md map Resolve settings, hand-offs
  and Studio-only features. No node-tree procedure. Resolve is not
  wired: film_finish uses a Blender engine, Resolve only if the host
  passes it (GPU and Studio licence asked, not given).
rating: Partial
evidence: c/tools.md; c/frameworks/two-engines.md;
  blender/vse-versus-resolve-premiere.md (Resolve is in reserve).

3. Cross-tool fluency (Baselight, Lumetri, CapCut)
senior: knows what each tool is for and how to hand over to it.
agent: c/ is silent on Baselight, Lumetri and CapCut. The shared
  video-editing/tool-map.md names Lumetri and CapCut controls (CapCut
  mostly [unverified]). Premiere is not used (LEDGER 4bv); Baselight
  appears nowhere. Route covered: CDL and LUT hand-off only.
rating: Partial
evidence: video-editing/tool-map.md; c/frameworks/cdl-and-lut-
  discipline.md; none for Baselight.

4. CDL, LUT & versioned hand-off
senior: ten-number CDL and .cube with named space, versions, proof.
agent: states the maths, limits (no pivot, curves, hue rotation),
  naming rule, 17 against 33 points, ends check, round trip under 1
  per cent of range on a ramp, rebuild test.
rating: Matches
evidence: c/frameworks/cdl-and-lut-discipline.md;
  c/playbooks/version-and-hand-off.md; c/checklists/pre-handoff.md.
  Scenario 15 exists, not scored.

5. Scopes & measurement
senior: waveform, parade, vectorscope, histogram; source frame only.
agent: each scope's reading, targets (floor 2 to 5, peak 94, clipped
  1, crushed 5 per cent), bad-shot procedure, ffprobe and signalstats
  conversion to per cent of range. The agent reads numbers from
  film_finish measures; it does not see scopes.
rating: Matches
evidence: c/frameworks/reading-scopes.md;
  c/frameworks/measures-and-tolerances.md; c/tools.md. Scenario 1 (3).

6. Display calibration & viewing conditions
senior: calibrated display, dim neutral surround, phone checks.
agent: says an uncalibrated screen cannot settle a close call, and
  asks for phone checks at two brightnesses and two browsers, marked
  viewer-or-person. No calibration target, no room or ambient figures,
  and no statement of what the person must do. The agent has no
  display; this is a person's task.
rating: Route
evidence: c/SKILL.md principle 2; c/frameworks/colour-pipeline.md;
  c/uae.md. Direction to the person is partial: the target is not
  stated (video-editing/colour-grading.md names BT.1886 and BT.2035).

## Look, Matching & Skin

7. Correct, match, then look
senior: three ordered passes; look last and switchable.
agent: principle 1; grade-a-film 12 steps with done-when lines; look
  as CDL plus at most one LUT; log, HDR and display-referred sources
  separated.
rating: Matches
evidence: c/SKILL.md; c/playbooks/grade-a-film.md;
  c/frameworks/colour-pipeline.md. Blind scenario 1 (3).

8. Shot matching & scene continuity
senior: hero shot, matching by measure, motivated light kept.
agent: hero rule; luma by slope with the 94 per cent ceiling, power
  past that, offset for the floor; balance in mired (5 at 5,600 K, 14
  at 3,200 K); skin re-read after cooling; strict and looser tables;
  motivated change at most 60 mired; take problems sent back.
rating: Matches
evidence: c/playbooks/match-shots.md;
  c/frameworks/measures-and-tolerances.md. Blind scenario 1 (3),
  which also caught a contradiction in the readings.

9. Secondary grading (windows, qualifiers, tracking)
senior: soft windows, hue-chroma keys, tracked, engine limits known.
agent: the pack uses windows for faces (up to 6 points), cloth (5 to
  10 per cent), flicker-free keys. But it never says the default
  engine refuses a grade inside a mask (`local`) and skin protection
  in a look, nor the workaround. It lists `protectSkin` as a setting.
  Blender part 2 is still arriving; nothing is credited to it.
rating: Partial
evidence: c/playbooks/skin-and-dress.md; c/frameworks/cdl-and-lut-
  discipline.md item 6; contradicts blender/engine-support.md
  (refused by name: local grade, skin protection).

10. Look design from brand and sector
senior: palette and sector to numbers; tested; versioned.
agent: sector table with numbers; four numbers per look (white point,
  contrast, saturation, tone push under 8 per cent); three reference
  frames; re-encode survival test; look-v1 versioning; series rule.
rating: Matches
evidence: c/playbooks/build-a-look.md;
  c/frameworks/looks-by-sector.md. Sector figures are [judgment].

11. Skin tone integrity across the Monk range
senior: per-person shade, hue, level, chroma; no change of person.
agent: Monk named, Fitzpatrick rejected with sources; hue within 10
  degrees of the line; bands 55 to 70, 40 to 60, 25 to 50; chroma 20
  to 35; window cap 6 points; never average two faces; phone check.
rating: Matches
evidence: c/frameworks/skin-tone-range.md;
  c/playbooks/skin-and-dress.md. Bands are [judgment], untested on
  real footage. Blind scenario 1 (3) named shade 4 and its band.

12. UAE dress, light & gold
senior: fold detail in white and black dress; Gulf light; gold true.
agent: white detail 85 to 93, black 3 to 8 per cent; clipped cloth
  rule at 98; midday highlight hold at 92 to 94; mixed light up to
  1,000 to 1,500 K; gold hue kept; dusk and Ramadan light.
rating: Matches
evidence: c/uae.md; c/playbooks/skin-and-dress.md.

13. Brand & product colour fidelity
senior: reference under named light; measured; brand hex checked.
agent: reference with a neutral or second source; hue within 8
  degrees, saturation within 8 per cent, luma within 5; protect before
  look; brand colour within 10 degrees; lamp-lit phone photo refused.
  Uses hue and saturation, not a colour-difference unit.
rating: Matches
evidence: c/playbooks/keep-the-product-true.md;
  c/frameworks/looks-by-sector.md (guards). Scenario 12 not scored.

## Visual Craft, Production Partnership & AI Footage

14. Retention and hook through the grade
senior: first 1 to 3 seconds and cover frame read on a phone in glare.
agent: only glare checks and a look bold enough to survive the encode.
  Nothing on the opening seconds, cover frame, or subject separation.
rating: Partial
evidence: c/uae.md (screens); c/frameworks/platform-re-encoding.md.

15. Brand visual consistency across media
senior: one look across video, stills, thumbnails, carousels, web.
agent: series continuity for video (stored reference frames, look
  versions) is covered. Stills, thumbnails, carousels and web heroes
  are not, beyond a browser check on a hero video.
rating: Partial
evidence: c/playbooks/build-a-look.md; c/playbooks/deliver-for-
  platforms.md. Nothing on Figma, Canva or Adobe stills.

16. Shoot partnership and camera advice
senior: briefs the shooter on light, white balance, chart, profile.
agent: asks the account manager for a swatch or neutral-balanced
  photo; describes Gulf light. No brief for shooters: grey card,
  exposure, camera profile, log or not.
rating: Partial
evidence: c/playbooks/keep-the-product-true.md step 1; c/uae.md.

17. AI-generated footage grading
senior: reviews AI output, cures what a grade can, never ships raw.
agent: SDR display-referred rule; seven faults each with sign,
  measure and cure (flicker over 1.5 per cent, grain 1 to 2 per cent,
  lift at most 10 per cent); stop at three corrections; refusal text
  names shot, fault, measure, reference.
rating: Matches
evidence: c/playbooks/grade-generated-footage.md;
  c/frameworks/generated-footage-faults.md. Blind scenario 1 (3).
  Scenario 4 not scored; cures untested on real model output.

18. Variants, repurposing & same-day turnaround
senior: one master to many ratios; fast event grades.
agent: one grade, exports differ (editor's job); a safe-area note.
  Effort figures are given (60 to 90 minutes for three shots). No
  event or same-day procedure, no aspect-ratio checks of the grade.
rating: Partial
evidence: c/playbooks/deliver-for-platforms.md;
  c/playbooks/grade-a-film.md (Effort).

## Delivery, Localisation, Compliance & Operations

19. HDR / SDR decision
senior: SDR or HDR by destination, source, screens, time.
agent: SDR-only rule with five triggers; separate SDR grade; phone
  HLG converted once; tone-map failure cures; YouTube HDR needs; P3
  tagged BT.2020 fault; Instagram and TikTok rows not verified for an
  edited master.
rating: Matches
evidence: c/playbooks/deliver-hdr-or-not.md;
  c/frameworks/hdr-and-wide-gamut.md. Blind scenarios 16 and 18 (3
  each); the test read the Instagram row as unverified where the
  rubric reads verified, so the pack and rubric disagree.

20. Platform re-encoding & colour tags
senior: BT.709 tags, range, shift diagnosis, grade for the encode.
agent: tag all three as BT.709, limited range; symptom table (crushed,
  grey, matrix, one player); re-encode effects; private upload by a
  person, else "unproved on the platform". Instagram, TikTok and
  LinkedIn tag handling is unconfirmed.
rating: Matches
evidence: c/frameworks/platform-re-encoding.md;
  c/playbooks/deliver-for-platforms.md. Scenario 3 not scored.

21. Deliverables to spec & final QC
senior: legal range, 10-bit masters, broadcast or cinema masters, probe.
agent: EBU R 103 range, probe to BT.709, pre-hand-off checklist,
  master against stored copy. Nothing on master codec or bit depth for
  the grade, or on TV, cinema or outdoor masters.
rating: Partial
evidence: c/checklists/pre-handoff.md;
  c/frameworks/measures-and-tolerances.md.

22. Arabic and bilingual localisation
senior: Arabic legible on grade; one look across languages; seasons.
agent: four lines: strong looks lower thin Arabic legibility, fix the
  background first; seasonal accent moves, base look stays. No contrast
  figure, no Arabic-and-English variant check.
rating: Partial
evidence: c/uae.md (Language and graphics; Colour and symbols).

23. Compliance & claim-safe colour
senior: grade never implies a result; permits through compliance.
agent: one grade for before-and-after pairs, "skin is corrected, never
  improved", escalation to Director and compliance, no compliance
  claim in the pass. UAE permit rules are left to compliance.
rating: Matches
evidence: c/playbooks/keep-the-product-true.md; c/checklists/review-
  check.md; c/examples/grade-pass-sahaab.md. Scenario 7 not scored.

24. Client-in-the-room handling
senior: presents looks live, separates taste from fault, gets approval.
agent: the agent has no room. Pack: "prepared for a person's
  release"; taste points go to the Director; reviewer refusals are
  handled. Nothing on presenting A/B looks, remote review, or
  recording a client's approval. App cover: release_request,
  signoff_decide, escalate in agent.md (behaviour not read).
rating: Route
evidence: c/SKILL.md (Acting alone); c/playbooks/rework-after-
  refusal.md. Direction to the person is partial.

25. Consistency proof & records
senior: sheet, per-scene table, open issues, version trail.
agent: three frames per shot at 25, 50, 75 per cent, same crop,
  skin and neutral patches, cut-order page, table, draft-engine
  caveat, stale sheet rule, template with owners.
rating: Matches
evidence: c/playbooks/prove-consistency.md; c/templates/grade-pass.md;
  c/playbooks/version-and-hand-off.md. Blind scenario 1 (3).

## Gaps to close
- Resolve node-based finishing: node-tree procedure, Studio features,
  ACES menu steps, and state film_finish is Blender-only unless the
  host passes Resolve; pack: colour-grading
- Cross-tool fluency: add which-tool-for-what for Baselight, Lumetri
  and CapCut and whether the CDL, LUT and EDL route covers each; pack:
  colour-grading (Lumetri, CapCut: video-editing)
- Secondary grading: state the engine refuses local grades and skin
  protection, give the workaround (whole-clip grade, separate pass,
  retake), drop `protectSkin` as available; pack: colour-grading
- Retention and hook through the grade: opening seconds, cover frame,
  subject separation checks on a phone; pack: colour-grading
- Brand visual consistency across media: stills, thumbnail and web
  hero looks from the same reference frames; pack: colour-grading
- Shoot partnership: a brief for shooters (chart, white balance,
  exposure, profile, Gulf midday and mall light); pack: colour-grading
- Variants and same-day turnaround: ratio checks, event procedure
  with a stored look; pack: colour-grading
- Deliverables to spec: master codec and bit depth, TV, cinema, and
  outdoor masters; pack: colour-grading (platform-specs)
- Arabic localisation: contrast figure, Arabic and English variant
  check; pack: colour-grading
- Route lines to add: display calibration (name the target, room and
  what a person does) and client-in-the-room (live look session, A/B,
  recorded approval); pack: colour-grading
- Also align the pack and rubric on the Instagram HDR row; pack:
  colour-grading, evals

Ratings count: Exceeds 0, Matches 14, Partial 9, Missing 0,
Untested 0, Route 2 (25 bullets).
