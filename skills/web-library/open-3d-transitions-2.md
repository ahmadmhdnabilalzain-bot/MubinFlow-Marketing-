# Open source: WebGL and CSS page transitions (part 2)

Each entry was written from the published source of the Codrops
"interlude" starter (a transition kit for Astro), read file by file.
The repository carries an MIT licence, so its code can be adapted with
credit; it tweens with GSAP, which the owner's rules exclude, so any
adaptation swaps in Motion or a plain requestAnimationFrame tween.
Not seen running: read from source only.

### Stack (card onto a pile) (https://github.com/codrops/interlude)
- Sector: portfolio, product
- Idea: the page shrinks and darkens like a card going on a pile while a sheet
  slides over
- Techniques: page-transition, minimal
- Built with: CSS transforms, Motion
- Speed: only a copy of the page is animated, the real page never moves
- Phone: unchanged
- Arabic: no direction dependency
- Use for: project pages, case studies
- Source: https://github.com/codrops/interlude, file src/transitions/stack.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Animate a still copy of the whole page including its header so
  layout shift can not show.

### Typewriter wave (https://github.com/codrops/interlude)
- Sector: editorial, tech
- Idea: a grid of cells types the tagline in a wave, then erases it as the page
  arrives
- Techniques: page-transition, kinetic-type, split-text
- Built with: DOM cells, Motion
- Speed: one element per cell, two numbers per cell tweened, thousands of
  characters without splitting
- Phone: bigger cells
- Arabic: Arabic must type whole words in a right-to-left wave; per-letter
  slicing breaks joining
- Use for: writers, developer brands
- Source: https://github.com/codrops/interlude, file
  src/transitions/typewriter.ts, licence MIT, code can be adapted with credit
- Key code idea: Each cell shows a slice of the phrase set by typed and erased
  counts, the rest stays invisible in place so nothing shifts.

### Circle from the click (https://github.com/codrops/interlude)
- Sector: any
- Idea: a circle grows from the click until it covers, then opens from the same
  spot
- Techniques: page-transition, mask-reveal
- Built with: CSS clip-path circle, Motion
- Speed: the cheapest transition; one clip-path
- Phone: tap point becomes origin
- Arabic: origin follows the tap
- Use for: tappable sites whose idea gives a reason to open from the tap
- Source: https://github.com/codrops/interlude, file src/transitions/circle.ts,
  licence MIT, code can be adapted with credit
- Key code idea: Radius grows to the farthest corner from the origin so any
  click position fully covers.

### Wipe (https://github.com/codrops/interlude)
- Sector: any
- Idea: a panel slides across and pushes the page along
- Techniques: page-transition, minimal
- Built with: CSS transforms, Motion
- Speed: negligible
- Phone: unchanged
- Arabic: mirror to wipe from the left
- Use for: a site whose idea gives a reason for a sideways push
- Source: https://github.com/codrops/interlude, file src/transitions/wipe.ts,
  licence MIT, code can be adapted with credit
- Key code idea: A direction sign flips every offset, so back navigation reuses
  the code.
