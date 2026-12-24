# Webflow: single effects and interactions

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Read from live sites with a browser: headings, libraries, media counts
and weight. Effects inferred, not source. Technique only.

### T.RICKS Glassmorphism (https://tricks-glassmorphism.webflow.io/)
- Sector: effect demo
- Idea: frosted glass panels float over a video and a canvas, so depth comes
  from blur, not 3D
- Techniques: glass-refraction, video-hero, dark-ui
- Built with: likely CSS backdrop-filter, a looping video, a small canvas
- Speed: one video and one canvas; poster first, canvas lazy; first read about
  742 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the layout; the canvas is decoration, so keep Arabic copy in
  the DOM above it and drag direction mirrored
- Use for: fintech, app and hospitality hero panels

### Sticky Image Showcase (https://sticky-image-showcase.webflow.io/)
- Sector: effect demo
- Idea: a headline stays fixed while a stack of images passes beneath it, in a
  canvas-backed frame
- Techniques: scroll-pinned, webgl-image, editorial
- Built with: likely position: sticky, CSS scroll-driven animation, three.js
  for the canvas
- Speed: short page with one canvas, light first paint; first read about 1196 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: fashion, photography and gallery stories

### Flipping Cards (https://ad-flipcards.webflow.io/)
- Sector: effect demo
- Idea: a fintech card promise ('Get 2% Daily Cash back') drawn as cards that
  flip to reveal detail
- Techniques: tilt, hover-reveal
- Built with: likely CSS 3D transforms, Motion
- Speed: tiny page, about 1.1 MB, no libraries; first read about 481 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: mirror card order and arrows; Arabic text scaled to match Latin
  weight; Arabic-Indic or Western numerals chosen once
- Use for: fintech and loyalty offers

### Pizza VS Burger (https://pizza-burger.webflow.io/)
- Sector: effect demo
- Idea: a two-sided vote page, 'Pizza vs Burger', where choosing a side sets the
  page mood
- Techniques: game-like, fade-up
- Built with: likely CSS state classes, Motion
- Speed: 64 KB listed; the lightest page read; first read about 545 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: hover states mirrored; Arabic labels kept whole; touch gets a tap
  equivalent
- Use for: polls, campaigns and engagement microsites

### 2D Shape Interaction Using Matter (https://2d-shape-interaction.webflow.io/)
- Sector: effect demo
- Idea: 2D shapes fall and collide on a canvas behind the headline 'Crafting
  exquisite websites'
- Techniques: physics, game-like
- Built with: likely Matter.js with a canvas, or plain Canvas 2D
- Speed: one small canvas; pause when off screen; first read about 596 ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: mirror the layout; the canvas is decoration, so keep Arabic copy in
  the DOM above it and drag direction mirrored
- Not ours: shapes drawn by code (5bc); the bodies are supplied
  pictures or 3D models.
- Use for: agency heroes and playful 404 pages

### how-it-works-scroll-hor (https://how-it-works-scroll-horizontal.webflow.io/)
- Sector: effect demo
- Idea: a how-it-works section where vertical scroll drives the steps sideways
- Techniques: scroll-horizontal, scroll-pinned
- Built with: likely CSS sticky with a transformed track; Motion or CSS scroll-
  driven animation
- Speed: 143 KB; no libraries; first read about 868 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: process, onboarding and pricing explainers

### Snap Scroll by NEUE WORLD (https://neue-snap-scroll.webflow.io/)
- Sector: effect demo
- Idea: full-screen sections that lock into place one at a time
- Techniques: scroll-snap, minimal
- Built with: likely CSS scroll-snap
- Speed: 96 KB; pure CSS, no scripts; first read about 599 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: launch pages and short pitches; sections settle softly, never a
  stepped page

### Moving Gradient Backgrou (https://moving-gradient-background-kl.webflow.io/)
- Sector: effect demo
- Idea: a slow moving gradient behind a single heading
- Techniques: shader-background, minimal
- Built with: likely CSS animated gradient or a small three.js shader
- Speed: 162 KB; CSS gradient is the safest fallback; first read about 404 ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: calm hero backgrounds for finance, health and spa, under real
  imagery or motion only (a bare two-stop gradient is refused)

### Changing words in a sente (https://changing-words-in-a-sentence.webflow.io/)
- Sector: effect demo
- Idea: one sentence where a key word changes on a loop ('Good design is ...')
- Techniques: kinetic-type, split-text
- Built with: likely CSS keyframes or Motion
- Speed: 93 KB; no libraries. Overflowed a phone, fix the width; first read
  about 451 ms
- Phone: shorter lines, effect kept but with fewer elements; the read at 390 px
  had sideways overflow, so fix it
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: hero statements with rotating benefits

### Sleepy Interactions (https://sleepy-interactions.webflow.io/)
- Sector: effect demo
- Idea: a personal page of small sleepy micro-interactions that react as you
  scroll and hover
- Techniques: fade-up, hover-reveal
- Built with: likely Motion, CSS transitions
- Speed: 538 KB; light; first read about 688 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: hover states mirrored; Arabic labels kept whole; touch gets a tap
  equivalent
- Use for: personality-led portfolios

