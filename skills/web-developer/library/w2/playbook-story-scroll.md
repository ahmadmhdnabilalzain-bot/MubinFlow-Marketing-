# Playbook: a story-scroll landing page

Use when a client wants a landing page that tells one story as the
visitor scrolls (a product's journey, a menu's origin, a launch), with
a pinned sequence, big type and a call to action at the end. Not for a
page whose job is a form or a price list: a story slows those.

Trigger: a brief naming a launch or a hero product, with a story that
has a beginning, a middle and a thing to buy or book.
Inputs: the brief, brand files from the `graphic-designer`, Arabic and
English copy, product images or a 3D model, the call to action and
its destination, the reports in
[scroll and frame budgets](../../frameworks/scroll-and-frame-budgets.md).
Output: a `landing-page-build`, a `qa-report`, and the motion spec.

Verified: 2026-12-13. The code in the linked files was built and run
(see each file). Method sources: [GSAP core](gsap-core.md),
[open twins](open-twins.md), [smooth scroll](smooth-scroll.md),
[CSS and View Transitions](css-scroll-vt.md), [type motion](type-and-arabic.md),
[timing and easing](timing-easing.md).

## 1. The story in one sentence and the beats

Write the sentence a visitor could repeat, then three to six beats,
one idea each, in the order the visitor reads them. Done when each
beat is one line of copy, one image or object, one action, and the
last beat is the call to action. More than six beats: split into two
stories with plain content between. [judgment]

## 2. Content first, in HTML, in order

Write the page as plain sections with real text, Arabic and English,
before any motion. Done when the page, with CSS and script off, reads
as a complete page and every claim, price, phone and button is text.
The scene is never the only carrier of a fact. See
[scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md).

## 3. Pick the rung for each part

- Reveals: CSS `view()` timeline ([CSS file](css-scroll-vt.md)).
- The pinned sequence: sticky wrapper plus Motion `scroll()`
  ([open twins](open-twins.md)); ScrollTrigger
  only for a client who holds GSAP or when beats overlap with labels.
- Headline reveal: the splitter ([type motion](type-and-arabic.md)).
- Smooth scroll: only if a scene is scroll-driven; else native.
- A 3D object: a lazy scene after first paint; the scene work is the
  3D units' ([award techniques](../../frameworks/award-techniques.md)).
Done when each part has one named tool and the page has one animation
engine.

## 4. Stills for every beat

Design or render one still per beat (the `graphic-designer` or the
Blender pack). These are the reduced-motion page, the no-script page
and the poster. Done when six stills or fewer exist, each under
150 KB as AVIF or WebP.

## 5. Build the static layout at eight widths

Build every beat as stacked sections that look right with no motion,
at the eight widths in [eight widths](../../playbooks/eight-widths.md), Arabic
mirrored. Done when the stacked page passes the design review before
a line of motion is written. The CSS default is the end state.

## 6. Add motion in layers

1. Reveals (CSS timelines).
2. The pinned sequence, only on screens at least 900 px wide and
   not under reduced motion; phones get stacked beats, each with its
   own reveal.
3. Type reveals; Arabic by word.
4. Smooth scroll last, if at all.
Durations from [timing and easing](timing-easing.md): story beats 0.7 to 1.0 s
of
scroll each. Pin length at most four screens.
Done when each layer was added alone and the page was checked after it.

## 7. Fallbacks, built with it

Reduced motion shows the stills and finished type; no script shows
the stacked page; no support for timelines shows the end state;
`Save-Data` or a slow connection shows the posters.
Done when the four states each load a complete page; screenshot each
into the `qa-report`.

## 8. Run the audit and the traces

Run `node skills/web-developer/scripts/motion-audit.mjs` over the
page's CSS and JS (see [the script](../../scripts/motion-audit.mjs)). Fix
every finding or write why it stays. Then record a trace on a mid
phone, or a 4x CPU slowdown labelled as such, while scrolling the
whole story. Done when no scroll frame has a task over 50 ms. [S1][S2]

## 9. Arabic and keyboard pass

Mirror the layout; type reveals move by word in reading order; run
the pixel test for any moved Arabic text. Tab through the page: no
trap in the pin, the skip link jumps past it, focus is visible.
Done when a keyboard-only run reaches the call to action in under
ten Tab presses and the Arabic words render as the plain text does.

## Choosing

- **Story scroll**: a launch or hero product with a story of three to six
  beats and one action. Motion in layers: static layout first, CSS
  scroll-driven, library, scene last.
- **Case-study playbook**: many pages moved between.
- **Plain landing page**: a form or price-list page, or content that must
  be skimmed.
- **Fewer beats**: past six beats the page becomes a film; split it or
  cut chapters. [judgment]
- Decide by beat count and whether the visitor must act early.

## Fits and does not fit

Fits a launch or hero product with a story of three to six beats and one
action. Does not fit a form or price-list page, or a page that must be
skimmed; use the case-study playbook or a plain landing page, and say why.

## Quality gate

The page ships only if every row holds. [judgment unless a source]

- LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less at the 75th
  percentile; the LCP element is not hidden by an animation. [S1][S2]
- Script on the page at most 100 KB gzipped before the lazy scene
  (GSAP with ScrollTrigger is 44.5 KB gzipped by itself).
- No long task over 50 ms in the scroll trace.
- Reduced motion: every beat visible, no movement, no smooth scroll.
- No script: the page reads in full.
- Audit script: clean or each finding explained.
- Arabic split by word only; letter-spacing never on Arabic.
- Keyboard run passes; one animation engine; pin at most four screens.

## Worked example: Ghaf and Co. Honey, Al Ain (fictional)

Brief: launch of a single-origin honey from ghaf-tree hives; a
six-beat story from hive to jar, English and Arabic; the call to
action is a WhatsApp order, AED 85 for a 400 g jar.

Idea: "One tree, one hive, one jar."
(شجرة واحدة، خلية واحدة، برطمان واحد). Beats: the ghaf tree at dawn; the
hive; the comb; the jar; the taste; the order.

Route: reveals by CSS timelines; the pinned story is a 500 vh sticky
wrapper with Motion `scroll()` (four screens of travel); headlines
by the splitter (Arabic by word); native scroll; no 3D object (the
jar is a rendered image sequence of 24 frames under 1.2 MB, switched
by scroll progress). Weight: shell 38 KB script, Motion 32 KB gzipped,
images AVIF. Stills: six, 90 to 130 KB each. Under reduce: six
stills in order with finished headlines.

Gate targets: LCP 1.9 s (poster of the tree), INP 140 ms, CLS 0.02;
audit clean; the Arabic headline passes the pixel test; the keyboard
run reaches the order button in six Tab presses. These are targets
set before the build, to be replaced by measured figures at launch.
