# Rich sites that stay fast and rank: index (unit W4)

Read this when a page has a 3D scene, heavy motion or a video hero and
must still load quickly, take taps quickly, be found in search and work
for everyone. It extends [scroll and frame budgets](
frameworks/scroll-and-frame-budgets.md) and [scene fallbacks](
frameworks/scene-fallbacks-and-rtl.md) by reference and does not repeat
them. Every pattern was built and run with Playwright and Chromium on
2026-12-13; each file says what was measured and what was not.

Verified: 2026-12-13

## Methods (read the one that matches the problem)

- [Loading order](library/rich/loading-order.md): poster first,
  scene on idle, priority hints, splitting, the module waterfall, the
  rung chosen at load.
- [Fonts for Arabic and English](library/rich/fonts-arabic-english.md):
  subsets that keep joining, `unicode-range`, `font-display`, fallbacks
  tuned by measurement, text on a canvas.
- [Threads and budgets](library/rich/threads-and-budgets.md): pixel
  ratio, on-demand drawing, yielding, workers, the tier table, texture
  memory, context loss.
- [Field measurement](library/rich/field-measurement.md): the
  beacon, INP and long frames with blame, frame rate, reading a lab run
  of a scene page.
- [Search visibility](library/rich/search-visibility.md): what a
  crawler gets, one URL per state, server-rendered shells, structured
  data.
- [Accessibility of 3D and motion](
  library/rich/accessibility-3d-motion.md): the canvas as a
  picture, controls as HTML, pause, reduced motion.

## Playbooks (brief to launch, each with a gate and a worked example)

- [3D configurator](library/rich/playbook-3d-configurator.md):
  a bike or car workshop.
- [3D menu](library/rich/playbook-3d-menu.md): a restaurant menu
  that rotates and reveals each dish.
- [Scroll story](library/rich/playbook-scroll-story.md): a brand
  story told by scrolling.

## Tools, libraries, questions

- Script: `scripts/rich-site-check.mjs` checks a rich page's HTML and a
  scene budget by tier; its test is beside it. Run
  `node skills/web-developer/scripts/rich-site-check.mjs page.html`.
- [Libraries with licences and verdicts](repos-w4.md).
- Sources S800 to S851 in [sources](sources.md).
- Questions with keys: `evals/web-developer/w4-questions.md`.

## The rule that runs through all of it

A rich page is a normal page first. The poster, the words, the price and
the action are HTML on a real URL; the scene arrives after, for those
whose device and settings allow it; every visitor has a rung that works.
