# Open source: slideshows, home-made smooth scroll and persistence

Read from published source code (public repositories), never from a
title. Every licence file was read; repositories with no licence file
are technique only and no code is taken. MIT entries may be adapted
with credit; code that needs GSAP is rebuilt with open tools.
Speed, Phone and Arabic lines are advice for our build.

### Observer-driven slideshow set (github.com/codrops/SlideshowAnimations)
- Keep it inside its own frame: a page that captures the wheel to step
  through slides is refused.
- Source: https://github.com/codrops/SlideshowAnimations, licence
  MIT (adapt with credit; needs GSAP Observer, so rebuild)
- Sector: studio
- Idea: several slideshow transitions, each a different cut between
  full-screen slides, driven by wheel, swipe or keys
- Techniques: scroll-snap, mask-reveal, page-transition
- Key code idea: one observer turns every gesture into next or
  previous; the incoming slide is lifted to a high z-index for the
  move and dropped back after; each demo supplies only its tween
- Built with: wheel and touch events, CSS clip-path, Motion
- Speed: only two slides are animated at a time
- Phone: swipe, with the same step guard
- Arabic: next moves left; swipe reversed
- Use for: showreels and campaign stories

### Hand-made smooth scroll (github.com/codrops/SmoothScrollingImageEffects)
- Studied only: it moves the page in place of native scroll, which we
  never do. Take the per-item lag and the observer, not the container.
- Source: https://github.com/codrops/SmoothScrollingImageEffects, no
  licence file, technique only
- Sector: studio
- Idea: image effects that need no scroll library: the page moves on
  a lerped container, and images move at their own lag inside it
- Techniques: smooth-scroll, parallax, scroll-scrub
- Key code idea: the scrollable block is fixed and moved by
  translate3d with a lerp (ease 0.1) toward the real scroll value;
  each item keeps its own previous and current values and an
  IntersectionObserver switches its updates on only while visible
- Built with: requestAnimationFrame, CSS transforms
- Speed: only visible items updated; one frame loop
- Phone: native scroll, no hand-built smoothing
- Arabic: vertical, so no change
- Use for: reference only; take the per-item lag, not the container

### Image trails by pointer speed (github.com/codrops/ImageTrailEffects)
- Source: https://github.com/codrops/ImageTrailEffects, no licence
  file, technique only
- Sector: studio
- Idea: six variations of images dropped along the mouse path,
  differing in easing, spacing and exit
- Techniques: cursor-trail, hover-reveal, image-distortion
- Key code idea: a cached mouse position is lerped toward the real
  one at 0.1, and a new image is placed when the distance moved
  passes a threshold; each variation swaps only the easing family
- Built with: pointer events, requestAnimationFrame, Motion
- Speed: pool of images reused; trail stops when idle
- Phone: tap places an image
- Arabic: symmetric
- Use for: fashion, music and event landing pages

### Persistent elements (github.com/Charca/view-transitions-live)
- Source: https://github.com/Charca/view-transitions-live, no
  licence file, technique only
- Sector: media
- Idea: a looping background video and floating squares do not
  restart when the visitor changes page; only the foreground changes
- Techniques: view-transition, video-hero, page-transition
- Key code idea: mark the video and the decorative layers with a
  persist attribute inside a persist container, so the router
  carries the same live elements into the next page
- Built with: Astro router, View Transitions
- Speed: one video loaded once for the whole visit
- Phone: poster instead of video on slow links
- Arabic: no change
- Use for: media, music and brand sites with an ambient layer

### Typing effects as text motion (github.com/codrops/TextCharacterAnimations)
- Source: https://github.com/codrops/TextCharacterAnimations,
  licence MIT (adapt with credit; needs GSAP SplitText)
- Sector: tech
- Idea: nineteen effects where text is typed, guessed, corrected or
  read, each starting as it scrolls into view
- Techniques: kinetic-type, split-text, game-like
- Key code idea: each effect is its own module and own CSS file,
  chosen by a data attribute; effects are described by what a
  person does (a cursor leading with dim guesses, then the real
  letters brighten behind it); four use WebGL, the rest only CSS
  colour transitions and masks
- Built with: Motion, CSS transitions, a char splitter
- Speed: the typed text is plain DOM; WebGL ones are optional
- Phone: shorter lines, no WebGL variants
- Arabic: type on by whole word, caret on the right, never by
  letter
- Use for: AI, developer and product explainers

### Scroll snapping with modes (github.com/darkroomengineering/lenis)
- Studied only: our builds keep native scroll (CSS scroll-snap).
- Source: https://github.com/darkroomengineering/lenis, licence MIT
  (adapt with credit); packages/snap
- Sector: studio
- Idea: sections that the smooth scroll settles on
- Techniques: scroll-snap, smooth-scroll
- Key code idea: three modes (mandatory, proximity, lock); points
  are added by pixel or element and removed with the returned
  function; start and complete callbacks fire; input is debounced
- Built with: Lenis snap
- Speed: points are plain numbers; recompute them on resize
- Phone: leave to browser scroll-snap on touch
- Arabic: horizontal snap points count from the right
- Use for: full-screen section pages, with CSS scroll-snap only

### Layout variables in plain CSS (github.com/argyleink/open-props)
- Source: https://github.com/argyleink/open-props, licence MIT
  (adapt with credit); src props.layouts.css
- Sector: product
- Idea: named layout values (a one-cell stack, a repeat-auto-fit
  responsive grid) that components share
