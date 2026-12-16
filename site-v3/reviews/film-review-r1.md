# Film review: MubinFlow home page, round 1

Verdict: RETURN

## Overall assessment

- **Motion and sequence:** The page feels composed, serious and capable. The
  desktop live scene tracks the scroll smoothly without fighting the copy: the
  yellow thread lands cleanly inside the Marketing window and stops there,
  while the Insurance Brokers window stays calm and unlit in yellow, matching
  the brief. Copy columns and the sector chooser stay completely clear of the
  3D windows throughout.
- **Arabic parity:** The Arabic 1440 and 390 builds are true structural mirrors
  of English, not patched flips. Camera angles, light direction, directional
  arrows (`↖` and `←`), typography hierarchy and the floating quick-switcher
  mirror naturally while keeping check marks unflipped.
- **Phone first impression:** Clean and direct on the first screen—headline,
  proposition and live sector links are immediately usable at 00:00 without
  clutter. However, pushing the R1 poster below the entire eight-sector grid
  delays visual proof of the software until second 03–06, and its stacked
  window order reverses the narrative below it.
- **What must survive the next round:** Keep the calm scroll pacing, the dead
  zone keeping copy clear of the desktop 3D stage, the restraint of the yellow
  thread stopping at Marketing, and the crisp bilingual mirror.

## Required changes (in order of impact)

1. **Hide or dock the floating sector pill over the light footer (Desktop EN &
  AR).**
  - *Criterion:* Craft and collisions.
  - *Evidence:* In English 1440 (00:18–00:19) and Arabic 1440 (00:18–00:19),
    the dark floating quick-switcher (`Marketing ↗ | Insurance Brokers ↗`) stays
    pinned over the incoming white company footer before disappearing abruptly
    at 00:20.
  - *Change:* Fade out or dock the floating bar at the bottom boundary of the
    dark `"More sectors are coming."` band so it never crosses onto the white
    footer surface. I will check the 00:17–00:21 transition in both desktop
    scrolls.

2. **Fix the top header mask so scrolling content does not bleed or clip behind
  the wordmark (All four builds).**
  - *Criterion:* Legibility and craft.
  - *Evidence:* Scrolling headlines, body lines and yellow CTA buttons pass
    directly behind the translucent sticky header bar and collide with the
    `MubinFlow` wordmark and language toggle (visible at EN 1440 00:04 & 00:08,
    EN 390 00:01 & 00:18, AR 1440 00:08, AR 390 00:11 & 00:18).
  - *Change:* Give the sticky header an opaque `#10151c` ground (or a crisp
    bottom border/short gradient skirt that reaches full opacity above the text
    cap-height) so scrolling elements tuck cleanly underneath without bleeding
    through the brand mark.

3. **Match the phone poster's reading order to the page sequence, or surface it
  higher (Phone EN & AR).**
  - *Criterion:* Hierarchy and phone first impression.
  - *Evidence:* On EN 390 and AR 390 (00:00–00:06), the first screen is
    text-only; when the R1 poster arrives at 00:04–00:06, the calm Insurance
    window sits on top and the active yellow-trail Marketing window sits
    beneath, whereas the page copy immediately below leads with Marketing first
    and Insurance second.
  - *Change:* Either move the hero illustration above the `"Choose your sector"`
    grid so mobile visitors see software on screen one, or ensure the visual
    reading order aligns with Marketing first and Insurance second. Verify that
    primary live CTAs remain easy to reach.

4. **Resolve the right-edge crop on the Insurance desktop 3D window (Desktop EN
  & AR).**
  - *Criterion:* Framing and craft.
  - *Evidence:* At EN 1440 (00:09–00:10) and AR 1440 (00:09–00:10, left edge),
    the flat ink Insurance window enters clipped by the viewport edge and at
    00:13–00:15 a second ghosted companion panel slides partially off-frame.
  - *Change:* Pull the desktop stage camera or panel X-offset slightly inward
    during the Insurance and `"More sectors"` beats so the active software
    window sits comfortably inside the viewport margin rather than clipping at
    the screen edge.

5. **Fix mixed-direction wrapping in the Arabic footer attribution line (Phone &
  Desktop AR).**
  - *Criterion:* Arabic typography craft.
  - *Evidence:* In AR 390 (00:20–00:21), the mixed Arabic/Latin sentence breaks
    awkwardly across two lines (`MubinFlow من تطوير شركة QuotesDone` / `،دبي،
    الإمارات العربية المتحدة. Technologies`), stranding `Technologies` away
    from `QuotesDone` with a leading comma.
  - *Change:* Isolate `"QuotesDone Technologies"` in an inline `<bdi>` or
    `dir="ltr"` nowrap span so the legal company name never splits across lines
    or swaps punctuation order in RTL.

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
Tokens: 39271 in, 1269 out, 0 thinking
Cost: USD 0.1825
