# Film Review Round 2: Home Page

## Verdict

RETURN (3 changes).

## Round 1 Fixes Checked

- Fix 2 (solid ink header): PASS. No scrolling text bleeds behind the
  wordmark or language toggle in any of the four cuts.
- Fix 3 (phone hero order): PASS. Keeping the sector chooser on screen
  one before the poster at 00:05–00:08 works cleanly and serves
  conversion.
- Fix 4 (desktop scene offset 0.28): PASS on the hero (00:00–00:01) and
  Marketing (00:04–00:07), where the window sits centered in the open
  column. Fails during the Insurance Brokers scroll (see Change 2).
- Fix 5 (Arabic footer company name isolate): PASS at 1440 (00:18–00:22)
  and in the 390 colophon line (00:20–00:21), where `QuotesDone
  Technologies` holds intact. Fails on the 390 footer heading (see
  Change 3).
- Fix 1 (floating sector pill before light footer): FAILS at 00:17 in
  both 1440 cuts (see Change 1).

## What Must Survive the Next Round

The solid ink header, the hero art composition and honesty caption in
both scripts, the phone sector-first hierarchy, and the Marketing scroll
stage (00:04–00:07 at 1440) where the yellow agent dot and check-mark
window balance the copy column cleanly.

## Changes Required (Ranked)

1. **Craft and legibility — floating sector pill still overlaps the
   light footer.**
   - Evidence: In English 1440 at 00:17 (bottom right) and Arabic 1440
     at 00:17 (bottom left), the white footer has already entered the
     bottom ~60 px of the viewport while the dark floating sector pill
     (`Marketing ↗ | Insurance Brokers ↗` / `التسويق ↗ | وسطاء التأمين ↗`)
     is still pinned directly on top of the white strip. It only clears
     at 00:18.
   - Change: Increase the intersection-observer bottom root margin (or
     trigger threshold against the footer top edge) by at least the pill
     height plus its bottom offset (~80–100 px) so the pill hides or
     unpins before the white footer enters the viewport.
   - Check: Scrub 1440 EN and AR across the footer entry; no frame shows
     the dark pill over the light footer background.

2. **Framing and crop safety — desktop 3D Insurance window clips off the
   viewport edge during its section.**
   - Evidence: In English 1440 from 00:08 to 00:16, the right-hand
     Insurance Brokers 3D window slides across the right edge of the
     1440 frame (half-cut at 00:08–00:10, right border still clipped at
     00:14–00:16). In Arabic 1440 at 00:08–00:16, the mirrored window
     clips or crowds the left edge before drifting.
   - Change: Pull the camera target or X-offset for the Insurance
     Brokers scroll keyframe inward so the active window sits inside the
     open column with breathing room from the outer viewport edge,
     matching the framing of the Marketing stage at 00:05–00:06.
   - Check: Scrub 00:08–00:16 in 1440 EN and AR; all four borders of the
     focused Insurance window remain inside the viewport.

3. **Craft and legibility — footer company heading overflows the 390 px
   phone viewport.**
   - Evidence: In English 390 (00:16–00:21) and Arabic 390
     (00:16–00:20), the large footer heading `QuotesDone Technologies`
     is forced onto a single line (`nowrap`) at a desktop-like font size
     and clips off the right edge of the screen (`QuotesDone Technologi`
     in EN; `es` clipped at the right margin in AR).
   - Change: Keep the `bdi` / isolate rule so RTL punctuation never
     scrambles the Latin name, and scale the footer heading down on
     narrow viewports (e.g., `clamp()` or a mobile token that fits
     23 Latin characters inside `390px` minus horizontal padding without
     horizontal clipping or mid-word breaks).
   - Check: Inspect 390 EN and 390 AR at the footer; the full string
     `QuotesDone Technologies` is visible with standard left and right
     page margins intact.

---

Files sent (17):
- skills/creative-director/SKILL.md
- site-v3/PICTURES.md
- skills/industry-playbooks/know-the-business.md
- skills/taste/score-sheet.md
- skills/taste/great-visual.md
- skills/taste/great-hook-script-story.md
- skills/taste/slop-picture-film.md
- skills/taste/slop-design-sound.md
- skills/taste/benchmark.md
- skills/taste/gulf-cliches.md
- skills/creative-director/frameworks/critique-method.md
- skills/creative-director/frameworks/hero-film-craft.md
- skills/creative-director/frameworks/platform-native-creative.md
- skills/creative-director/frameworks/short-form-loudness.md
- skills/creative-director/frameworks/honest-picture.md
- skills/creative-director/frameworks/ai-asset-direction.md
- skills/creative-director/frameworks/imagery-motion.md
Model: gemini-4-carbon
Tokens: 39239 in, 1132 out, 0 thinking
Cost: USD 0.1796
