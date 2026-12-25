# Open source: page engines, text hovers and morphs

Read from published source code (public repositories), never from a
title. Every licence file was read. MIT entries may be adapted with
credit; code that needs GSAP is rebuilt with Motion or CSS, so only
the idea is taken; entries with no licence file are technique only.
Speed, Phone and Arabic lines are advice for our build.

### Page-transition engine with per-page hooks (github.com/codrops/interlude)
- Source: https://github.com/codrops/interlude, licence MIT (adapt
  with credit; the engine is copied files, but it needs GSAP)
- Sector: studio
- Idea: a small engine on Astro's client router that runs a cover
  and reveal between pages, with a choice of transitions
- Techniques: page-transition, mask-reveal, preloader
- Key code idea: every page sets a page id on the root element;
  scripts register enter, leave, init and destroy hooks by id or
  pattern; the controller runs init with a returned cleanup, so
  nothing leaks across navigations
- Built with: Astro router, Motion, View Transitions
- Speed: the effect layer is one element; will-change is set on
  transform, clip-path and opacity only during the move
- Phone: pick lighter transitions (wipe, fade) under a width
- Arabic: wipe origin follows direction; page ids stay language-free
- Use for: multi-page studio and product sites

### Failsafe for transition layers (github.com/codrops/interlude)
- Source: https://github.com/codrops/interlude, licence MIT (adapt
  with credit)
- Sector: studio
- Idea: if a transition fails, the cover must not trap the visitor
- Techniques: page-transition, preloader
- Key code idea: the cover has a CSS animation with zero duration and
  a three second delay that removes it, so even a script error
  releases the page
- Built with: CSS keyframes
- Speed: no cost
- Phone: same
- Arabic: no change
- Use for: any full-screen overlay or loader

### Shop view transitions (github.com/codrops/astro-shop-view-transitions)
- Source: https://github.com/codrops/astro-shop-view-transitions,
  licence MIT (adapt with credit)
- Sector: retail
- Idea: a small shop where moving between list and product pages
  uses the browser's own transitions, with a fade-in for new content
- Techniques: view-transition, page-transition, fade-up
- Key code idea: a plain animate-in keyframe (half a second,
  ease-in-out) on new content, and the browser handles shared items
- Built with: Astro, View Transitions
- Speed: no animation library
- Phone: same
- Arabic: no change; mirror the layout
- Use for: shops and catalogues

### Curtain from the left edge (github.com/codrops/atelier-north)
- Source: https://github.com/codrops/atelier-north, no licence file,
  technique only
- Sector: architecture
- Idea: a minimal studio page that uncovers sections with a curtain
  sliding in from the left edge
- Techniques: mask-reveal, smooth-scroll, minimal
- Key code idea: clip-path polygon from a zero-width strip on the left
  to the full box, with pointer events off while it is animating
- Built with: CSS clip-path, Motion (native scroll; the source's Lenis
  is studied only)
- Speed: one timeline per curtain
- Phone: shorter curtain
- Arabic: the curtain starts at the right
- Use for: architecture and design studios

### Inline reveal on hover or focus (github.com/codrops/InlineHoverReveals)
- Source: https://github.com/codrops/InlineHoverReveals, licence MIT
  (adapt with credit)
- Sector: editorial
- Idea: a word in running text reveals a picture, in sixteen looks
  (filmstrip, slats, focus pull, on air and others)
- Techniques: hover-reveal, mask-reveal, editorial
- Key code idea: each look is its own CSS file keyed by an attribute;
  focus gets the same reveal as hover; where WebGL 2 is missing the
  picture is a plain image; the card text is kept for readers;
  sizes use clamp and round so images land on whole pixels
- Built with: CSS, canvas or WebGL for a few looks
- Speed: images load on first interest; fallback image costs nothing
- Phone: reveal on tap; a card under the word
- Arabic: the reveal is placed by logical offsets from the word
- Use for: long reads, case studies, journals

### Gooey text hover (github.com/codrops/GooeyTextHoverEffect)
- Source: https://github.com/codrops/GooeyTextHoverEffect, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: letters melt together as a blob on hover, then resolve
- Techniques: kinetic-type, hover-reveal, svg-draw
- Key code idea: the text group gets an SVG filter by id; a timeline
  raises the blur's deviation, and the filter is set to none when
  idle, so the text is sharp the rest of the time
- Built with: SVG filter, Motion
- Speed: the filter exists only during the effect
- Phone: tap, short effect
- Arabic: blur joined letters as one; gooey can break contours, test
- Use for: menus and big links

### Scrambling hover on text lines (github.com/codrops/LineTextHoverAnimations)
- Source: https://github.com/codrops/LineTextHoverAnimations,
  licence MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a terminal-like look where each character swaps for another
  and settles back on hover
- Techniques: kinetic-type, hover-reveal, split-text
- Key code idea: store each char's original markup, swap it for a
  random symbol with a tiny delay, restore it on complete; ongoing
  tweens are killed before a new hover starts
- Built with: Motion, a char splitter
- Speed: only characters in the hovered line move
- Phone: no hover; run once when in view
- Arabic: skip the scramble, use a colour or weight change
- Use for: tech, code and developer brands

### Image grows inside type (github.com/codrops/ImageExpansionTypography)
- Source: https://github.com/codrops/ImageExpansionTypography,
  licence MIT (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: an image sits inside a typographic block and expands to
  fill the screen as the page scrolls
- Techniques: type-hero, scroll-scrub, mask-reveal
- Key code idea: record the state of the image and its neighbours
  once, scrub the flip with clamped start and end, with a sine ease
  on the two stages
- Built with: Motion layout animation, CSS view-timeline
- Speed: one image; the rest is type
- Phone: smaller type block, full-bleed end state
- Arabic: type block mirrors; image grows from the centre
- Use for: brand statements

### Polygon morph of a shape on scroll (github.com/codrops/OnScrollShapeMorph)
- Source: https://github.com/codrops/OnScrollShapeMorph, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a shape cuts itself in two and joins again as the page scrolls
- Techniques: mask-reveal, scroll-scrub, svg-draw
- Key code idea: a clip-path between two polygons with the same
  number of points, so the browser can interpolate them; one goes
  from full box to a thin split, the other the reverse; scrubbed over
  half a screen
- Built with: CSS clip-path polygon, animation-timeline
- Speed: clip-path only
- Phone: same polygons
- Arabic: symmetric
- Use for: section separators, transitions
