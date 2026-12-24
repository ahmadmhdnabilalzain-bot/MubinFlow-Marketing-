# Open source: WebGL and CSS page transitions

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Each entry was written from the published source of the Codrops
"interlude" starter (a transition kit for Astro), read file by file.
The repository carries an MIT licence, so its code can be adapted with
credit; it tweens with GSAP, which the owner's rules exclude, so any
adaptation swaps in Motion or a plain requestAnimationFrame tween.
Not seen running: read from source only.

### Shader cover engine (https://github.com/codrops/interlude)
- Sector: any site with page navigation
- Idea: one full-screen shader says how covered each pixel is; a progress number
  runs it in then out
- Techniques: page-transition, shader-background
- Built with: Three.js WebGPU renderer with TSL shaders (WebGL 2 fallback), one
  shared canvas
- Speed: three.js loads only when a shader transition is used; renders only
  while progress moves, unless the shader is marked live
- Phone: half-resolution canvas on phones; the cover is one quad so cost is the
  fragment shader alone
- Arabic: a direction value (1 or -1) mirrors the effect, so right-to-left flips
  it with no new shader
- Use for: any multi-page brand site that wants a signature navigation moment
- Source: https://github.com/codrops/interlude, file src/lib/interlude/webgl.ts,
  licence MIT, code can be adapted with credit
- Key code idea: A transition is only a function from pixel position, origin,
  progress and direction to a coverage value; the engine owns the canvas, the
  tween and the interruption turn-around, and falls back to a fade when no GPU
  API exists.

### Dissolve (burning paper) (https://github.com/codrops/interlude)
- Sector: studio, editorial
- Idea: noise blotches merge into a cover with a glowing rim, then smaller holes
  burn through to the next page
- Techniques: page-transition, shader-background
- Built with: Three.js WebGPU renderer with TSL shaders (WebGL 2 fallback)
- Speed: one quad, fractal noise in the fragment shader; no textures
- Phone: cut noise octaves from four to two
- Arabic: noise is symmetric, so no mirror is needed; keep the rim colour on
  brand
- Use for: creative studios, fashion, film
- Source: https://github.com/codrops/interlude, file
  src/transitions/dissolve.ts, licence MIT, code can be adapted with credit
- Key code idea: Raise a threshold with progress over a noise field so low spots
  cover first; a thin band just above the threshold is the glowing rim, and the
  reveal uses a finer noise scale so it is not the cover played backwards.

### Ink spread (https://github.com/codrops/interlude)
- Sector: studio, culture
- Idea: a ragged blot spreads from the click and the next page opens from the
  same spot
- Techniques: page-transition, shader-background
- Built with: Three.js WebGPU renderer with TSL shaders (WebGL 2 fallback)
- Speed: single shader; the origin uniform is the only per-click data
- Phone: works as is; tap point becomes the origin
- Arabic: origin follows the tap, so no mirroring needed
- Use for: art, publishing, galleries
- Source: https://github.com/codrops/interlude, file src/transitions/ink.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Distance from the click, perturbed by fractal noise, is
  compared with a radius that grows to the farthest screen corner; the reveal
  reuses the same origin so the page feels pushed out of the ink.

### Spiral cover (https://github.com/codrops/interlude)
- Sector: studio, gaming
- Idea: a dark spiral winds out from the click with a glowing edge, then unwinds
  into the next page
- Techniques: page-transition, shader-background
- Built with: Three.js WebGPU renderer with TSL shaders (WebGL 2 fallback)
- Speed: one shader, no assets
- Phone: unchanged
- Arabic: spiral handedness should flip for right-to-left
- Use for: entertainment, events, music
- Source: https://github.com/codrops/interlude, file src/transitions/spiral.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Take each pixel as distance and angle from the click, then turn
  the angle by an amount that grows towards the centre and with time, so three
  arms whirl; a growing threshold on that field covers, an edge band glows.

### Channel (TV static) (https://github.com/codrops/interlude)
- Sector: music, retro, gaming
- Idea: the page jumps and breaks into bands of static that keep moving while
  the next page loads
- Techniques: page-transition, shader-background
- Built with: Three.js WebGPU renderer with TSL shaders (WebGL 2 fallback), CSS
  jumps on still copies of the pages
