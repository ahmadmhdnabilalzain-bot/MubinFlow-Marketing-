# Depth questions (D4, second set): web-developer

Sources S12318 to S12321 are in `skills/web-developer/sources.md`.
Selection questions give a brief: which approach, why, why not the others.

### Q31 [Expert]
A long article page drops frames when scrolling and the trace shows
layout and paint spread over many sections. Name one fix and one trap.

Expected: `content-visibility: auto` on the long sections: off-screen work
  is skipped yet the content stays findable and focusable. Trap: skipped
  boxes have no size, so the scrollbar jumps; add a close
  `contain-intrinsic-size`. `hidden` would remove it from find and tab.
File: frameworks/scroll-and-frame-budgets.md

### Q32 [Expert]
A developer sets `will-change: transform` on `body` "for smoothness". Why is
that wrong?

Expected: It is a hint for the whole subtree and a last resort; on a large
  section it can hurt performance. Set it on one small element just before
  it moves and remove it after.
File: frameworks/scroll-and-frame-budgets.md

### Q33 [Selection]
After the cheap fixes, a shader hero is still over the frame budget on the
target phone. Cut the feature, drop to the poster, or lower the render size?

Expected: Try a lower resolution render target first; it keeps the look.
  If the gate fails twice, drop to the poster rung. Cut the feature only
  when it costs more weeks than the idea earns. Decide from the trace.
File: frameworks/scroll-and-frame-budgets.md

### Q34 [Expert]
Does an `@font-face` rule download the font? What follows for preloading?

Expected: No: a font loads only when styling used on the page asks for it.
  A preload for a face no rule uses wastes bytes; preload one or two
  critical files only.
File: frameworks/media-and-fonts.md

### Q35 [Selection]
A clinic wants its logo and a headline as one JPEG banner. What do you do?

Expected: Logo as SVG, headline as real text in a web font. Text in an
  image cannot be selected, searched, zoomed or read by a screen reader,
  and Arabic text in an image cannot be translated.
File: frameworks/media-and-fonts.md

### Q36 [Selection]
A catalogue of 3,000 product photos is too slow to encode as AVIF. Format?

Expected: WebP as the middle choice, or AVIF for the hero and key pages
  only; JPEG fallback. Check the client's browser analytics first.
File: frameworks/media-and-fonts.md

### Q37 [Selection]
Only the Arabic copy of one page changed. How many widths do you look at,
and what do you write in the report?

Expected: Three (390, 768, 1440) in Arabic, and say only three were looked
  at. Layout or type changes need every width in every order language.
File: playbooks/eight-widths.md

### Q38 [Expert]
A full-height hero uses `svh`. Why does an emulated run not clear it?

Expected: Toolbar and viewport behaviour decide the design and need a real
  device; the agent has none, so write UNVERIFIED instead of passing it.
File: playbooks/eight-widths.md

### Q39 [Selection]
A story brand with a small budget asks for "a world like the award sites".
Scene, scrubbed video or stills?

Expected: Scroll-scrubbed stills or video: they carry the story for a
  fraction of the weight. A modelled world needs the budget and weeks.
File: library/w3/playbook-3d-launch-or-story-site.md

### Q40 [Expert]
When is a smooth-scroll library right on a launch site, and when off?

Expected: Never on: no smooth-scroll library. Native scroll is read,
  never taken over, and a scroll-driven camera damps its own number.
File: library/w3/playbook-3d-launch-or-story-site.md

### Q41 [Selection]
A restaurant has 28 dishes and a weekly-changing menu. Which dishes get 3D?

Expected: Few or none: photographs for the many, real-time models only
  where lifting parts apart sells; a weekly menu means no chef time to
  check models, and a wrong model sells worse than a photo.
File: library/w3/playbook-restaurant-3d-menu-site.md

### Q42 [Expert]
A bike workshop has 90 option combinations and mostly phone traffic. Route?

Expected: Route D: real-time on desktop, three stills and a "rotate in 3D"
  tap on phones; price recomputed on the server. Not Route A (270 images)
  and never pixel streaming.
File: library/w3/playbook-showroom-configurator-site.md

### Q43 [Selection]
A photographer's studio site with a 2 MB budget: layer choice?

Expected: No layer: type and photographs; cases as crawlable pages. A
  video or canvas adds weight and only fits film or object studios.
File: library/w3/playbook-studio-showcase-site.md

### Q44 [Selection]
A bookkeeping app's page: hero loop, 3D accent or the real interface?

Expected: The real interface; the product is a screen. A loop only if a
  flow explains the value; 3D accent only for a spatial product.
File: library/w3/playbook-tech-product-page.md
