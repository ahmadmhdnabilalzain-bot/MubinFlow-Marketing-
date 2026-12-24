# Recurring stacks, by kind of site

Use when a brief names a kind of site (product launch, studio showcase, story
scroll, tech page, car, restaurant, campaign game, consumer store) and the tools
must be chosen. It turns what recurred across 41 current sites into a default
per kind. It extends [award techniques](../../frameworks/award-techniques.md)
(the ideas) and [open motion stack](../../frameworks/open-motion-stack.md) (the
licences); it does not repeat them.

Verified: 2026-12-13. Evidence: [S724] findings 1, 3, 8, 9 and
`libraries-seen.md`; award lists [S700][S702]. Owner rule 4dx stands: no GSAP in
our builds; the open map is in
[GSAP to open tools](../../frameworks/gsap-to-open-map.md). Licences and
verdicts: [repos-w3](repos-w3.md).

## The rule behind all of it

**Rule**: choose the lightest tool that carries the idea. The teardown found one
award recipe (Three.js, a scroll tool, a smooth-scroll library, and Draco, KTX2
and Meshopt in the build) on 5 of 41 sites, a DOM-first page with CSS scroll
timelines on a much larger group, and the lightest rich pages (1.0 and 1.7 MB)
used no 3D engine at all. [S724] A 3D engine is a cost the idea must pay for.
Done when the brief's one-sentence idea (see award techniques, section 1) still
reads with the engine switched off.

The defaults below record the trade's stacks. A build made with
`site_workspace` installs only its allowlist (no Next.js, Astro, Rive
or Spline): use Vite with React or static HTML, and report the rest as
not built.

## 1. Single-object launch (one product, one hero)

- **Default**: Three.js or React Three Fiber, one compressed glb (aim 1.5 MB),
  a poster, Motion for type, CSS scroll timelines for section reveals
  [S713]; native scroll even when the camera is driven by scroll.
- **Evidence**: a fictional-product launch used Astro, Three.js, GSAP,
  Rive, 8 videos and a 3.1 MB splat file over 63 screens, 19.4 MB. [S724]
- **Depart when**: the object is a place or a crowd (use a splat,
  rule below) or a person (use video).
- **Trap**: 63 screens of scroll with a heavy scene each; give every
  screen a job or cut it.

## 2. Studio or portfolio showcase

- **Default**: DOM first. Next.js or Astro, server-rendered, case pages
  as HTML; Motion and CSS scroll timelines; a canvas as a layer only on
  the home hero.
- **Evidence**: the two lightest studio pages used no 3D engine (1.0 and
  1.7 MB); a drivable-world portfolio cost 7.5 MB, mostly physics wasm.
- **Depart when**: the idea is a world (drive, walk, fly); then use
  rule 3 with a physics engine only if the idea needs it.
- **Trap**: a script-only shell (4 KB, no heading) makes the work invisible to
  search; see
  [bilingual and crawlable rich sites](bilingual-and-crawlable-rich-sites.md).

## 3. Scroll story or 3D world

- **Default**: Three.js with a Theatre.js camera path, native scroll, Draco or
  Meshopt plus KTX2 from the glTF Transform build [S715], scenes split
  so each loads one screen ahead. The teardown pairs (Hubtown, Primland)
  used Nuxt, Theatre.js and Three.js. [S724]
- **Our open equivalents** for the scroll tool: CSS `animation-timeline`
  [S713], Motion `scroll()`, or a scrubbed timeline; GSAP's `scrub: 1`
  gives a one-second catch-up [S714], which Motion and a damped scroll
  value reproduce (see [first frame and gates](first-frame-and-gates.md),
  section 9).
- **Never**: GSAP, on any site we build or change, licence or not (4dx).
- **Trap**: all scenes up front (one site pulled 41 MB of glb files
  onto a phone). Stage them ([weight ledger](weight-ledger-from-teardowns.md)).

## 4. Technology product page

- **Default**: DOM, product UI as the hero, Rive for UI loops, an
  optional small r3f object. Two sites used a Spline scene file of 0.08
  to 0.5 MB as an accent. [S724]
- **Depart when**: the product is a 3D tool; then the scene is the proof
  and gets the stage limits of the ledger.
- **Trap**: a scene exported for one graphics backend only; the console
  said so on the maker's own page. Export both or ship the poster.

## 5. Vehicle, workshop, showroom

Film and photography lead; real-time 3D belongs to a separate configurator (1 of
10 car sites asked for WebGL on its home page). Choose the render route in
[showroom and configurator choices](showroom-and-configurator-choices.md).