- Speed: live shader only while covered; still copies of pages avoid reflow
- Phone: fewer bands; keep the static dim to save battery
- Arabic: band direction is vertical, so unaffected
- Use for: nightlife, music, retro product launches
- Source: https://github.com/codrops/interlude, file src/transitions/channel.ts,
  licence MIT, code can be adapted with credit
- Key code idea: A shader cannot read the page, so the jumps are CSS on frozen
  copies; the shader hashes a coarse grain grid with a frame counter that wraps,
  redealt about fourteen times a second, so the snow flickers through loading.

### Velvet curtain (https://github.com/codrops/interlude)
- Sector: theatre, hospitality, luxury
- Idea: a stage curtain is drawn across with folds, then drawn back on the next
  page
- Techniques: page-transition, shader-background
- Built with: Three.js WebGPU renderer with TSL shaders (WebGL 2 fallback)
- Speed: live shader moves the folds while covered
- Phone: unchanged; low cost
- Arabic: draw from the left for right-to-left
- Use for: study only; a curtain is an object, so it comes from a generated
  or client picture or film, never from a shader (5bc, 5bd)
- Source: https://github.com/codrops/interlude, file src/transitions/velvet.ts,
  licence MIT, code can be adapted with credit
- Key code idea: About ten folds across the cloth sway slowly; the hem trails
  behind the top by an amount that peaks mid-move (sine of progress), and fold
  depth shades the sides with a soft sheen.

### Dither squares (https://github.com/codrops/interlude)
- Sector: tech, gaming
- Idea: squares of three nested sizes fill in as ordered dot patterns, big to
  small
- Techniques: page-transition, shader-background, minimal
- Built with: Three.js WebGPU renderer with TSL shaders (WebGL 2 fallback)
- Speed: pure maths, no texture
- Phone: larger squares so dots stay visible
- Arabic: order of fill should follow reading direction
- Use for: developer tools, retro and pixel brands
- Source: https://github.com/codrops/interlude, file src/transitions/dither.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Each square gets its own start moment from a hash; inside it a
  Bayer matrix thresholds the fill amount so partial fill looks like dots that
  become solid.

### Particles gather into a word (https://github.com/codrops/interlude)
- Sector: brand, studio
- Idea: particles drift in from the edges to form the site name, then burst away
  as the page arrives
- Techniques: page-transition, particles, 3d-hero
- Built with: Three.js with a points shader sharing the transition renderer
- Speed: all motion on the GPU from start, target and seed attributes;
  JavaScript tweens four uniforms
- Phone: cut the particle count to a third
- Arabic: sample points from the whole word as the browser draws it on a
  canvas, never per letter; the same words also stand as real text
- Use for: brand reveals, agency sites
- Source: https://github.com/codrops/interlude, file
  src/transitions/particles.ts, licence MIT, code can be adapted with credit
- Key code idea: Sample the word to a point list once, store start, target and a
  random seed per particle, and let the vertex shader blend by gather and burst
  uniforms plus time and pointer.

### Cube turn (https://github.com/codrops/interlude)
- Sector: product, SaaS
- Idea: the page is one face of a box that pulls back and turns to the next page
- Techniques: page-transition
- Built with: CSS 3D transforms, Motion
- Speed: no WebGL; two still copies of pages are the faces
- Phone: works, but reduce shadow films
- Arabic: turn the other way for right-to-left
- Use for: multi-section product sites
- Source: https://github.com/codrops/interlude, file src/transitions/cube.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Make the box as deep as the screen is tall so a face is exactly
  screen size at the end; then the overlay can be removed and the real page
  underneath matches.

### Peel (page turn) (https://github.com/codrops/interlude)
- Sector: editorial, brochure
- Idea: the old page turns over like paper from corner to corner
- Techniques: page-transition
- Built with: CSS clip-path polygons, Motion
- Speed: flat polygons recomputed as the fold moves; no shader
- Phone: works; fold from the touch corner
- Arabic: start the fold from the bottom-left
- Use for: magazines, catalogues, annual reports
- Source: https://github.com/codrops/interlude, file src/transitions/peel.ts,
  licence MIT, code can be adapted with credit
- Key code idea: The sheet, the mirrored flap and the shading films are all
  clip-path polygons rebuilt from the fold line each frame.

