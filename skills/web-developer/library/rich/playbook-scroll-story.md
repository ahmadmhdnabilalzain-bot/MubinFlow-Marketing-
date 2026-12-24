# Playbook: a scroll-driven story site that stays fast and ranks

Use for a brand story told by scrolling: a farm, a maker, a developer's
new tower, a launch. Chapters reveal, a pinned scene or video changes,
the page ends on one action. Not for a store catalogue (use
[site builders](../../playbooks/site-builders.md)).

Decision rule: the story is a normal page that scrolls. Each chapter
is a section with a heading and text in HTML; motion is added on top by
the lightest method that does the job, in this order: CSS scroll-driven
animation (no script), then a small library on the compositor
properties, then a scene. The page has no scroll-jacking. With motion
off, the story reads top to bottom and ends on the same action.

Verified: 2026-12-13

Methods: [loading order](loading-order.md), [threads and
budgets](threads-and-budgets.md), [accessibility of 3D and
motion](accessibility-3d-motion.md), [search visibility](search-visibility.md),
[fonts](fonts-arabic-english.md), [field measurement](field-measurement.md). The
motion craft (timing, easing) is in [motion
design](../../frameworks/motion-design.md), [open motion
stack](../../frameworks/open-motion-stack.md) and [scroll and frame
budgets](../../frameworks/scroll-and-frame-budgets.md).

**Trigger**: a client wants a story page, a launch page or an
"experience".
**Inputs**: the story in chapters with the words, the media (photos,
film, 3D), the one action at the end, brand, languages, the date.
**Output**: a story site with a motion-off version, a beacon and a
launch record.

## Steps

1. **Write the chapters as text first**: one heading and two to four
   sentences each, in each chosen language, the action at the end. Done when
   the plain text reads as a complete page and the client approves it.
2. **Choose the motion per chapter**, cheapest first: nothing; a CSS
   reveal; a CSS pinned section; a scrubbed clip; a scene. Write the
   choice and its cost in the build file. Done when no chapter has a
   scene without a reason the text cannot give. A brand story still
   carries one of live 3D, film or 3D made in advance, recorded (5bb).
3. **CSS first.** A reveal needs no script:

   ```css
   .reveal{opacity:1;transform:none}
   @supports (animation-timeline: view()){
    @media (prefers-reduced-motion: no-preference){
     .reveal{animation:rise linear both;animation-timeline:view();
       animation-range:entry 10% cover 35%}
     @keyframes rise{from{opacity:0;transform:translateY(60px)}
       to{opacity:1;transform:none}}
    }}
   ```

   Built (Chromium): scrolling moved a chapter from opacity 0 at 60 px
   down, through 0.43 at 34 px, to 1 at rest; no script ran and no long
   task was reported; with reduced motion on, the chapter was fully
   visible and still from the start. Browsers without support see the
   plain visible text. Animate only `opacity` and `transform`.
   [S817]
4. **Long page cost**: `content-visibility: auto` with
   `contain-intrinsic-size` on each chapter skips rendering far from the
   screen ([loading order](loading-order.md),
   section 8). Not on the chapter that holds the first view or an
   anchor target. Done when the long page's first render is the first
   chapter only.
5. **Pinned scene or scrubbed film**: `position: sticky` for the pin;
   a scrubbed clip is a video whose `currentTime` follows scroll or a
   short frame sequence, never more than the budget in [video-led
   pages](../../frameworks/video-led-pages.md); a scene follows the
   ladder. The poster is the first frame of the chapter. Done when the
   pinned chapter has a poster rung that reads on its own.
6. **Native scroll**: no scroll-jacking, no hidden scrollbars and no
   smooth-scroll library, even if asked; motion off under reduced
   motion ([scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md)).
   Done when keyboard, trackpad and touch all scroll normally.
7. **Chapters are addressable**: `id` on each, a visible chapter
   list as links, `scroll-margin-top`; one URL for the page is fine for
   a story, and the chapter list lets a reader skip. Done when a link
   to `#chapter-3` lands on the right text.
8. **Pause and skip**: any pinned autoplay over five seconds gets a
   pause button; a "skip to the action" link at the top. Done when both
   work by keyboard.
9. **Measure and hand over** as in [the configurator
   playbook](playbook-3d-configurator.md), steps 8 to 12, adding the share of
   visits that reach the last chapter and the action.

## Quality gate

- Plain-text version (script off, reduced motion on): every chapter and
  the action are present and in order.
- LCP 2.5 s or less, layout shift 0.1 or less, INP 200 ms or less at
  the 75th percentile, per rung.
- No `scroll` listener doing layout work; a trace of a full scroll
  on the emulated target phone, labelled so (no real-device tool),
  shows no frame over budget
  ([scroll and frame budgets](../../frameworks/scroll-and-frame-budgets.md)).
- Reduced motion: no animation; pinned scene replaced by stills.
- `rich-site-check.mjs` passes on the template; headline and text are
  HTML; one `h1`.
- Both languages pass the same list; the Arabic page scrolls and reveals
  in its own direction.

## Worked example (invented business)

Al Wahat Date House, a date farm and shop near Al Ain. Invented.

- Chapters: the palm grove; the harvest; sorting and drying; the
  varieties; the gift box; order. Seven sections in each language.
- Motion: CSS reveal on chapters one to five; chapter three pins a
  1.2 MB muted loop of the sorting table, poster first; chapter four is
  a horizontal list of varieties that scrolls natively; no WebGL.
- Why no scene: the chapters' words and photographs carry the story; a
  scene would add weeks and bytes without adding a reason to buy. The
  build file records this decision.
- Budget: HTML 30 KB, CSS 20 KB, JavaScript 12 KB compressed (the
  beacon and the loop loader), photographs in AVIF with WebP, total
  near a 1.2 MB aim before the loop; the loop loads after `load`.
- Arabic page: mirrored layout, subset Arabic face with a measured
  fallback, reveal from the logical start edge.
- Checks: the plain-text version reads; reduced motion shows every
  chapter; the order link opens WhatsApp with the box name filled in.

## Choosing

- **Scroll story**: a linear narrative of a few chapters ending on one
  action (a farm, a maker, a launch). Native scroll, sections in HTML.
- **CSS scroll-driven first**, a small library second, a scene last:
  move down only when the beat needs it; most chapters need only a reveal.
- **Configurator instead**: the visitor must choose; a story page has
  nothing to choose.
- **Plain landing page instead**: a form or price-list page, or a page
  people skim; a story slows them.
- **Scroll-jacking**: never; the story must read with motion off.
- Decide by whether the visitor follows (story), chooses (configurator)
  or skims (landing page). [judgment]

## Fits and does not fit

This playbook fits a scroll story; it does not fit a brochure site with a model
as decoration, or a client who cannot supply the data it starts from. Name the
playbooks you rejected and why: the configurator for a choice-led site, the menu
for a content-led catalogue, the story for a linear narrative. The worked
example is one case, not a template.

## Failure modes

- Chapters whose words exist only in a video or a canvas.
- A scroll listener that sets `top` or `height` each frame.
- A pinned chapter with no poster rung.
- A reveal that hides text from visitors without support: the visible
  state is the default and the animation is the exception.
- A story with no action at the end.
