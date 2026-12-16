# Creative review: route R1 hero pictures, round 2

Verdict: **PASS**

The three hero pictures (wide English, wide Arabic, phone poster) pass
every check in `site-v3/PICTURES.md` and are signed off for build. Saving
the spare model calls and restoring the lost check marks directly from the
Blender passes was the right production call.

## Check against the acceptance list

- **Repaired check marks (craft and integration):** They read as native
  parts of the picture, not as a patch. In all three assets, the restored
  two-stroke check at the top-middle trail corner—and the mark beside the
  agent dot in the wide Arabic asset—match the picture's own measured
  warm yellow, anti-aliasing, stroke weight and soft bloom. In fact, they
  improve on the raw clay's jagged pixel steps while sitting cleanly in
  the finished lighting.
- **Counts:** Exact at 100 per cent across all three slots. Two large
  product windows, six unlit waiting panels (one level row of six on
  wide; a three-by-two grid on phone), and all five lit yellow check marks
  present in the marketing window (top-left card, top-middle trail corner,
  bottom-middle card beside the agent dot, and the top two rows of the
  right-hand queue).
- **Drift against the clay:** None. Every window frame, card, bar,
  unequal quote column, calendar block, dark seam between the tallest
  quote card and the calendar grid, waiting panel and horizon line holds
  its exact Blender position and proportion. No panel is cropped at its
  outer or lower edge.
- **Text-safe boxes:** Clean and smooth in deep ink-blue (`#10151c`). On
  wide English, the left 45 per cent and top 30 per cent hold no objects;
  on wide Arabic, the right 45 per cent and top 30 per cent hold no
  objects; on the phone poster, the top eighth is clear.
- **Yellow discipline:** Warm yellow (`#f5d442`) is strictly confined to
  the five lit check marks, the agent dot and its trail inside the
  marketing window (left on wide English, right on wide Arabic, lower on
  phone). Zero yellow bleed into the calm insurance window or the ground.
- **No lettering or people:** Clean. Plain geometric bars and blocks only;
  no stray glyphs, numerals or figures anywhere.
- **Surface finish and lighting:** Satin metal frames, matte charcoal and
  deep ink faces, crisp edges, soft contact shadows and subtle studio falloff
  (key from upper left on wide English and phone; upper right on wide
  Arabic).
- **Arabic edition as a true flip:** Scene, camera and key light mirror
  the English wide layout properly, while each window's internal layout
  and the orientation of every check mark remain unflipped, matching the
  Arabic clay pass.
- **Phone read:** At mobile width (390 px equivalent), the stacked
  hierarchy, the thin dark seam in the upper insurance window, the yellow
  trail and all five lit check marks remain legible at a glance.

## Next steps for build (no changes to the art)

- Keep C2PA Content Credentials intact on the 2K PNG masters and verify
  whether the build-time AVIF and WebP exports preserve them, logging tool,
  model, passes and composite edits in the asset record.
- Pin `object-fit: cover` to the object side as confirmed by the Web
  Developer (right on wide English, left on wide Arabic, bottom on phone)
  and verify live HTML headline and button contrast over the ink ground.

---

Files sent (17):
- skills/creative-director/SKILL.md
- site-v3/PICTURES.md
- skills/industry-playbooks/know-the-business.md
- skills/taste/score-sheet.md
- skills/taste/great-visual.md
- skills/taste/slop-picture-film.md
- skills/taste/ai-tells.md
- skills/taste/benchmark.md
- skills/taste/gulf-cliches.md
- skills/taste/slop-design-sound.md
- skills/creative-director/frameworks/critique-method.md
- skills/creative-director/frameworks/honest-picture.md
- skills/creative-director/frameworks/ai-asset-direction.md
- skills/creative-director/frameworks/imagery-motion.md
- skills/creative-director/frameworks/colour-accessibility.md
- skills/creative-director/frameworks/typography-arabic-latin.md
- skills/creative-director/frameworks/sector-technology.md
Model: gemini-4-carbon
Tokens: 40530 in, 828 out, 0 thinking
Cost: USD 0.1787
