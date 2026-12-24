# Open source: scroll and grid motion

Read from published source code (public repositories), never from a
title. Every licence file was read. MIT entries may be adapted with
credit; code that needs GSAP is rebuilt with open tools (Motion, CSS
scroll timelines), so only the idea is taken. Technique only. Where a
source uses Lenis it is studied only: our builds keep native scroll.
Speed, Phone and Arabic lines are advice for our build, not claims
about the demo.

### Elastic columns (github.com/codrops/ElasticGridScroll)
- Source: https://github.com/codrops/ElasticGridScroll, licence MIT
  (adapt with credit; needs GSAP ScrollSmoother, so rebuild)
- Sector: studio
- Idea: each column of a grid trails the scroll by a slightly
  different lag, so the grid stretches and settles like elastic
- Techniques: parallax, smooth-scroll, scroll-scrub, bento
- Key code idea: count the columns from the computed
  grid-template-columns, then give each column a lag that grows by
  index (or toward the centre) inside a per-frame update; the update
  is skipped when reduced motion is set
- Built with: Motion, CSS custom properties
- Speed: transform only on columns, not on every card
- Phone: one or two columns, so the lag effect shrinks
- Arabic: column order mirrors, so the lag order flips to follow
- Use for: image-led portfolios, product grids

### Perspective image grids (github.com/codrops/Scroll3DGrid)
- Source: https://github.com/codrops/Scroll3DGrid, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a grid sits in deep perspective and its pictures fly forward
  or tilt as the page scrolls, with several layouts
- Techniques: scroll-scrub, parallax, smooth-scroll, bento
- Key code idea: set a perspective variable on the grid wrapper and
  scrub random z offsets (between far behind and just in front) per
  item with linear easing
- Built with: CSS perspective, Motion
- Speed: images pre-decoded; promote only items near the viewport
- Phone: perspective reduced, z range smaller
- Arabic: grid fills from the right; z motion needs no change
- Use for: galleries, lookbooks, case-study walls

### Column and row scroll sets (github.com/codrops/OnScrollColumnsRows)
- Source: https://github.com/codrops/OnScrollColumnsRows, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a family of scroll effects where columns or rows slide,
  stretch or fan at different rates
- Techniques: scroll-scrub, parallax, smooth-scroll, bento
- Key code idea: every effect is a scrubbed tween per column with
  clamped start and end so the first and last screens stay still;
  the whole set only registers inside a no-preference media query
- Built with: Motion scroll(), CSS animation-timeline
- Speed: motion registered only when reduced motion is not set
- Phone: columns collapse to two; rows effects only
- Arabic: reverse x offsets; rows read right to left
- Use for: galleries and showcase walls

### Grid forms on scroll (github.com/codrops/OnScrollLayoutFormations)
- Source: https://github.com/codrops/OnScrollLayoutFormations,
  licence MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a pinned grid pieces itself together from items that fall in
  from below, dimmed until they land
- Techniques: scroll-pinned, scroll-scrub, bento, dark-ui
- Key code idea: pin the grid's parent, give each item a random
  large y offset and low brightness, and scrub them to rest with a
  stagger and a light scrub lag (0.5) so it feels weighty
- Built with: CSS sticky, Motion, CSS filter
- Speed: brightness filters on many items are costly; use opacity
  on a dark layer instead
- Phone: shorter pin, fewer items
- Arabic: stagger order from the right edge
- Use for: portfolio and product range intros

### Sticky sections that age as they leave (github.com/codrops/StickySections)
- Source: https://github.com/codrops/StickySections, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: full-screen sections stay stuck while the next one covers
  them, and the covered section darkens, shrinks or turns away
- Techniques: scroll-pinned, scroll-scrub, parallax, smooth-scroll
- Key code idea: position sections sticky, then scrub the leaving
  section from brightness 100% and contrast 100% to dim and harsh,
  leaving the last section untouched
- Built with: CSS position sticky, animation-timeline view()
- Speed: sticky is native; dim with a dark overlay, not a filter
- Phone: works as is; avoid sections taller than the screen
- Arabic: only horizontal variants need mirroring
- Use for: storytelling pages, service lists, process steps

### Smooth panel scroll (github.com/codrops/ScrollPanels)
- Source: https://github.com/codrops/ScrollPanels, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: panels slide over one another while their pictures go from
  grey and bright to colour, in five variations
- Techniques: scroll-pinned, scroll-scrub, smooth-scroll, editorial
- Key code idea: a scrubbed timeline per panel mixes a strong ease
  on position with a filter change on the image inside
- Built with: CSS sticky, Motion
- Speed: grey to colour as an overlay fade, not a filter
- Phone: native scroll; panels stack
- Arabic: slide direction follows reading direction
- Use for: studio and editorial sites

### One element across waypoints (github.com/codrops/OneElementScroll)
- Source: https://github.com/codrops/OneElementScroll, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: product
- Idea: a single picture travels from step to step down the page,
  fitting each step's box in turn
- Techniques: scroll-scrub, scroll-pinned, parallax
- Key code idea: record a state per step element, then chain one
  fit-to-state tween per step on a single scrubbed timeline, holding
  between steps; start and end are clamped to the page