### Stacking Cards Animation (https://ad-stacking-cards.webflow.io/)
- Sector: effect demo
- Idea: cards stack over each other as you scroll, to present a slide-like story
- Techniques: scroll-pinned, scroll-scrub
- Built with: likely CSS sticky with scroll-driven transforms
- Speed: five sticky layers; overflowed a 390 px phone, constrain card width;
  first read about 495 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: mirror card order and arrows; Arabic text scaled to match Latin
  weight; Arabic-Indic or Western numerals chosen once
- Use for: how-it-works, features and pricing steps

### Award Winning Grid Trail Mouse Follow Effec (https://grid-trail.webflow.io/)
- Sector: effect demo
- Idea: a grid that lights cells along the pointer path, leaving a fading trail
- Techniques: cursor-trail, instanced-grid
- Built with: likely a canvas with a fading trail, three.js or plain 2D canvas
- Speed: one canvas; throttle to 60 fps and skip on touch; first read about 514
  ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: mirror the layout; the canvas is decoration, so keep Arabic copy in
  the DOM above it and drag direction mirrored
- Use for: agency and event heroes

### Infinite Draggable (https://infinite-draggable-scrollable-grid.webflow.io/)
- Sector: effect demo
- Idea: an endless grid of tiles you drag or scroll in any direction
- Techniques: drag, webgl-image, horizontal-gallery
- Built with: likely three.js textured planes with inertia
- Speed: a WebGL canvas; load textures as small compressed images; first read
  about 1452 ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: mirror the layout; the canvas is decoration, so keep Arabic copy in
  the DOM above it and drag direction mirrored
- Use for: galleries, lookbooks and portfolios

### Highlight Text Tricks (https://highlight-text-tricks.webflow.io/)
- Sector: effect demo
- Idea: a long statement where key phrases highlight as you scroll
- Techniques: split-text, scroll-scrub, kinetic-type
- Built with: likely CSS scroll-driven animation
- Speed: 148 KB; tiny; first read about 450 ms
- Phone: shorter lines, effect kept but with fewer elements
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: mission and about statements

### WebDev For You - Intera (https://webdev-for-you-interaction-150.webflow.io/)
- Sector: effect demo
- Idea: images that move with scroll, shown as a clone-ready demo
- Techniques: parallax, scroll-scrub
- Built with: likely CSS scroll-driven translate
- Speed: 4.6 MB listed images; resize; first read about 1120 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: image-led story sections

### Cloudz (https://cloudz.webflow.io/)
- Sector: effect demo
- Idea: a cloud-themed page whose layers drift at different speeds as you scroll
- Techniques: parallax, fade-up
- Built with: likely CSS scroll-driven animation
- Speed: 4.7 MB; compress layers as WebP; first read about 1270 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: weather, travel and calm brand heroes

### 3D Carousel Scroll (https://3d-carousel-scroll.webflow.io/)
- Sector: effect demo
- Idea: a 3D carousel of cards that turns with scroll, in a tech-brand page
  ('NEOTECH')
- Techniques: scroll-scrub, scroll-pinned, tilt
- Built with: likely CSS 3D with scroll-driven rotation (the site used a GSAP-
  style timeline)
- Speed: 13,500 px tall; two sticky layers; first read about 1026 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: mirror card order and arrows; Arabic text scaled to match Latin
  weight; Arabic-Indic or Western numerals chosen once
- Use for: tech product features

### Aaron's 3D Testing Envir (https://aarons-3d-testing-environment.webflow.io/)
- Sector: effect demo
- Idea: a 3D navigation menu tested inside a page; the page overflowed a phone
- Techniques: tilt, brutalist
- Built with: likely CSS 3D transforms
- Speed: the phone overflow is a warning: test width; first read about 988 ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: mirror menu and slider direction; Arabic labels on joined script,
  tested at mobile width
- Use for: experimental navigation

### WebDev For You - (https://webdev-for-you-daily-interaction-128.webflow.io/)
- Sector: effect demo
- Idea: a project card that animates on hover, as a clonable demo
- Techniques: hover-reveal, tilt
- Built with: likely CSS transitions
- Speed: 912 KB; tiny; first read about 1053 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: hover states mirrored; Arabic labels kept whole; touch gets a tap
  equivalent
- Use for: project cards

### Slick Lightbox Gallery (https://slick-lightbox-gallery-minim.webflow.io/)
- Sector: effect demo
- Idea: a minimal gallery that opens images in a lightbox
- Techniques: horizontal-gallery, minimal
- Built with: likely CSS grid, the dialog element
- Speed: 1.4 MB; overflowed a phone, fix widths; first read about 978 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: mirror card order and arrows; Arabic text scaled to match Latin
  weight; Arabic-Indic or Western numerals chosen once
- Use for: photo galleries

### WebDev For You - (https://webdev-for-you-daily-interaction-129.webflow.io/)
- Sector: effect demo
- Idea: a project card that animates on hover and click, as a clonable demo
- Techniques: hover-reveal, tilt
- Built with: likely CSS transitions
- Speed: 995 KB; tiny; first read about 1101 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: hover states mirrored; Arabic labels kept whole; touch gets a tap
  equivalent
- Use for: project cards