### Tear (https://github.com/codrops/interlude)
- Sector: fashion, culture
- Idea: a jagged tear runs down the page and the halves pull apart on the next
  page
- Techniques: page-transition
- Built with: CSS clip-path, Motion
- Speed: two cut copies of one still; cheap
- Phone: unchanged
- Arabic: tear runs vertically so it is direction-neutral
- Use for: fashion drops, music, rebellious brands
- Source: https://github.com/codrops/interlude, file src/transitions/tear.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Two copies of the same still are cut by one jagged polygon
  line, and thin paper-coloured strips along the cut fake torn fibres.

### Slices into columns (https://github.com/codrops/interlude)
- Sector: agency, portfolio
- Idea: the page splits into columns and the new page pushes the old up and out
  column by column
- Techniques: page-transition
- Built with: CSS clip-path, Motion
- Speed: copies swapped out when the last column lands
- Phone: fewer, wider columns
- Arabic: stagger from right to left
- Use for: agency and portfolio sites
- Source: https://github.com/codrops/interlude, file src/transitions/slices.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Each column holds clipped copies of old and new pages moved at
  staggered times; when the last lands the copies are removed.

### Columns and curtain bars (https://github.com/codrops/interlude)
- Sector: any
- Idea: bars rise in order to cover, then carry on up to reveal
- Techniques: page-transition, minimal
- Built with: CSS transforms, Motion
- Speed: a few absolutely-positioned bars; negligible
- Phone: fewer bars
- Arabic: run bars from the right
- Use for: a brand whose idea gives a reason for bars that rise in order
- Source: https://github.com/codrops/interlude, file src/transitions/columns.ts,
  licence MIT, code can be adapted with credit
- Key code idea: The cover and reveal use the same stagger order, flipped by a
  direction sign, so one function handles forward and back.

### Carousel of pages (https://github.com/codrops/interlude)
- Sector: product, SaaS
- Idea: zoom out to a strip of the site pages, slide to the next, zoom in
- Techniques: page-transition
- Built with: CSS transforms, Motion
- Speed: only the two end cards are real page copies; middle cards show names
- Phone: fewer cards
- Arabic: strip order and slide direction flip
- Use for: sites that want to show their map
- Source: https://github.com/codrops/interlude, file
  src/transitions/carousel.ts, licence MIT, code can be adapted with credit
- Key code idea: One strip of screen-size cards and a virtual camera expressed
  as strip scale and offset; only the endpoints are real so cost stays small.

### Corner window (https://github.com/codrops/interlude)
- Sector: studio, editorial
- Idea: coloured rectangles then a window onto the next page grow from the
  top-left corner
- Techniques: page-transition, mask-reveal
- Built with: CSS clip-path, Motion
- Speed: three clipped panels and two page copies
- Phone: unchanged
- Arabic: grow from the top-right
- Use for: brand-colour led sites
- Source: https://github.com/codrops/interlude, file src/transitions/corner.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Stagger three clip-path panels a beat apart so brand colours
  flash before the real window opens.

### Frame (page grows in a frame) (https://github.com/codrops/interlude)
- Sector: studio, product
- Idea: a coloured rectangle grows from the centre and the next page grows
  inside it
- Techniques: page-transition, mask-reveal
- Built with: CSS clip-path, Motion
- Speed: nothing runs while the page loads, a loader appears only if it takes
  long
- Phone: unchanged
- Arabic: symmetric; no change
- Use for: any brand with a strong colour
- Source: https://github.com/codrops/interlude, file src/transitions/frame.ts,
  licence MIT, code can be adapted with credit
- Key code idea: The window uncovers the new page at full size instead of
  scaling it, so type never blurs mid-move.

### Slide over (https://github.com/codrops/interlude)
- Sector: any
- Idea: the next page slides up over the old, which steps back into the dark
- Techniques: page-transition
- Built with: CSS transforms, Motion
- Speed: a still copy of the old page; no WebGL
- Phone: unchanged
- Arabic: direction for back navigation mirrors
- Use for: app-like sites with deep navigation
- Source: https://github.com/codrops/interlude, file
  src/transitions/slide-over.ts, licence MIT, code can be adapted with credit
- Key code idea: Old and new are on screen together (sync mode): a copy of the
  old is clipped away just ahead of the new page edge.
