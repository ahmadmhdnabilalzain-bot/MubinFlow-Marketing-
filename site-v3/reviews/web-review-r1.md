# Build-round review: MubinFlow home page (EN & AR)

Verdict: **RETURN**

## What works (keep in the next round)

- **Hero first glance and hierarchy:** Both 1440 wide heroes and 390 phone
  first screens clearly answer what the company is, who it serves, and what
  is open today. The R1 picture fits the calm dark ground cleanly, and
  putting the chooser above the poster on phone makes the main action
  immediate.
- **Arabic hero composition:** The wide Arabic hero is a true right-to-left
  build, not a flipped picture: the active marketing window moves to the
  right beside the headline while its internal layout and check marks stay
  unflipped, directional arrows mirror (`↖`), and `MubinFlow` stays unflipped.

## Evaluation against the standard

- **Room for words & legibility (FAIL):** At scroll 900 and 1800 on 1440 EN
  (and scroll 900 on 1440 AR), the live 3D scene's yellow connecting beam
  cuts directly behind the body copy and headlines ("websites and SEO...",
  "Renewals,"), breaking contrast. On 390 phone at scroll 900 (EN and AR),
  the illustration label at the foot of the poster is clipped at the inline
  start edge and fades to unreadable dark grey (well below 4.5:1).
- **Idea consistency & taste tells (FAIL):** The hero carries the disciplined
  R1 software language, but scrolling to 900 drops the visitor back into the
  rejected Round 0 aesthetic—glowing gold rings, giant extruded "M"
  monoliths, heavy bloom, and floating star dust. The business read notes
  that rings and threads read as jewellery or lighting rather than B2B
  software, and gold-on-black glow is a stock luxury tell.
- **Sector craft & Arabic details (MIXED):** In the Insurance Brokers
  section (scroll 1800), the glowing "M" ring stays visible on the right
  while an Insurance screen is barely emerging at the bottom-left edge under
  the headline. In Arabic (`رسم توضيحي أعدّ لـ MubinFlow`), the tatweel after
  `ل` leaves a disconnected bar before the Latin word; in the sticky bottom
  pill at AR scroll 900, `التسويق` sits on the left of `وسطاء التأمين`,
  reversing the RTL order set in the hero chooser.

## Required changes, in order of impact

1. **Clear the live 3D scene from the text column (Room for words /
  Legibility).**
  At 1440 scroll 900 and 1800, the yellow 3D beam and lower-left ring slice
  through the English headline and body text, dropping contrast below 4.5:1.
  Constrain the 3D camera path and beam geometry to the visual half of the
  viewport (right in EN, left in AR) across all scroll steps so the copy
  column always sits over pure dark ground; I will check contrast at the
  worst pixel across scroll 900 and 1800 in both languages.

2. **Align the scroll scene with R1 and tame the gold bloom (Brand fit /
  Taste).**
  The giant glowing gold "M" pedestals and star particles at scroll 900 and
  1800 reintroduce the Round 0 jewellery/lighting look rejected in the
  business read, clashing with the matte R1 hero. Tone down the bloom,
  remove the star particles, and shift the 3D nodes toward the matte dark
  ink and crisp yellow accent language of R1, ensuring the Insurance node
  (not the "M" node) holds the focal spot at scroll 1800; I will check
  visual continuity from scroll 0 to 1800.

3. **Fix clipping and contrast on the phone illustration disclosure
  (Legibility / Compliance).**
  At 390 scroll 900 in both EN and AR, the required label ("An illustration
  made for MubinFlow...") is clipped off the edge ("...illustration",
  "...توضيحي") and set in near-invisible low-contrast grey. Bring the label
  inside the 16 px page margin at 14 px minimum and raise its text colour to
  at least 4.5:1 contrast against the dark backdrop; I will verify legibility
  and full line wrap at 360 and 390 px.

4. **Match RTL reading order in the Arabic sticky switcher (Arabic RTL).**
  In the wide Arabic hero chooser, `التسويق` leads on the right and
  `وسطاء التأمين` follows on the left, but the floating bottom-left switcher
  at scroll 900 reverses them (`وسطاء التأمين` on the right, `التسويق` on the
  left). Set the sticky switcher's DOM and flex order so `التسويق` leads on
  the inline-start (right) side; I will check both bars in RTL.

5. **Clean the mixed-script join in the Arabic disclosure line (Arabic
  craft).**
  In `أعدّ لـ MubinFlow`, the preposition `لـ` uses a tatweel before a Latin
  run, rendering as an awkward floating stroke. Rewrite cleanly without
  tatweel (for example `أُعدّ لصالح MubinFlow` or `خاص بـ MubinFlow` wrapped
  with proper `<bdi>` isolation, confirmed with the copywriter); I will
  inspect the rendered join at 100%.

---

Files sent (18):
- skills/creative-director/SKILL.md
- site-v3/PICTURES.md
- skills/industry-playbooks/know-the-business.md
- skills/taste/score-sheet.md
- skills/taste/great-visual.md
- skills/taste/slop-design-sound.md
- skills/taste/slop-picture-film.md
- skills/taste/gulf-cliches.md
- skills/creative-director/frameworks/critique-method.md
- skills/creative-director/frameworks/web-hero-direction.md
- skills/creative-director/frameworks/sector-technology.md
- skills/creative-director/frameworks/imagery-motion.md
- skills/creative-director/frameworks/colour-accessibility.md
- skills/creative-director/frameworks/typography-arabic-latin.md
- skills/creative-director/frameworks/accessibility-evaluation.md
- skills/design-foundations/experience/senior-page-review.md
- skills/design-foundations/space/rtl-mirroring.md
- skills/design-foundations/phone/desktop-to-phone.md
Model: gemini-4-carbon
Tokens: 40538 in, 1277 out, 0 thinking
Cost: USD 0.1877

## Worker notes on this review
- Cost 0.1877 USD (Gemini). Verdict RETURN.
- Item 3 fixed (label out of the fade mask, 14px, readable colour).
- Item 5 fixed (no tatweel: "من أجل").
- Item 4 not a fault: at scroll 900 the pill reads right to left
  (التسويق on the right), same order as the hero chooser.
- Items 1 and 2 are the live scene (gold rings, M, dust, thread),
  rejected look from round 0, now clashing with R1. Held for the lead.
