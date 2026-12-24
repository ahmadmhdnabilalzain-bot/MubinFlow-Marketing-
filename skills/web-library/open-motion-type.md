# Open source: type in motion

Read from published source code (public repositories), never from a
title. Every repository's licence file was read. MIT entries may be
adapted with credit; code that needs GSAP is rebuilt with open tools
(Motion, CSS), so only the idea is taken. Technique only. Where a
source uses Lenis it is studied only: our builds keep native scroll.
Speed, Phone and Arabic lines are advice for our build, not claims
about the demo.

### Scroll-scrubbed type (github.com/codrops/OnScrollTypographyAnimations)
- Source: https://github.com/codrops/OnScrollTypographyAnimations,
  licence MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: headlines whose letters scale, rotate or drop in as the page
  scrolls, tied to scroll position rather than a timer
- Techniques: split-text, scroll-scrub, kinetic-type, smooth-scroll
- Key code idea: split the title into char spans once, then give each
  char a from-state (scale 0.6, random tilt, or 120% down and
  stretched) and scrub the stagger over a start and end offset
- Built with: Motion scroll(), CSS animation-timeline
- Speed: fonts preloaded first; only transform and opacity move; set
  will-change only while the title is near the viewport
- Phone: fewer chars animated; lerp-based smooth scroll off
- Arabic: split by word, never by letter; joined script breaks if
  chars are separate; reverse the stagger so it starts at the right
- Use for: agency, launch and editorial pages with a big headline

