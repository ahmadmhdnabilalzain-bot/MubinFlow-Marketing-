# The master guide (part 3: copy, light, wayfinding, media)

Verified: 2026-12-14

Part 3 of the owner's master guide (LEDGER 4jg, 4jh). Read [part 1](
master-guide.md) for how each item is checked and reported. Every
item binds. Copy items hold in English and Arabic alike.

## Copy and microcopy

### G43. Short headlines, human subtext
- Do: write like an editorial director. Aim at headlines of 2 to 4
  words (a line the client or owner approved stands word for word),
  each with one crisp, human line of subtext that says something
  concrete and specific to this client.
- Check: read every headline in the built text (`site_workspace`), both
  languages: past 4 words ask for a shorter line; no word count alone
  refuses one.

### G44. No generic fluff
- Do: none of "Revolutionize your workflow", "Seamless digital
  solutions", "cutting-edge", "world-class", or the Arabic fluff
  "ثورة في عملك" and "حلول رقمية متكاملة". Say the plain, concrete
  fact (C5).
- Check: search the copy for these phrases and their kin; any hit fails.

### G45. Bespoke microcopy
- Do: every button, scroll indicator and nav link is
  written for this page, as in "Scroll to explore", "Selected Works
  [04]", "Initiate Project". Never "Learn more", "Click here", "Read
  more", or "اكتشف المزيد", "اضغط هنا", "اقرأ المزيد".
- Check: `lintNever` in `site_check` searches link and button names and
  aria labels for those labels: zero; a link's name says where it goes.

## Light, depth and glass

### G46. Directional light hierarchy
- Do: the interface is a stage lit from above, one light source (S1).
  The top edge of a card or glass panel catches light (`border-top:
  1px solid` at 10 to 20 percent white alpha, better a tinted
  near-white token at that alpha); the bottom edge falls into shadow.
  This translucent highlight is allowed under G2.
- Check: pictures at 200 percent: top edge lighter than bottom edge on
  each panel; CSS: the highlight is a token, alpha under 25 percent.

### G47. Layered glass
- Do: `backdrop-filter: blur(16px) saturate(140%)` with an inner
  specular highlight `box-shadow: inset 0 1px 0` at 10 percent white
  alpha, so 3D elements glow softly behind the panel; an edge always
  (S4). Text on glass still meets 4.5 to 1 (3 to 1 large). Fall back
  to a solid tinted surface under `@supports not (backdrop-filter)` and
  on a low-power phone.
- Check: no `site_check` id measures contrast; compute it for glass
  text on the brightest crop behind it; the fallback rule exists in the
  CSS.

## Navigation and wayfinding

### G48. Minimal floating header
- Do: at most 3 or 4 links plus 1 primary action; `mix-blend-mode:
  difference` or an adaptive glass blur so it never blocks the 3D
  canvas. A difference-blend header still meets 4.5 to 1 (3 to 1 large)
  over every frame it crosses.
- Check: count header links in the markup: 5 or more fails;
  compute the contrast over the lightest and darkest sections.

### G49. Progress or chapter indicator
- Do: on a long storytelling page, a hairline progress bar, a section
  index such as 01 / 05, or a minimal rail, driven by scroll-driven
  animation or `IntersectionObserver`. Chapter numbers are wayfinding
  only, never the label of a technique (C1).
- Check: markup has the indicator on a page over about four screens;
  its text names chapters, not build terms.

### G50. Full-screen menu drawer
- Where: booking, buying and paid landing pages show a full bar from
  1200 px; brand and experience pages may use a menu button and drawer at
  every width; phones always have a menu button. The main action stays
  visible.
- Do: a choreographed full-screen drawer, not a cramped dropdown:
  staggered kinetic links, preview thumbnails on hover (not on touch),
  smooth backdrop blur. It traps focus, closes on Escape, returns focus
  to its button, sets `aria-expanded`, and staggers only when motion is
  allowed.
- Check: keyboard pass: Tab stays inside, Escape closes, focus returns;
  reduced-motion picture shows the links without stagger.

## Asset and media direction

### G51. One grade across all media
- Do: every image, video loop and 3D model shares one colour grade,
  contrast and lighting mood; state the grade in the build notes
  (black and white points, tint, contrast, light direction). No stock
  photograph is used; a bright picture off the grade fails. Media made with
  `media_make` and `media_render` follows the same grade.
- Check: pictures of the page and each asset side by side; the notes
  name the grade; any asset off it is regraded or cut (I2, I7).

### G52. Looping video where real-time 3D is too heavy
- Do: an ultra-compressed, seamless `.webm` or `.mp4` loop with
  `autoplay muted loop playsinline`, a poster image, and subtle
  hover-scrubbing (off on touch). Under reduced motion it stays paused
  on the poster. A visible pause control, because it moves for over
  five seconds. Weight within the performance budget
  (`skills/web-developer/frameworks/performance-budget.md`).
- Check: markup has every attribute, the poster and the control;
  reduced-motion picture shows the poster; phone run has no scrub.