- Built with: Motion layout animation, CSS view transitions
- Speed: one image, one transform; ideal for a heavy hero asset
- Phone: steps stack; the traveller sticks at the top
- Arabic: step boxes mirror; the path crosses to the left
- Use for: product tours, feature explainers

### Connected grid reveals (github.com/codrops/ConnectedGrid)
- Source: https://github.com/codrops/ConnectedGrid, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: simple on-scroll moves where grid cells slide or scale from
  their neighbours' edges so the grid looks like one piece
- Techniques: scroll-scrub, bento, smooth-scroll
- Key code idea: offsets are written as functions so ScrollTrigger
  measures them again after every resize and refresh
- Built with: Motion, CSS grid
- Speed: measure once per resize, not per frame
- Phone: two columns, shorter distances
- Arabic: mirror the origin edges
- Use for: portfolios and services grids

### Staggered 3D grid (github.com/codrops/Staggered3DGridAnimations)
- Source: https://github.com/codrops/Staggered3DGridAnimations,
  licence MIT (adapt with credit; needs GSAP SplitText)
- Sector: studio
- Idea: grid items start rotated back 70 degrees, blurred and dark,
  and swing flat as they scroll in, left and right sides tilting
  opposite ways
- Techniques: scroll-scrub, split-text, parallax, dark-ui
- Key code idea: decide left or right from the item's centre against
  the screen centre, flip the sign of its z-rotation, and scrub from
  a blurred, near-black, high-contrast start
- Built with: CSS 3D transforms, Motion
- Speed: blur plus contrast is heavy; blur only the nearest row
- Phone: rotation reduced to about 30 degrees
- Arabic: left and right sides swap automatically if the centre
  rule is kept
- Use for: lookbooks and creative studios

### Scroll switches grid to list (github.com/codrops/OnScrollViewSwitch)
- Source: https://github.com/codrops/OnScrollViewSwitch, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: images scroll in a long layout, then animate into a grid
  while their inner image scales from the top edge
- Techniques: scroll-scrub, scroll-pinned, bento, mask-reveal
- Key code idea: scrub each image inner from a taller scale with
  origin at the top, then switch layout with a recorded flip
- Built with: Motion layout animation, CSS view transitions
- Speed: preloader waits for images before the first scroll step
- Phone: only the list layout
- Arabic: grid fills from the right
- Use for: project indexes

### Endless scroll loop (github.com/codrops/LoopScrolling)
- It rewrites the scroll position: use it inside a small contained list
  only, never on the page.
- Source: https://github.com/codrops/LoopScrolling, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a stack of items scrolls forever; the first shrinks away at
  its bottom as the last grows in at its top
- Techniques: scroll-scrub, smooth-scroll, minimal
- Key code idea: the first item scales to zero in Y from its bottom
  edge while the last item scales from zero from its top, and the
  scroll position is wrapped when it reaches either end
- Built with: Motion
- Speed: very few elements; list kept short for cheap wrap
- Phone: works with touch scroll as is
- Arabic: no change for vertical lists
- Use for: menus, service lists, tickers of clients

### Context-aware logo (github.com/codrops/ContextAwareLogoAnimationScroll)
- Source: https://github.com/codrops/ContextAwareLogoAnimationScroll,
  licence MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a fixed logo or header hides, blurs or reveals depending on
  the section it passes over
- Techniques: scroll-scrub, split-text, mask-reveal, minimal
- Key code idea: each section lists effect groups with start and end
  offsets; the target's current tween is stored and replaced so
  fast scrolling never leaves two tweens fighting
- Built with: IntersectionObserver, Motion
- Speed: the fixed layer is one element; tweens replaced, not queued
- Phone: logo stays; effects reduced to opacity
- Arabic: logo anchored on the right; mirror the origin
- Use for: sites with one strong wordmark

### 3D card stack on scroll (github.com/codrops/3DStackMotion)
- Source: https://github.com/codrops/3DStackMotion, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a stack of cards is seen at an angle and fans out as the
  page scrolls, dimming the cards it leaves behind
- Techniques: scroll-scrub, scroll-pinned, parallax
- Key code idea: rotate the whole stack with three chained
  rotate3d calls once, then scrub only each card's offset and
  brightness with a tiny stagger; hide the stack outside its range
- Built with: CSS 3D, animation-timeline, Motion
- Speed: hidden outside its range, so cost is nil elsewhere
- Phone: lower angle, fewer cards
- Arabic: mirror the fan direction
- Use for: card-based products, case studies

### Fullscreen scroll slideshow (github.com/codrops/FullscreenScroll)
- Studied only: it captures the wheel to step between slides, which we
  refuse. Use native scroll with CSS scroll-snap.
- Source: https://github.com/codrops/FullscreenScroll, licence MIT
  (adapt with credit; needs GSAP Observer, so rebuild)
- Sector: studio
- Idea: wheel, touch and key gestures step through fullscreen slides,
  each with split text and a lerped custom cursor
- Techniques: scroll-snap, custom-cursor, split-text, mask-reveal
- Key code idea: an observer turns any wheel, swipe or key into a
  single next or previous step while a flag blocks input mid-move
- Built with: Motion, wheel and pointer events, CSS scroll-snap
- Speed: slides lazy-loaded one ahead; cursor loop paused when idle
- Phone: swipe only; no cursor
- Arabic: next slide moves left; swipe direction reversed
- Use for: showreels and campaign pages
