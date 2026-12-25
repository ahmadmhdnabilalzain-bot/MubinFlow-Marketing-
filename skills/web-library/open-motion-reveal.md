# Open source: cursors, pixels, layers and tilt

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Read from published source code (public repositories), never from a
title. Every licence file was read. MIT entries may be adapted with
credit; code that needs GSAP is rebuilt with Motion, CSS or canvas,
so only the idea is taken. Speed, Phone and Arabic lines are advice.

### Gooey cursor cells (github.com/codrops/GooeyCursor)
- Source: https://github.com/codrops/GooeyCursor, licence MIT (adapt
  with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: the cursor leaves a trail of small cells that merge like
  liquid and fade, tinted from a palette
- Techniques: cursor-trail, custom-cursor, shader-background
- Key code idea: put all cells in one wrapper and apply one SVG
  gooey filter (blur then contrast on alpha) to the wrapper, not to
  each cell; every cell gets a random scale and colour, shows, and
  is hidden after a time to live
- Built with: SVG filter, CSS blend modes, Motion
- Speed: one filter on one layer; cap the live cells
- Phone: no cursor; trail follows touch if wanted
- Arabic: symmetric; no change
- Use for: playful, creative and music brands

### Pixel grid page transition (github.com/codrops/PixelTransition)
- Source: https://github.com/codrops/PixelTransition, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a grid of square cells covers the screen in a ragged wave,
  the page changes beneath, and the cells clear the same way
- Techniques: page-transition, mask-reveal, preloader
- Key code idea: an overlay of cells; each cell's delay is its row
  times 0.03 plus a random 0 to 5, so the wave is uneven; the exit
  uses the reversed index so it clears from the other side
- Built with: CSS grid, Motion stagger with a function
- Speed: cells are plain divs with a colour; transform and opacity
- Phone: fewer, larger cells
- Arabic: wave starts at the right
- Use for: editorial and arts sites

### Layers sweep (github.com/codrops/LayersAnimation)
- Source: https://github.com/codrops/LayersAnimation, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: stacked image layers wipe up in quick succession as a page
  or slide transition, the covered layer darkening as it goes
- Techniques: page-transition, mask-reveal, parallax
- Key code idea: each layer's clip-path goes from a flat polygon on
  its bottom edge to the full box, staggered; the layer below goes to
  brightness 30% for depth
- Built with: CSS clip-path, Motion
- Speed: images already loaded; clip-path only
- Phone: two layers instead of four
- Arabic: wipe up or down needs no change
- Use for: splash and section changes

### Cover and unreveal (github.com/codrops/UnrevealEffects)
- Source: https://github.com/codrops/UnrevealEffects, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a covering block slides across and away to uncover the next
  view, while the image, slide texts and back control come in from
  offset positions
- Techniques: page-transition, mask-reveal, editorial
- Key code idea: pre-set start offsets for every part in one place
  (image at plus 100%, wrapper at minus 102%, texts down 100%); one
  timeline then resolves all of them to zero
- Built with: Motion, CSS clip-path
- Speed: transforms only
- Phone: same, shorter
- Arabic: offsets flip sign under rtl
- Use for: previews to details

### Shape-morph slideshow (github.com/codrops/ShapesSlideshow)
- Source: https://github.com/codrops/ShapesSlideshow, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: each slide's image lives inside a shape; hovering the
  explore link morphs the shape open
- Techniques: mask-reveal, hover-reveal, svg-draw
- Key code idea: a config holds an initial and a hover clip-path;
  hover tweens between them on a strong ease and running tweens are
  killed first
- Built with: CSS clip-path, transitions
- Speed: one clip-path value per slide
- Phone: tap to open the shape
- Arabic: shapes symmetric
- Use for: portfolio and travel sliders

### Image trail (github.com/codrops/MotionTrailAnimations)
- Source: https://github.com/codrops/MotionTrailAnimations, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: images appear along the pointer path, flash bright, and
  drift away in random directions
- Techniques: cursor-trail, hover-reveal, image-distortion
- Key code idea: each image has its own small timeline, killed
  before it restarts; it enters at brightness 250% and settles to
  100% while xPercent moves randomly from minus 80 to minus 20
- Built with: Motion, pointer events
- Speed: a fixed pool of images reused, never created on move
- Phone: tap leaves one image
- Arabic: drift direction mirrors
- Use for: fashion, music and campaign pages

### Pixelated image loading on scroll (github.com/codrops/ImagePixelLoading)
- Source: https://github.com/codrops/ImagePixelLoading, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: an image arrives from big blocks and sharpens as it scrolls
  into view
- Techniques: scroll-scrub, webgl-image, image-distortion
- Key code idea: draw the picture to a canvas at a pixelation factor
  that is scrubbed from coarse to fine by scroll, and run the last
  steps a little past the end so no gap remains
- Built with: canvas, Motion scroll
- Speed: the real image loads in place while the canvas shows
- Phone: coarser steps, fewer canvases
- Arabic: no change
- Use for: photographic and architectural sites

### Tilt with glare (github.com/codrops/GlitchPerspective)
- Source: https://github.com/codrops/GlitchPerspective, licence MIT
  (adapt with credit)
- Sector: product
- Idea: a card tilts toward the pointer in perspective and a glare
  follows, with a pixelated glitch on reveal
- Techniques: tilt, hover-reveal, image-distortion
- Key code idea: write perspective, rotateX and rotateY as one
  transform string on each frame; the glare's angle comes from atan2
  of the pointer against the card centre; reset on leave
- Built with: requestAnimationFrame, CSS transforms
- Speed: frame loop runs only while the pointer is over the card
- Phone: use the device orientation, or skip
- Arabic: no change
- Use for: cards, badges, product tiles

### Rows move with the mouse (github.com/codrops/IntroGridMotionTransition)
- Source: https://github.com/codrops/IntroGridMotionTransition,
  licence MIT (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: a grid of rows drifts sideways by different amounts as the
  mouse moves, then an intro flips the middle row into place
- Techniques: parallax, bento, hover-reveal
- Key code idea: each row has previous and current values eased
  with lerp; contrast and brightness are mapped by row, so rows
  further from the centre are dimmer; written in one frame loop
- Built with: requestAnimationFrame, Motion layout animation
- Speed: transforms plus filter on rows; limit the row count
- Phone: no pointer; use scroll for the drift
- Arabic: drift direction mirrors
- Use for: portfolio backgrounds and intros