## 6. Restaurant, café, hospitality

A photograph and a reservation button first; live 3D only where a dish
or a room needs turning, else film or 3D made in advance (5bb). See [food and
hospitality 3D](food-and-hospitality-3d.md).

## 7. Campaign game

- **Default**: Three.js, one verb, one loop, KTX2 textures, a server-side
  score check, a poster that links to the rules.
- **Evidence**: a brick-breaker campaign shipped 17 MB of PNG textures
  and no LCP. [S724][S700]
- **Trap**: prizes without server-side validation; the page score is
  client data and can be forged.

## 8. Consumer store

Voice, art and speed beat a 3D engine: 2D layers, Swiper-class
carousels, video. One layer on first load (see first frame and gates).
Shopify-based sites in the set ran 13 to 27 MB on desktop, one with 588
requests; set a request budget too.

## Kinds with no teardown playbook

No award teardown covers these. Defaults are judgment, DOM-first, no 3D
engine unless the client's idea needs one; a brand page still carries
film or 3D made in advance (5bb). [judgment] UAE only; where
Arabic is chosen, right-to-left.

- **Industrial B2B with technical data**: static or server-rendered
  pages, one product page per item with a spec table (`th scope`,
  units, a downloadable datasheet as PDF). Default stack: Astro or
  Next.js plus a form route. RFQ form: company, contact, product,
  quantity, delivery emirate, file upload (size and type limits, server
  re-check); reply time stated. Traps: a spec locked in an image;
  an RFQ that asks for a trade licence upfront; no Arabic units.
- **Property listings and map**: listing pages as HTML with price,
  area in square feet, emirate and area, permit number as the client
  supplies it (a marked placeholder if missing, never invented).
  Default: server-rendered list, filters as links, a map loaded after
  interaction (static image first). Traps: map script on first load;
  filters that need JavaScript to show any listing; sample listings
  shown as live stock.
- **Documentation or knowledge site**: static generation from
  Markdown, a heading outline, search, code with copy button, a sidebar
  that works by keyboard, versions labelled. Default: Astro or a docs
  generator; no scroll effects. Traps: a script-only search; headings
  that skip levels; untranslated navigation on the Arabic side.
- **Public service or nonprofit**: accessibility first, plain language
  (WCAG 2.2 AA is the target, never a claim), forms with clear errors,
  large targets, low weight for slow phones, contact and opening hours
  prominent, no consent wall over the task. Traps: a PDF-only form;
  donation or payment state shown as done before the provider says so
  (see the ecommerce checkout note); decorative motion.
- **Corporate site**: a calm DOM site, sections from
  [CRO page design](../../frameworks/cro-page-design.md); proof only
  from the client.
- **SaaS marketing site**: use
  [tech product page](playbook-tech-product-page.md).

## Picking an engine when it is not Three.js

- **PlayCanvas**: when an editor for non-coders is needed or Gaussian
  splats carry the scene (SOG is its compact splat container, 15 to 20
  times smaller than PLY) [S716].
- **Babylon.js**: rule-heavy configurators; two big brand tools in
  [S701] use it. Choose with the W1 pack's engine table.
- **Spline**: a small accent by a designer who owns the plan; vendor
  runtime, study only for builds we ship (see [repos-w3](repos-w3.md)).
- **three.js or PixiJS**: a shader image or a 2D effect without a
  scene graph.
- **CSS and video**: when the idea is flat. Prefer this first.

## Arabic and right to left

Every kind above mirrors: the gate, the nav, the type pair and any 3D label as
HTML text. See
[scene fallbacks and RTL](../../frameworks/scene-fallbacks-and-rtl.md); the
teardown found Arabic alternates on 4 of 41 sites, so it is a differentiator.
[S724]

## Fits and does not fit

Each default fits only its kind: the scroll-story stack does not fit a studio
page or a restaurant; the DOM-first stack does not fit a world-style idea. State
the kind, why its default fits this brief, and why the neighbouring kind's stack
does not.

## Choosing

- **Pick the default by the kind of brief, then test with the engine
  off**: if the one-sentence idea still reads without it, drop the
  engine. A studio or tech page starts DOM-first; a single-object launch
  or a scroll story earns Three.js.
- **Scroll tool**: CSS scroll timelines or Motion `scroll()`; native scroll.
- **A client page already on GSAP**: we read it; we add no GSAP.
- **Does not fit**: a service or advice site; use
  [studied sites](../../frameworks/studied-sites.md) patterns instead.
- **Trap**: all scenes loaded up front; stage them with the
  [weight ledger](weight-ledger-from-teardowns.md).
