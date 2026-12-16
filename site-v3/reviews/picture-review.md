# Review of finished hero pictures: MubinFlow (Route R1)

## 1. Wide English finish

Status: **Partial**

- **Drift:** Every window, card, waiting panel, seam, dot and trail
  holds its exact clay position and size. However, the lit check mark
  at the upper-right bend of the yellow trail (top-middle card) is
  smoothed into a plain 90-degree corner, dropping one mark.
- **Counts:** Fails the check-mark count. Two large windows and six
  waiting panels hold, but only four lit check marks survive instead
  of five (one on the top-left card, one beside the dot on the
  bottom-middle card, two in the right-hand queue; the top-middle
  corner tick is missing).
- **Text-safe box and ground:** Pass. The left 45 per cent and top 30
  per cent are empty; the deep ink ground and horizon are calm and
  smooth.
- **Palette and surfaces:** Pass. Yellow is strictly confined to the
  dot, trail and check marks in the left window. Face tones stay deep
  ink with no kiosk or pale slab leaked from the style reference.
- **No lettering or people:** Pass. Every block is a clean geometric
  bar with no fake text or figures.
- **Finish:** Pass. Crisp satin-metal bevels, soft contact shadows
  under the six waiting panels, low upper-left key light and subtle
  grain read as a serious software company.

## 2. Wide Arabic finish

Status: **Fail**

- **Drift:** Window frames, cards, panels and the dark calendar seam
  stay locked to the clay, but two check marks on the trail are lost:
  both the top-middle corner tick and the tick beside the agent dot
  on the bottom-middle card were absorbed into the line and dot glow.
- **Counts:** Fails the check-mark count. Two large windows and six
  waiting panels are clear, but only three lit check marks remain of
  the five in the clay (top-left card plus two in the queue).
- **Text-safe box and ground:** Pass. The right 45 per cent and top 30
  per cent hold no objects, and the ground tone is steady.
- **Palette and surfaces:** Pass. Yellow stays inside the right-hand
  Marketing window; ink faces and matte dark waiting panels are clean.
- **No lettering or people:** Pass. Pure interface blocks only.
- **Finish:** Pass. Upper-right key light, satin rims, soft ground
  shadows and fine grain match the English edition's craft.
- **Arabic true flip:** Pass. Composed in Blender, not mirrored:
  Marketing sits on the right and Insurance on the left, while each
  window's internal layout, trail path and remaining check marks read
  left-to-right identically to the English edition.

## 3. Phone poster finish

Status: **Partial**

- **Drift:** Windows, cards, dark seam and the 3x2 panel grid match
  the clay without movement, except at the upper-right bend of the
  trail (top-middle card), where the clay's jagged check mark was
  flattened into a plain right-angle corner.
- **Counts:** Fails the check-mark count. Two stacked windows and six
  waiting panels are present, with four crisp lit check marks instead
  of five (the top-middle corner tick is gone; the tick beside the dot
  survived cleanly here).
- **Text-safe box and ground:** Pass. The top eighth is clear and
  calm for the HTML copy above.
- **Palette and surfaces:** Pass. Yellow appears only on the lower
  window's marks, dot and trail; deep ink faces hold.
- **No lettering or people:** Pass. No text-like marks or people.
- **Finish and phone read:** Pass. The stacked hierarchy, trail,
  uneven quote cards and six waiting panels read clearly at phone
  width with no cropped edges, finished with sharp satin rims and
  clean anti-aliased marks (fixing the clay's stepped pixels).

## Verdict: RETURN

What must survive the next round: the locked window and panel
geometry, the calm ink-blue ground, the satin-metal frame finish and
the composed Arabic scene flip. Use the planned second-attempt
hard-mask edit (only one redo per slot is needed) to fix these points
in order of impact:

1. **Restore the two missing check marks on Wide Arabic:** run the
   hard-mask edit over the top-middle and bottom-middle card corners
   in the right window so all five lit yellow check marks read clearly
   against the clay, including the tick beside the agent dot.
2. **Restore the fifth check mark on Wide English:** hard-mask the
   upper-right bend of the yellow trail on the top-middle card in the
   left window so the tick shape is distinct from the 90-degree turn,
   bringing the count to five.
3. **Restore the fifth check mark on the Phone poster:** hard-mask the
   same top-middle card trail corner in the lower window so the fifth
   lit check mark matches the clay layout with crisp edges rather than
   a plain right-angle bend.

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
Tokens: 40648 in, 1169 out, 0 thinking
Cost: USD 0.1860
