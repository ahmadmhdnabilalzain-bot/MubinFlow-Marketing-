# Open source: view switches, clips and hover reveals

Read from published source code (public repositories), never from a
title. Every licence file was read. MIT entries may be adapted with
credit; code that needs GSAP is rebuilt with Motion or CSS, so only
the idea is taken. Speed, Phone and Arabic lines are advice.

### Grid becomes a slider (github.com/codrops/GridToSlider)
- Source: https://github.com/codrops/GridToSlider, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: a small intro grid flies into a full-screen slider, with
  colour shifting back to normal as images settle
- Techniques: bento, page-transition, hover-reveal
- Key code idea: flip the grid images into the slider layout with a
  small stagger; during the flip, each image's filter goes from a
  hue-rotated state back to brightness 100% and hue 0
- Built with: Motion layout animation, View Transitions
- Speed: same files in both layouts
- Phone: slider only, grid hidden
- Arabic: slider advances to the left
- Use for: portfolio intros, shop landings

### Grid and columns view switch (github.com/codrops/GridViewSwitch)
- Source: https://github.com/codrops/GridViewSwitch, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: a grid slides away in two moving column sets while one
  picked item flips to become the lead of a content view
- Techniques: bento, page-transition, split-text
- Key code idea: two column groups move up and down in opposite
  directions; the picked item is flipped once; the title words enter
  as the columns leave; will-change is set only for the move
- Built with: Motion layout animation
- Speed: will-change set for the move and cleared after
- Phone: columns collapse to one direction
- Arabic: title enters by word from the right
- Use for: case-study and archive pages

### Inline images to column or grid (github.com/codrops/InlineLayoutSwitch)
- Source: https://github.com/codrops/InlineLayoutSwitch, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: pictures set inline in running text move into a column or a
  grid when a control is pressed
- Techniques: editorial, bento, view-transition
- Key code idea: record the image boxes, switch the layout class,
  then flip with a negative stagger and an optional spin per image
- Built with: CSS view transitions, Motion
- Speed: the switch costs one layout read and one write
- Phone: column only
- Arabic: inline flow right to left; the images follow the text
- Use for: editorial pages

### Cursor that warps with SVG turbulence (github.com/codrops/LinesToLayout)
- Source: https://github.com/codrops/LinesToLayout, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a cursor circle whose edge wobbles through an SVG filter,
  growing when it enters links, over a layout that goes from lines
  of type to a grid
- Techniques: custom-cursor, svg-draw, hover-reveal
- Key code idea: a lerped follower reads a filter id and updates
  feTurbulence values as it grows; the radius on enter comes from a
  data attribute per element
- Built with: SVG filter, requestAnimationFrame with lerp, Motion
- Speed: filters repaint; keep the cursor small
- Phone: no cursor
- Arabic: cursor symmetric; no change
- Use for: creative studios

### Rounded inset clip (github.com/codrops/FullscreenClipEffect)
- Source: https://github.com/codrops/FullscreenClipEffect, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a full-screen image shrinks into a row or grid of smaller
  images, its shape morphing from a rectangle to a rounded one
- Techniques: mask-reveal, scroll-pinned, page-transition
- Key code idea: animate clip-path from inset(0) to an inset with
  large rounding (for example inset 22% 39% round 23vw), with a
  staggered ease per slide and perspective on the slider
- Built with: CSS clip-path, Motion
- Speed: clip-path is cheap; will-change set only on clip elements
- Phone: smaller round, fewer slides
- Arabic: inset percentages symmetric; row order mirrors
- Use for: hero reveals and portfolios

### Sliced clip hover (github.com/codrops/ClipHoverEffect)
- Source: https://github.com/codrops/ClipHoverEffect, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a list item's image is cut into slices with clip-path and
  the slices slide, while date, title and link letters scramble
- Techniques: hover-reveal, mask-reveal, split-text
- Key code idea: build N slice copies, set a clip-path per slice
  from a computed band, then animate each slice's offset on enter
  and leave; letters keep their original text in a data attribute
  so they can return
- Built with: CSS clip-path, Motion
- Speed: slices share one image URL
- Phone: no hover; tap shows full image
- Arabic: scramble only with Arabic letters, or skip it
- Use for: article lists, events, jobs

### Repeated layers hover (github.com/codrops/RepetitionHoverEffect)
- Source: https://github.com/codrops/RepetitionHoverEffect, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: hovering an image shows echoes of itself scaling in and out
  in turn
- Techniques: hover-reveal, kinetic-type, minimal
- Key code idea: the element is copied several times (default 4);
  every setting (element count, origin, animated property, duration,
  ease, stagger, initial scale) comes from a data attribute, so the
  look is tuned in the markup
- Built with: Motion, CSS transforms
- Speed: copies share the image
- Phone: single layer
- Arabic: symmetric
- Use for: buttons and cards with a strong image

### Same image revealed twice (github.com/codrops/DoubleImageHoverEffects)
- Source: https://github.com/codrops/DoubleImageHoverEffects, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: an image is stacked on a filtered copy of itself; on hover
  the top one opens by clip-path to show the other treatment
- Techniques: hover-reveal, mask-reveal, image-distortion
- Key code idea: top layer uses clip-path, bottom layer uses a
  filter; a class per effect is picked from a data attribute;
  will-change is set for clip-path and filter only on enter
- Built with: CSS clip-path and filter, Motion
- Speed: two copies of the same file; filter on one layer only
- Phone: tap toggles
- Arabic: wipe direction mirrors
- Use for: before and after, product colour change

### Observer-driven layout step (github.com/codrops/ContentLayoutTransition)
- Studied only: it captures the scroll to play a step. Start the same
  move from a press or from native scroll position.
- Source: https://github.com/codrops/ContentLayoutTransition, licence
  MIT (adapt with credit; needs GSAP Observer and Flip, so rebuild)
- Sector: studio
- Idea: a stack of images turns into a gallery with more content
  when the visitor scrolls once
- Techniques: scroll-snap, bento, mask-reveal
- Key code idea: a gesture observer is disabled while the step
  plays and enabled after, so repeated wheel events cannot stack;
  the flip records opacity along with position
- Built with: wheel and touch events, Motion layout animation
- Speed: no scroll listener while a step plays
- Phone: swipe up is the trigger
- Arabic: layout mirrors; swipe vertical
- Use for: gallery intros

### Tooltip image to gallery (github.com/codrops/TooltipTransition)
- Source: https://github.com/codrops/TooltipTransition, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: a small hover tooltip with an image grows into a gallery
  and then a full-screen picture
- Techniques: hover-reveal, page-transition, bento
- Key code idea: two states are recorded (nav thumb and gallery
  image) and flipped one after the other; the chosen picture's box
  gives the target size
- Built with: Motion layout animation, View Transitions
- Speed: one image across three states
- Phone: skip the tooltip, open the gallery
- Arabic: tooltip placed with logical offsets
- Use for: galleries of work