### Layout flip on scroll (github.com/codrops/ScrollBasedLayoutAnimations)
- Source: https://github.com/codrops/ScrollBasedLayoutAnimations,
  licence MIT (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: a pinned gallery rearranges itself (grid to stack to fan) as
  the visitor scrolls, each item travelling to its new place
- Techniques: scroll-pinned, scroll-scrub, smooth-scroll, parallax
- Key code idea: record each item's box in layout A, switch a class
  to layout B, record again, then play the difference scrubbed by
  scroll with the section pinned; images inside counter-scale
- Built with: Motion layout animation, CSS view transitions
- Speed: images decoded before the first scroll; only the pinned
  section does work; layout read happens once, not per frame
- Phone: a single column layout pair, shorter pin distance
- Arabic: layouts must mirror (grid order, fan direction); captions
  stay as whole text blocks
- Use for: portfolios, product ranges, lookbooks

### Text gliding between positions (github.com/codrops/ScrollTextMotion)
- Source: https://github.com/codrops/ScrollTextMotion, licence MIT
  (adapt with credit; needs GSAP plugins, so rebuild)
- Sector: studio
- Idea: big text blocks glide from one named position to another while
  scrambling into place as they enter, then leave to a third
- Techniques: kinetic-type, scroll-scrub, mask-reveal, type-hero
- Key code idea: each text carries its start and target position as
  CSS classes; the layout difference between them is played in two
  halves (arrive, then leave) bound to scroll with clamped offsets
- Built with: Motion, CSS custom properties
- Speed: no images; the scramble is plain text swaps at a low rate
- Phone: positions collapse to a single column; scramble off
- Arabic: the scramble must use Arabic letters or be skipped; never
  swap letters of a joined word; mirror the target positions
- Use for: manifestos, brand statements, event pages

### Per-letter highlight on entry (github.com/codrops/OnScrollTextHighlight)
- Source: https://github.com/codrops/OnScrollTextHighlight, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: when a paragraph enters view its letters flip in from depth,
  blink, pulse or glow in turn, and reset on leaving
- Techniques: split-text, kinetic-type, fade-up
- Key code idea: one small class per effect with enter, leave and
  reset hooks; chars get a perspective parent and 3D transform so
  the flip is in depth; reset on leave so it can play again
- Built with: Motion animate and stagger, CSS perspective
- Speed: will-change added just before play, removed after
- Phone: word level instead of letter level
- Arabic: highlight whole words; a glow on a split joined letter
  shows seams
- Use for: key statements and pull quotes

### Blur-to-sharp text on scroll (github.com/codrops/ScrollBlurTypography)
- Source: https://github.com/codrops/ScrollBlurTypography, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a paragraph starts blurred and dark and becomes crisp letter
  by letter as it passes the middle of the screen
- Techniques: split-text, scroll-scrub, kinetic-type, minimal
- Key code idea: scrub a filter from blur(10px) brightness(0) to
  none across a stagger; a variant also stretches each char from a
  flat wide form to its own size
- Built with: CSS animation-timeline view(), Motion
- Speed: filter on many small spans is costly; limit to one block
- Phone: animate by line, or fade only
- Arabic: blur by word; a per-letter blur cuts the joins
- Use for: about and story sections

### Sliced text on scroll (github.com/codrops/SlicedTextEffect)
- Source: https://github.com/codrops/SlicedTextEffect, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: one word is cut into four or six horizontal strips that slide
  apart and back as the page scrolls, like glass cut in bands
- Techniques: kinetic-type, scroll-scrub, type-hero, smooth-scroll
- Key code idea: repeat the same text in N clipped boxes, shift the
  inner copy inside each box by a different offset, and scrub the
  offsets with scroll; box widths come from a CSS variable
- Built with: CSS clip, animation-timeline
- Speed: text only; hide the N copies from readers (aria-hidden)
- Phone: fewer slices, smaller offsets
- Arabic: slicing cuts across letters, so use wide horizontal
  strips of a heavy weight and test every shape
- Use for: hero words and section titles

### Text through clip-path windows (github.com/codrops/TextClipScroll)
- Source: https://github.com/codrops/TextClipScroll, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: huge text is cut as a window onto an image or video that
  moves under it while the page scrolls
- Techniques: mask-reveal, scroll-scrub, type-hero, video-hero
- Key code idea: put the type in an SVG clipPath and scrub the
  clipPath's own translation, so the picture stays still while the
  letter shapes slide across it
- Built with: SVG clipPath, Motion, CSS clip-path
- Speed: one video, poster first; clipPath on the video, not many
- Phone: reduce to one window, drop the video for a still
- Arabic: outline the text as a browser shapes it, one path per word
  so joins hold, and set the same words as real text on the page
- Use for: titles over footage or photography

### SVG filter text reveals (github.com/codrops/OnScrollSVGFilterText)
- Source: https://github.com/codrops/OnScrollSVGFilterText, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: headings arrive through blur and turbulence that resolve to
  clean type, using one SVG filter per effect
- Techniques: kinetic-type, scroll-scrub, minimal
- Key code idea: animate plain numbers (blur, displacement scale,
  base frequency) and write them to the filter's attributes on each
  update; the text just points at the filter by id
- Built with: SVG feTurbulence and feDisplacementMap, Motion
- Speed: filters repaint the whole element; cap to one heading
- Phone: blur only, no displacement
- Arabic: displacement skews joins; use a low scale
- Use for: calm luxury and wellness headings

### Kinetic type transition (github.com/codrops/KineticTypePageTransition)
- Source: https://github.com/codrops/KineticTypePageTransition,
  licence MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: background letters come forward to fill the screen and then
  open onto the next level of content
- Techniques: page-transition, kinetic-type, mask-reveal
- Key code idea: open and close are two separate paused timelines
  with reversed stagger on close; pointer events are switched off
  on the layers that are not active so clicks never leak
- Built with: Motion, View Transitions
- Speed: type only; no images are needed for the move
- Phone: fewer letters in the transition
- Arabic: letters move as words; the stagger runs right to left
- Use for: editorial, magazine and case-study detail pages

### Repeated lines reveal (github.com/codrops/SuperfluidLayout)
- Source: https://github.com/codrops/SuperfluidLayout, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: typographic blocks repeat as a pattern and reveal line by
  line, with images riding in and out of the same frame
- Techniques: split-text, mask-reveal, kinetic-type, editorial
- Key code idea: split to lines, wrap each line in an overflow
  hidden box, and slide the inner line up; kill running tweens
  before starting a new set so fast clicks never stack
- Built with: Motion, CSS clip-path, SplitType-like line splitter
- Speed: re-split on resize with a debounce, fonts loaded first
- Phone: lines re-measured, shorter stagger
- Arabic: line splitting works; letters must stay joined inside
- Use for: studio and editorial pages

### Letter shuffle menu (github.com/codrops/LetterShuffleMenu)
- Source: https://github.com/codrops/LetterShuffleMenu, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a big word breaks and its letters shuffle to become the first
  letters of each menu item
- Techniques: split-text, kinetic-type, hover-reveal
- Key code idea: measure where each target letter sits, move the
  matching char of the title there, and fade the rest; one timeline
  per item so the menu can be reversed
- Built with: Motion, Splitting-style char spans
- Speed: type only
- Phone: a simple stacked list, no shuffle
- Arabic: not suited to letter shuffling; use word swaps
- Use for: portfolio navigation in Latin-script sites

### Letters scattered to image (github.com/codrops/LettersAnimationLayout)
- Source: https://github.com/codrops/LettersAnimationLayout, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: in a three-panel layout, hovering an item scatters the letters
  of its subtitle across the picture, then they follow the pointer
- Techniques: custom-cursor, kinetic-type, hover-reveal, split-text
- Key code idea: store each char's offset to the picture centre as
  data, then ease the pointer's position into a lerped value read
  every frame to move the scattered chars slightly
- Built with: Motion, requestAnimationFrame with lerp
- Speed: one frame loop shared by all items; stops when idle
- Phone: no pointer; use a tap to scatter, no follow
- Arabic: scatter whole words; scattered joined letters read badly
- Use for: portfolios with a few big projects

### Letter stagger between views (github.com/codrops/TypographyMotion)
- Source: https://github.com/codrops/TypographyMotion, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: the letters of one view leave in a ripple while the next
  view's letters arrive, as a single switch
- Techniques: split-text, kinetic-type, page-transition
- Key code idea: one paused timeline with a switch label in the
  middle: stagger chars out to the label, swap content, stagger in
- Built with: Motion sequences
- Speed: type only
- Phone: shorter stagger
- Arabic: word-level ripple, direction mirrored
- Use for: two-view landing pages

### Letters at their own speeds (github.com/codrops/OnScrollLetterAnimations)
- Source: https://github.com/codrops/OnScrollLetterAnimations,
  licence MIT (adapt with credit)
- Sector: studio
- Idea: each letter has its own scroll speed, tilt or scale, so a
  word fans, waves or bows as it passes
- Techniques: split-text, parallax, kinetic-type, scroll-scrub
- Key code idea: a distance from the screen centre feeds a mapping
  to translateY, rotate and scale per char, written straight to the
  transform; the speed is set by the char's place in the word
- Built with: plain JS, no library
- Speed: writes transform only; one scroll listener for all words
- Phone: words not letters; fewer elements
- Arabic: do not offset letters of a joined word; move words
- Use for: expressive section titles
