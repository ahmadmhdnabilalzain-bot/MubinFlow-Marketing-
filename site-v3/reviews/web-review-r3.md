# Review Decision: Reskinned Live Scene (Round 3)

**Verdict:** RETURN

Two of the four points from Round 2b are resolved (the Insurance layout now has
its own client rows, calendar grid and unequal quote cards with no yellow dot,
and the window edges are legible). Two defects remain open and block the move
to film rounds:

1. **Craft and continuity (thread misses the Marketing agent dot in Arabic):**
  In English 1440 at 900, the yellow thread passes directly through the
  Marketing agent dot. In Arabic 1440 at 900, the mirrored thread terminates
  well to the right of the dot in the gap between the cards, leaving the dot
  disconnected. Update the mirrored 3D spline coordinates in the Arabic desktop
  scene so the thread passes cleanly through the centre of the Marketing agent
  dot, matching English.

2. **Phone crop and visual hierarchy (top window severed and yellow rule
  broken):**
  Removing the fixed canvas on phone solved the scroll collision cleanly—keep
  the plain ink sections below. However, in both English and Arabic phone at
  1000, the top third of the upper Insurance window is sliced off by the top
  edge of the frame right under the header, violating the Picture Plan rule
  that no panel is cropped at its edge and the top eighth holds plain ink. In
  addition, the yellow thread slashes across the calm Insurance window on
  desktop (1440 at 1800 in both languages), breaking the rule that yellow stays
  strictly inside Marketing. Reframe or pin the phone poster (`object-position:
  top` or full natural aspect ratio) so the entire upper Insurance window and
  its top ink margin are visible without clipping, and fade or terminate the
  desktop yellow thread before it crosses the Insurance window face.

**What must survive the fix:**
Keep the plain-ink scroll behaviour on phone (no fixed 3D canvas under copy),
the distinct Insurance window interior, the crisp lighter window borders, and
the clean RTL typographic alignment and arrow mirroring. Resend Arabic 1440 at
900, English 1440 at 1800, and English phone at 1000 to verify before film
rounds.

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
Tokens: 38381 in, 504 out, 0 thinking
Cost: USD 0.1636

## Worker note
Round 3 verdict RETURN; per the lead, no fourth round. Open points:
(1) Arabic: the thread misses the Marketing dot (mirrored geometry).
(2) The yellow thread crosses the Insurance window on desktop at
scroll 1800 (yellow should stay in Marketing). The phone crop point
comes from a mid-scroll capture of the hero picture (its top is whole
at scroll 0); a reviewer pass on the real phone hero still stands.
Also fixed after the capture: phone footer voids (two columns), beats
no longer 100svh on phone; bar checks en/ar x off/force 4 of 4 PASS.
