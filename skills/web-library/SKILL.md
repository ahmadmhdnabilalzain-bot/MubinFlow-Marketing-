---
name: web-library
description: >-
  A searchable library of technique read from galleries of 3D, motion
  and award-level websites: one entry per design, each saying the idea,
  the techniques, the open tools that build it, how it keeps first paint
  fast, what changes on a phone, and what a right-to-left Arabic version
  needs. Load when planning or reviewing a website, choosing a motion or
  3D approach for a brief, or checking a design against the owner's
  minimum standard.
---

# Web library

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Technique only, never copies. Each entry records what an idea is and
how open tools build it. It holds no site's code, text, images, models
or sound, and no layout to repeat. A site is named by its public URL
and title as a reference. The owner's minimum standard for websites
is the work in these galleries (LEDGER 4el).

This library answers "how is it built". It does not answer "what
should this client's site be": that judgement comes from the studied
sites in `skills/taste/library/websites/` (studied one by one, with the idea,
the weak version and why each sells), reached through
[taste](../taste/SKILL.md). Choose the idea and the materials there
first; come here second, with a technique to look up. Starting here
produces a site built around an effect, which is the average the
studied pieces avoid.

## How the web developer uses it

1. Arrive with the idea in one sentence and the material sheet (type,
   colour, texture, motion, image). No sentence, no search.
2. Search by material, not by sector, for the one or two techniques
   the idea needs. Motion and scroll tags for the motion material,
   type tags for type, `glass-refraction`, `shader-background` and
   `webgl-image` for texture, the scene tags for image. Command:
   `grep -l "Techniques:.*scroll-pinned" skills/web-library/*.md`.
3. Read three to five entries that use the technique in different
   sectors, so you learn the technique and not one site's use of it.
   Done when you can name the runtime block in
   `packages/site-runtime` that builds it.
4. Read each entry's `Speed:`, `Phone:` and `Arabic:` lines. They are
   the cost of the technique. If the idea does not survive the phone
   form and the still form, pick a lighter technique.
5. Build with open tools only: Three.js, React Three Fiber, Motion,
   CSS scroll-driven animations, View Transitions, Theatre.js, Web
   Audio. No GSAP, and no OGL (not on the install allowlist). Every
   effect has a reduced-motion form, a phone form, a no-WebGL form and
   a right-to-left form.
6. One concept and at most two supporting techniques per page
   [judgment]. Never reproduce an entry's whole composition; the
   result is cut from the client's own materials.

A search by `Sector:` is for one purpose: to see what the client's
category already does, so the default can be named and left.

## How the creative director uses it

- Open the entries for the client's sector to see what the category
  already ships, then choose the idea that sets the client apart.
- Use `Use for:` to match a concept to a brief; use `Idea:` to explain
  it to the client in one sentence.
- Reject a concept whose `Speed:` cost cannot be met on the client's
  likely traffic (mid-range phones on mobile data) [judgment].

## Entry shape

Every entry has this shape, in this order, one line per field:

```
### <short title> (<url>)
- Sector: <for example hotel, fintech, studio, product>
- Idea: <one line: the concept that carries the site>
- Techniques: <tags from the list below>
- Built with: <likely open tools>
- Speed: <what it loads, how it keeps first paint fast>
- Phone: <what changes>
- Arabic: <what a right-to-left version needs>
- Use for: <which client briefs this suits>
```

Rules for writers:

- Write in your own words, from what the page does, not what it says.
- `Techniques:` uses only the tags below, comma separated, lower case.
  Propose a new tag in the report, never invent one in an entry.
- `Built with:` says "likely": the tools are inferred, not read from
  source. Name only open tools. Lenis named there is what a site
  uses; our builds never do.
- `Speed:` names the heavy asset (model, video, sequence, shader) and a
  fast-first-paint tactic: poster, lazy load, compressed model, static
  fallback.
- `Arabic:` names the real consequence: mirrored layout, joined script
  not split by letter, direction of scroll and sliders, font weight and
  size match, numerals.
- Files are named `<source>-<sector>.md`, at most about 300 lines.

## Tag list

Scene and 3d:

- `3d-hero`: a 3D object or scene fills the first screen
- `product-turntable`: a product rotates, lit like a studio shot
- `glb-model`: a loaded glTF model, with Draco or Meshopt compression
- `particles`: a particle field, often forming a shape
- `shader-background`: a fragment shader fills or distorts a surface; a
  tag of studied sites, never our build: ours lights or bends a picture
- `glass-refraction`: glass, liquid or refractive material
- `camera-path`: the camera travels through a scene on scroll
- `instanced-grid`: many small instances reacting to the pointer
- `physics`: bodies that fall, collide or stack
- `webgl-image`: images drawn as textured planes in WebGL
- `image-distortion`: hover or scroll ripples, warps or displaces images

Scroll:

- `scroll-pinned`: a section holds while content changes
- `scroll-horizontal`: vertical scroll drives sideways travel
- `scroll-sequence`: scroll scrubs an image or video sequence
- `scroll-scrub`: scroll position drives an animation timeline
- `smooth-scroll`: inertia scrolling, studied only; we keep native scroll
- `parallax`: layers move at different rates
- `scroll-snap`: sections settle; never a stepped page (4sh item 103)

