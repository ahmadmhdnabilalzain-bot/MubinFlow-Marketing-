# SEO for a 3D, scroll-driven or script-heavy site

Verified: 2026-12-16. Read when a site order has a 3D hero, pinned scroll
scenes, a canvas, or content that appears as the visitor scrolls. The
diagnosis steps are in [JavaScript and rendering diagnostics](
../playbooks/javascript-rendering-diagnostics.md) and [crawling, rendering
and indexing](crawl-render-index.md); build rules for the scene are the
web-developer's (its scene fallbacks file). This file is
the SEO brief for such a build: what must be true in the HTML, and the
tests that prove it.

## What search sees

- Google renders pages with an evergreen headless Chromium after
  crawling; every page that returns 200 goes to the rendering queue,
  which may take longer than a few seconds. Server-side or static
  rendering is still the safer build, and not every bot runs script.
  [S38923]
- Google does not interact with a page. Content that loads only after a
  scroll event, a click or a swipe is not reliably seen; content that
  loads when it enters the viewport (native lazy-loading or an
  `IntersectionObserver`) is. [S38924]
- Text drawn into a canvas, a WebGL texture or an image is not page
  text. A 3D model is not read as content at all. [judgment]

## Rules for the brief

1. **Every word that should rank, and every fact, is HTML text**: the
   headline, service names, prices, address, phone, calls to action and
   the answer to each question the page serves. The scene decorates;
   the HTML carries. [judgment]
2. **One topic, one URL.** A long pinned scene with five stories is one
   URL with one main topic. Services or products that should rank for
   their own searches get their own pages with their own `h1`, linked
   from the scene and the navigation (see [architecture and linking](
   architecture-linking.md)). [judgment]
3. **Sections present at load or loaded on visibility.** Never gated by
   a wheel handler, a click or a "next" button. Test with the section
   not scrolled to. [S38924]
4. **Horizontal or infinite scroll gets paged URLs**: each chunk has a
   persistent, unique URL with the same content every time, linked in
   sequence. [S38924]
5. **Real links.** Navigation, hotspots and buttons in the scene
   have an `<a href>` equivalent. A click handler alone is not a link
   for discovery.
6. **Title, description, canonical and robots in the initial HTML.**
   Google can pick up a canonical injected by script, but a tag in the
   served HTML does not wait for the render queue. [S38923] [judgment]
7. **Error routes return a real 404** (or a noindex tag set by script),
   not a "page not found" view on a 200, in a client-routed app. [S38923]
8. **Media has text beside it.** A product or place shown in 3D gets a
   caption, alt text on the poster and a written description. Video
   guidance is in [YouTube and video](youtube-and-video-seo.md).
9. **Do not block the scripts and styles the page needs to render.**
   The scene bundle may be large, but the text must not depend on it.
   ([crawl, render, index](crawl-render-index.md))
10. **Both languages carry the same HTML text and the same structure**,
    each with its hreflang pair ([hreflang pairs](
    ../playbooks/hreflang-pairs.md)).

## Tiers and cloaking

- A site that shows a scene, a reduced scene, a video or a poster by the
  device's ability serves the same content in different presentation.
  Choose the tier by capability (feature tests, network hints, reduced
  motion), never by user agent. [judgment]
- Google defines cloaking as presenting different content to users and
  search engines to manipulate rankings. Sending crawlers a plainer page
  with the same facts is not the aim, but the safest build has no branch
  on crawlers at all. Where script or images make content hard to reach,
  Google's own advice is to make that content accessible, not to serve
  a special version. [S38925]
- Never serve the crawler text the visitor cannot find on the page.

## Speed is part of the same brief

- The field LCP element of a 3D page is usually the poster or the
  headline. Agree with the web-developer which one, and that it is HTML
  or a preloaded image, not the canvas. ([Core Web Vitals](
  core-web-vitals.md))
- Report field Core Web Vitals by device; a good lab score on a fast
  laptop says little about phones. Tier labels in the field report are
  the web-developer's (its navigation speed and field data file).

## Tests before launch

Tests 2, 4 and 5 need a browser you do not drive: ask the web-developer
for their output.

1. Fetch the page with script off (`web_fetch` gives the raw response):
   the headline, body text, links, title, canonical and hreflang are
   there. The list of what is missing is the finding.
2. Run the URL Inspection live test: the rendered HTML and screenshot
   show the same text; the page is indexable. Note any resource Google
   could not load.
3. Compare text length: raw HTML against rendered HTML. A large gap
   means content depends on script; decide per section if it is
   acceptable.
4. Open the page with the scene disabled (the poster tier) and with
   reduced motion on: the same text and links are present.
5. Check each scroll-linked section has its text without scrolling to it
   in the rendered snapshot.
6. In both languages: title, `h1`, description, hreflang and canonical.
7. Keep the evidence in the `seo-audit` and send tickets to the
   web-developer through the `seo-change-set`.

## Failure modes

- The headline exists only as a WebGL title: nothing to rank.
- Five services told in one scene, one URL, one title: they compete with
  each other for nothing.
- The content appears after a "start" click: the page looks empty.
- A mobile build drops the text "to keep it clean": Google indexes the
  mobile version, so the phone page is the page. [unverified]
- Arabic text exists only in the scene: the Arabic URL has nothing to
  index. ([Arabic and English search craft](
  arabic-english-search-craft.md))
