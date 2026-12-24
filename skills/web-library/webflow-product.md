# Webflow: products and brands

Read from live sites with a browser: headings, libraries, media counts
and weight. Effects inferred, not source. Technique only. Where a source
uses Lenis it is studied only: our builds keep native scroll.

### Cyboro Protection (https://cyboro.webflow.io/)
- Sector: product
- Idea: a security product page with a hero promise ('Protect your digital
  identity') and a slider of proof points
- Techniques: dark-ui, fade-up, drag
- Built with: likely Swiper-like slider, Motion
- Speed: a slider library plus images; defer the slider below the fold; first
  read about 3213 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: mirror card order and arrows; Arabic text scaled to match Latin
  weight; Arabic-Indic or Western numerals chosen once
- Use for: cybersecurity and SaaS landing pages

### Iridescent.AI - Spline + Webflow landing (https://iridescent-ai.webflow.io/)
- Sector: product
- Idea: a fictional AI companion landing page: a Spline 3D scene as hero over
  dark gradients
- Techniques: 3d-hero, smooth-scroll, dark-ui
- Built with: likely Three.js or R3F scene with a glb, Lenis
- Speed: one canvas; use a still poster and load the model after paint; first
  read about 387 ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: mirror the layout; the canvas is decoration, so keep Arabic copy in
  the DOM above it and drag direction mirrored
- Use for: AI and consumer-app launches

### Fantom.UI - Free landing page (https://fantomui.webflow.io/)
- Sector: product
- Idea: a free landing page for an imaginary UI kit, with smooth scroll and a
  sticky product frame
- Techniques: smooth-scroll, scroll-pinned, dark-ui
- Built with: likely Lenis, CSS sticky
- Speed: 276 KB; small; first read about 737 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: SaaS and design-tool launches

### lux-sofas (https://lux-sofas.webflow.io/)
- Sector: product
- Idea: a furniture portfolio with six sticky sections, 'Sofas' and 'Ivory',
  each holding a photo while text changes
- Techniques: scroll-pinned, editorial, minimal
- Built with: likely CSS sticky, lazy photos
- Speed: 5 MB of photos; serve responsive sizes; first read about 615 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: furniture, interiors and retail launches

### Vergo Bank (https://vergo-bank.webflow.io/)
- Sector: fintech
- Idea: a niche finance page for contractors: a hero promise, three short videos
  and nine small icons
- Techniques: video-hero, scroll-pinned, fade-up
- Built with: likely sticky sections, compressed video, inline SVG
- Speed: 15,500 px page, 6 MB; videos on demand; first read about 686 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: fintech and B2B services for trades

### DVELE (https://dvele-homes.webflow.io/)
- Sector: product
- Idea: a high-performance housing brand page: four videos, eleven icons and ten
  sticky sections
- Techniques: scroll-pinned, video-hero, editorial
- Built with: likely CSS sticky, compressed video
- Speed: 16,000 px page, 20 MB; stage content so videos load last; first read
  about 1131 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: real estate, construction and home builders

### Embacy Coin (https://embacy-coin.webflow.io/)
- Sector: fintech
- Idea: a coin launch page with one video and rounded product visuals
- Techniques: video-hero, dark-ui
- Built with: likely compressed video, CSS
- Speed: 1.5 MB; one video; first read about 1550 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: crypto and token launches (avoid unlicensed claims)

### Covex (https://covex-cove.webflow.io/)
- Sector: product
- Idea: a floating-cover product for water ('Protect the water, protect life')
  with an image slider and three sticky blocks
- Techniques: scroll-pinned, video-hero
- Built with: likely Splide-like slider, CSS sticky
- Speed: 2 MB; one video; first read about 1962 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: industrial and environmental products

### Power.Global (https://powerglobal.webflow.io/)
- Sector: product
- Idea: an energy-access company page with 3 videos and 2 sticky sections around
  'Low Cost, High Performance'
- Techniques: video-hero, scroll-pinned, fade-up
- Built with: likely compressed video, CSS sticky
- Speed: 10,800 px; videos on demand; first read about 1139 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: energy, utilities and infrastructure

### Sexy Flying iPad Scroll Animatio (https://ipad-scroll-animation.webflow.io/)
- Sector: product
- Idea: a device ('Sexy Flying iPad') that flies and rotates as you scroll, with
  two videos
- Techniques: scroll-scrub, scroll-pinned, product-turntable
- Built with: likely CSS 3D with scroll-driven transforms; a video or image
  sequence
- Speed: 10 MB; sequence frames must be compressed and lazy; first read about
  1516 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: mirror the layout; the canvas is decoration, so keep Arabic copy in
  the DOM above it and drag direction mirrored
- Use for: app, tablet and device launches

### 3D Fold On Scroll (https://xboxfold.webflow.io/)
- Sector: product
- Idea: a console shown folding in 3D as you scroll, with specification copy
- Techniques: scroll-scrub, product-turntable
- Built with: likely CSS 3D transforms with scroll-driven animation
- Speed: 900 KB; no heavy model; first read about 850 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: mirror the layout; the canvas is decoration, so keep Arabic copy in
  the DOM above it and drag direction mirrored
- Use for: hardware launches

### Resonant Link (https://resonantlink-showcase.webflow.io/)
- Sector: product
- Idea: a wireless-power company page with five videos, forty-five vector marks
  and a pinned feature story
- Techniques: scroll-pinned, scroll-scrub, svg-draw
- Built with: likely Motion, inline SVG, compressed video
- Speed: 19 MB; five videos on demand; first read about 1118 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: deep-tech and hardware startups

### Arqitel (https://arqitel.webflow.io/)
- Sector: fintech
- Idea: an investment firm page for taxable investors, with 22 vector marks, a
  canvas and Lottie loops
- Techniques: svg-draw, lottie, scroll-pinned, dark-ui
- Built with: likely Lottie, inline SVG, a small canvas, Motion
- Speed: 12 MB; lazy Lottie; first read about 3264 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: investment, wealth and advisory sites