Type:

- `kinetic-type`: type that moves, stretches or reacts
- `variable-font`: weight or width animates on a variable font
- `split-text`: lines, words or letters revealed in turn
- `marquee`: continuous scrolling text or logos
- `counter`: numbers that count to a value
- `type-hero`: oversized type is the hero

Reveal and transition:

- `mask-reveal`: a clip or mask uncovers content
- `page-transition`: a designed move between pages
- `view-transition`: shared elements morph between states
- `preloader`: a loading screen, studied only; nothing covers ours (4jg)
- `fade-up`: simple staggered entrance

Interaction:

- `custom-cursor`: a cursor that changes or follows
- `magnetic`: targets that pull toward the pointer
- `tilt`: cards or objects that tilt with the pointer
- `drag`: drag, swipe or throw interaction
- `hover-reveal`: hover shows an image or detail
- `sound`: audio that responds to action, off until chosen
- `cursor-trail`: marks left behind the pointer
- `configurator`: the visitor changes a product live
- `game-like`: play, score or exploration mechanics

Layout and system:

- `bento`: a grid of unequal tiles
- `horizontal-gallery`: a sideways strip of work
- `video-hero`: full-bleed video background
- `lottie`: vector animation played from a file
- `svg-draw`: paths drawn or morphed
- `css-scroll-driven`: scroll-driven animation in CSS alone
- `dark-ui`: a dark, high-contrast palette carries the look
- `editorial`: magazine-like grids and big photography
- `brutalist`: raw, grid-breaking, deliberately rough
- `minimal`: sparse, quiet, space as the effect

## Files

- [Sources](sources.md): read to see which galleries were studied, what
  each robots file allowed, and what was readable.
- [PeachWeb: agency and studio](peachweb-agency.md): read when the brief
  is for an agency, studio, portfolio or a showreel product page.
- [PeachWeb: product and retail](peachweb-product.md): read when the
  brief is a product, car, fashion, jewellery or retail launch.
- [PeachWeb: storytelling](peachweb-story.md): read when the brief is
  an exhibition, history, explainer or wellness story.
- [PeachWeb: AI and tech](peachweb-tech.md): read when the brief is AI,
  software or fintech.
- [Webflow: studios](webflow-studio.md): read when the brief is an
  agency, studio or personal portfolio [S6].
- [Webflow: products](webflow-product.md): read when the brief is a
  product, app or brand launch [S6].
- [Webflow: stories](webflow-story.md): read when the brief tells a
  story, an event or a cause [S6].
- [Webflow: effects](webflow-effects.md): read to pick a single scroll,
  hover or 3D effect for any brief [S6].
- [Open source: 3D transitions](open-3d-transitions.md): read for WebGL
  and CSS page transitions; more in
  [part 2](open-3d-transitions-2.md) [S7].
- [Open source: 3D sites](open-3d-sites.md): read for open demos and
  portfolio sites built in 3D [S7].
- [Open source: drei](open-3d-drei.md): read for React 3D building
  blocks (glass, shadows, scroll, views, speed); more in
  [part 2](open-3d-drei-2.md) and [part 3](open-3d-drei-3.md) [S8].
- [Open source: Three.js examples](open-3d-threejs.md): read for the
  official examples; more in [part 2](open-3d-threejs-2.md),
  [part 3](open-3d-threejs-3.md) and [part 4](open-3d-threejs-4.md)
  [S9].
- [Open source: 3D libraries](open-3d-libs.md): read for scroll rigs,
  glTF tooling and device tiers [S8].
- [DESIGN.md](design-md.md): read to build from, or to keep, the
  design-system note written from the identity [S11].
- [Open source: type in motion](open-motion-type.md): read for letter
  and word effects, Arabic-safe splitting included [S7].
- [Open source: scroll and grid motion](open-motion-scroll.md): read
  for pinned, sticky and scroll-scrubbed layouts [S7].
- [Open source: layout transitions](open-motion-grid.md): read for
  grid-to-detail, menu and flip-style moves [S7].
- [Open source: hover reveals](open-motion-hover.md): read for clip
  hovers and view switches [S7].
- [Open source: cursors and tilt](open-motion-reveal.md): read for
  cursor trails, pixel and layer moves, tilt [S7].
- [Open source: page engines](open-motion-pages.md): read for page
  transition engines and text hovers [S7].
- [Open source: browser-native motion](open-motion-platform.md): read
  for View Transitions, CSS scroll-driven motion and bilingual builds
  [S10].
- [Open source: the open tools](open-motion-libraries.md): read for
  Motion and Open Props [S10]; the smooth-scroll entries are studied
  only (native scroll, 4sh item 103).
- [Open source: slideshows and smooth scroll](open-motion-more.md):
  read for slideshows and persistent elements [S7].

Entries from the other galleries sit in files named
`<source>-<sector>.md` beside these; the router gains one line per file
when each lands. Sources read: peachweb.io and its showcase hosts
[S1][S2]. Sources blocked or unreadable are listed in `sources.md`
[S3][S4][S5].
