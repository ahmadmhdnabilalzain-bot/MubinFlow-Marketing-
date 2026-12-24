# TS2 teardown: technique catalogue (part 4 of 4)

Method and tags are in `ts2.md`. Parts: `ts2.md`, `ts2-b.md`,
`ts2-c.md`, this file.

## 10. Technique catalogue (TS2)

Each technique once, named generically. Difficulty: 1 easy to 5 hard.
"Needs" = what the team must supply.
- 1
  Technique: Still-first hero: static image paints, live WebGL swaps in
  Diff: 3
  Needs: one still render per hero
- 2
  Technique: WebGL shader colour-ribbon or gradient backdrop
  Diff: 4
  Needs: palette from client; shader code
- 3
  Technique: WebGL globe or product graphic that starts near view
  Diff: 4
  Needs: none or one texture
- 4
  Technique: Marquee strip of client logos
  Diff: 1
  Needs: logo SVGs
- 5
  Technique: Accordion case-study list with photo reveal
  Diff: 2
  Needs: photos
- 6
  Technique: Product UI drawn in HTML/SVG (not video) so it stays sharp
  Diff: 3
  Needs: UI copy, icons
- 7
  Technique: Two-tone headline: bright first sentence, dim second
  Diff: 1
  Needs: none
- 8
  Technique: Scroll-driven CSS animation (`animation-timeline`) for fades and
    sticky headers
  Diff: 2
  Needs: none
- 9
  Technique: Native smooth scroll with no library, motion on demand
  Diff: 1
  Needs: none
- 10
  Technique: Reduced-motion rule set covering every animation
  Diff: 2
  Needs: none
- 11
  Technique: Near-black canvas, off-white text, accents only inside widgets
  Diff: 1
  Needs: client accent colour
- 12
  Technique: Colour tokens in OKLCH with `color-mix` for tints
  Diff: 2
  Needs: client colours
- 13
  Technique: Live 3D hero with grain and glossy shards (three.js)
  Diff: 5
  Needs: shader work, maybe a model
- 14
  Technique: Glass cards with backdrop blur on a dark page
  Diff: 2
  Needs: none
- 15
  Technique: Typed-text AI chat demo with streaming rows
  Diff: 2
  Needs: demo script
- 16
  Technique: Key-cap and shortcut illustrations in DOM
  Diff: 2
  Needs: none
- 17
  Technique: Bento grid of feature cards with art backgrounds
  Diff: 2
  Needs: per-card art
- 18
  Technique: Route view transitions (`startViewTransition`)
  Diff: 3
  Needs: none
- 19
  Technique: Text splitting for headline reveals
  Diff: 2
  Needs: none
- 20
  Technique: Pixel-font ornament set as a brand type system
  Diff: 3
  Needs: open pixel fonts
- 21
  Technique: Variable-font pair with preload and matched fallback
  Diff: 2
  Needs: open fonts
- 22
  Technique: Single-scene 3D "shelf" gallery (R3F), baked shadows
  Diff: 5
  Needs: GLB with baked light, one cover per item
- 23
  Technique: Lenis-style smooth camera and scroll (seen; we add no
    smooth-scroll library and leave the scroll native)
  Diff: 3
  Needs: none
- 24
  Technique: Draco and KTX2 compressed model and textures
  Diff: 3
  Needs: compression step in the build
- 25
  Technique: Hero 3D object with physical material from texture maps (diffuse,
    bump, foil, gloss)
  Diff: 5
  Needs: renders or scans of the product, baked maps
- 26
  Technique: Art-directed backdrops: square crop for phone, wide for desktop
  Diff: 2
  Needs: two crops per image
- 27
  Technique: Frame-by-frame sprite animation (`steps()`)
  Diff: 2
  Needs: sprite sheet
- 28
  Technique: Sideways serif title carousel tied to the 3D scene
  Diff: 4
  Needs: titles, covers
- 29
  Technique: Line-drawing grid that draws in on load
  Diff: 2
  Needs: SVG
- 30
  Technique: Bento chapter index where each tile shows its chapter
  Diff: 2
  Needs: tile art (SVG)
- 31
  Technique: Animated Bezier-curve tile that teaches easing
  Diff: 2
  Needs: none
- 32
  Technique: Webflow-style interaction layer (hosted, no code)
  Diff: 1
  Needs: Webflow plan; not for us
- 33
  Technique: Lottie player for small icon motion
  Diff: 2
  Needs: Lottie files from motion design
- 34
  Technique: Cookie panel before any tag fires
  Diff: 2
  Needs: consent text
- 35
  Technique: Fallback paths: no-WebGL still, no-JS text, reduced motion
  Diff: 3
  Needs: stills for each scene

## 11. What to build first, from this unit `[judgment]`

1. Still-first heroes with a live layer on top (1, 35): best speed for
   the effect.
2. Scroll-driven CSS and view transitions before any library (8, 18).
3. Texture-driven 3D with baked lighting and compressed assets
   (22, 24, 25): cheap to render, rich to look at.
4. Tokens from client colours in OKLCH (11, 12) and a reduced-motion
   rule set shipped with every site (10).
5. Cleaner accessibility than the sites studied: landmarks, one `h1`,
   a text list under every 3D scene.
6. Weight budgets: no page here is light. No fixed whole-page ceiling:
   budget what must arrive before the first words and picture; defer the
   3D under its own written budget and measure both.

## 12. What is not done

- Visited the home page of each site only (Shopify: the Editions
  page); no inner pages (five allowed).
- The phone and reduced-motion runs are one combined run per site.
- Stripe style sheets are cross-origin, so its easing and
  reduced-motion rules are unread.
- Shopify's scene did not respond to wheel scroll; its interaction
  model is not observed.
- Field data (real-user speed) not available; lab only.
- Exact model polygon counts and shader code not examined.