- Techniques: bento, minimal
- Key code idea: a grid-cell value places children on one named cell
  so they overlay, and a responsive-auto-fit grid needs no media
  queries because it uses min() inside minmax()
- Built with: CSS grid, custom properties
- Speed: no script
- Phone: collapses on its own
- Arabic: grid follows direction, no change
- Use for: card grids and overlays

### Marquee menu from the entering edge (github.com/codrops/MarqueeMenu)
- Source: https://github.com/codrops/MarqueeMenu, licence MIT (adapt
  with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a big menu link fills with a running marquee that slides in
  from the side of the row the pointer entered
- Techniques: marquee, hover-reveal, mask-reveal
- Key code idea: on mouse enter find the closest edge (top or
  bottom); set the marquee to minus or plus 101% and the inner track
  to the opposite, then tween both to 0, so the text seems still
  while the box slides over it; leave runs the same in reverse
- Built with: CSS animation for the marquee, Motion for the slide
- Speed: only transforms; the marquee track is plain text
- Phone: no hover; tap shows the marquee briefly
- Arabic: marquee runs the other way; edge logic unchanged
- Use for: studio navigation, service lists

### Menu hover with moving image (github.com/codrops/RapidImageHoverMenu)
- Source: https://github.com/codrops/RapidImageHoverMenu, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: moving over a menu row pops up images in quick succession
  near the pointer
- Techniques: hover-reveal, cursor-trail, kinetic-type
- Key code idea: track and cache the mouse position so a direction
  vector is known; each row has a reveal element whose position
  (and tilt) animates with the pointer; images come from a list
  loaded at build time
- Built with: pointer events, Motion
- Speed: reveal element is created once per row, reused
- Phone: no hover; show a single image per row
- Arabic: menu text aligned right; reveal offset mirrors
- Use for: portfolio and archive menus

### Scroll-scrubbed SVG mask (github.com/codrops/OnScrollFilter)
- Source: https://github.com/codrops/OnScrollFilter, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: a mask that is a circle or a shape grows with scroll and
  reveals a picture while the two titles flip places
- Techniques: mask-reveal, scroll-scrub, svg-draw
- Key code idea: the mask element may be a circle or a path; the
  code reads its tag and animates r for a circle or d for a path from
  the start value to a final value held in a data attribute, while
  a flip of the titles sits in the same scrubbed timeline
- Built with: SVG mask, CSS animation-timeline, Motion
- Speed: one mask; picture decoded before scroll
- Phone: circle only (path morphing is heavier)
- Arabic: titles flip along the reading direction
- Use for: hero reveals, section openers

### Text blocks swap word by word (github.com/codrops/TextBlockTransitions)
- Source: https://github.com/codrops/TextBlockTransitions, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: one text block turns into the next by animating its words
  out and the new words in, in twelve styles
- Techniques: split-text, kinetic-type, page-transition
- Key code idea: split all blocks once and cache words and chars per
  text before starting; a swap then reads the current and upcoming
  word lists and animates both in one timeline, per word
- Built with: Motion, a word splitter
- Speed: all splitting done at load, nothing during the swap
- Phone: per word only; characters off
- Arabic: words, never letters; order of entry from the right
- Use for: rotating statements and testimonials

### Cover-to-detail frame (github.com/codrops/CoverPageTransition)
- Source: https://github.com/codrops/CoverPageTransition, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a list item's cover grows into a detail page frame with
  its multi-line title taking its place
- Techniques: page-transition, mask-reveal, editorial
- Key code idea: a frame element and a wrapper for the multi-line
  title are placed first, then one timeline on a strong expo ease
  moves the image's inner element; running tweens on it are killed
  before each start
- Built with: Motion, View Transitions
- Speed: one image across both states
- Phone: full-screen detail, no frame
- Arabic: title block lines align right
- Use for: portfolios and magazines

### Mirrored hero and arrows (github.com/REALAVAT/ember-saffron)
- Source: https://github.com/REALAVAT/ember-saffron, no licence file,
  technique only
- Sector: restaurant
- Idea: a slow-zoom hero whose gradients, arrows and motion hints all
  flip for Arabic, so the page reads right to left without a second
  design
- Techniques: 3d-hero, editorial, minimal
- Key code idea: the shade gradient runs left to right by default and
  uses the rtl variant to run the other way; arrows rotate 180 degrees
  under rtl, with their hover nudge reversed; the hero image is the
  preloaded one, and bounce and ping hints switch off for reduced motion
- Built with: CSS keyframes, Tailwind rtl variants, next/image preload
- Speed: only the hero image is preloaded; the rest lazy
- Phone: same hero, smaller gradient
- Arabic: this is the entry; copy the rtl variant pattern
- Use for: hospitality and restaurant sites in two languages

### Floating image preview on a spring (github.com/REALAVAT/ember-saffron)
- Source: https://github.com/REALAVAT/ember-saffron, no licence file,
  technique only
- Sector: restaurant
- Idea: hovering a menu row shows a floating dish picture that trails
  the pointer, opening with a clip from the bottom
- Techniques: hover-reveal, cursor-trail, mask-reveal
- Key code idea: pointer position goes into motion values eased by
  springs (stiffness 220, damping 26); the image enters from opacity
  0, scale 0.85, a -4 degree tilt and a clip-path of inset 100% from
  the top; shown only for a fine hover pointer
- Built with: Motion springs, CSS media query for hover and fine pointer
- Speed: passive listener; no state updates on move
- Phone: not rendered at all
- Arabic: the preview sits on the logical start side of the row
- Use for: menus, price lists, product indexes
