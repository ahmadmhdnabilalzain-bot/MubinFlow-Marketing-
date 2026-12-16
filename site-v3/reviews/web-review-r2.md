# Direction check: Round 2b reskin

## Verdict

RETURN.

The visual world is agreed: replacing the glowing gold rings, bloom and
dust with flat matte ink windows, clean card grids and a restrained
yellow thread brings the below-the-fold scene into the same calm B2B
software world as the R1 hero. The desktop copy-column mask also protects
legibility well, and the Arabic mirror respects reading order. Keep that
restraint, palette and desktop copy boundary.

However, four direction and layout breaks remain—one of which directly
contradicts the R1 product rules in `PICTURES.md`, and two of which fail
on phone. Fix these in the free prototype before moving to film rounds.

## Required changes (in order of impact)

1. **Product differentiation and yellow rule (Brief fit).** In the R1
   spec (`PICTURES.md`), yellow and the active agent dot belong strictly
   to the Marketing workspace ("none lies outside the marketing window");
   the Insurance Brokers window must be "calm and still, with client
   rows, a calendar grid, three quote cards of unequal height and a
   claims list". At scroll 1800 (EN and AR), Insurance Brokers carries a
   yellow agent dot and a near-identical six-card grid. Remove the yellow
   dot from the Insurance Brokers window and reshape its blocks into
   client rows, a calendar block and unequal quote cards so each live
   module shows its own job.
2. **Phone canvas collides with scrolling HTML and leaves dead space
   (Phone pass).** At phone 1300, the top-30-per-cent mask leaves roughly
   half the viewport height completely blank black between the caption
   and the "Marketing" heading. At phone 2300, the scrolling "Start"
   button from Marketing sits right on top of the fixed 3D window above
   "Insurance Brokers". Never let scrolling text or buttons pass over an
   unmasked 3D canvas: either place the 3D windows inline per section on
   phone instead of fixed-top, or hide the fixed 3D canvas while HTML
   blocks scroll through the top 30 per cent, and tighten section
   vertical spacing so phone screens have no dead black void.
3. **Thread-to-dot geometry (Craft).** In R1, the yellow trail moves
   between cards and ends directly on a check mark beside the agent dot.
   Here, in EN 900 and 1800, the yellow line slashes straight across the
   window face far from the dot, reading like a strike-through; in AR 900
   and 1800, it terminates abruptly on a card corner. Route or anchor the
   thread cleanly into the Marketing agent dot (or a check-mark node on
   the window frame) so it reads as an intentional agent path, never a
   random slash across the UI.
4. **Window Separation and framing (Hierarchy).** In AR 900, a second
   window with a yellow dot overlaps behind the active Marketing window
   at the top-left, muddying the single-module focus; on phone 2300, the
   window is clipped hard and dim. Keep one active window cleanly framed
   per product stop with a subtle 1 px cool-slate border or tonal step so
   its silhouette reads clearly against `#10151c` without overlapping
   neighbours.

Resend the six scroll captures once these four points hold; I will verify
the Insurance layout, phone scroll clearance and thread anchor, then sign
off for film rounds.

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
Tokens: 37430 in, 794 out, 0 thinking
Cost: USD 0.1656
