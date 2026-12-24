# Webflow: studios and portfolios

Read from live sites with a browser: headings, libraries, media counts
and weight. Effects inferred, not source. Technique only. Where a source
uses Lenis it is studied only: our builds keep native scroll.

### Matteo Fabbiani - Personal Website & Po (https://matteofabbiani.webflow.io/)
- Sector: studio
- Idea: a one-person web studio page that proves craft with smooth scroll, a
  long client-quotes section and many small vector marks
- Techniques: smooth-scroll, scroll-scrub, svg-draw, split-text
- Built with: likely Lenis, Motion or CSS scroll-driven animation, inline SVG
- Speed: the long page (about 9,200 px) overflowed a 390 px phone, so test width
  early; first read about 985 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: freelancer and boutique studio sites

### T.RICKS Menu + Slider (https://tricks-menu-slider.webflow.io/)
- Sector: studio
- Idea: a full-screen menu opens into a slider of titles, so navigation is
  itself the showpiece
- Techniques: drag, hover-reveal, kinetic-type
- Built with: likely Splide-like slider, Motion, CSS clip-path
- Speed: light page, about 1.1 MB, no canvas; first read about 736 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: mirror menu and slider direction; Arabic labels on joined script,
  tested at mobile width
- Use for: portfolios and launch pages where the menu is the first impression

### Portfolio Lists (https://portfolio-lists.webflow.io/)
- Sector: studio
- Idea: a work list as plain text rows that show the project on hover and keep
  the list pinned
- Techniques: hover-reveal, scroll-pinned, minimal
- Built with: likely CSS sticky, Motion for the preview
- Speed: very light; the preview image is the only cost; first read about 753 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: hover states mirrored; Arabic labels kept whole; touch gets a tap
  equivalent
- Use for: studios and photographers with long project lists

### A Project Section That Sl (https://a-project-section-that-slaps.webflow.io/)
- Sector: studio
- Idea: a project showcase section of large festival-style images with bold
  titles
- Techniques: editorial, hover-reveal, fade-up
- Built with: likely CSS grid, Motion reveals
- Speed: image-led; size and lazy-load images; first read about 841 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: mirror card order and arrows; Arabic text scaled to match Latin
  weight; Arabic-Indic or Western numerals chosen once
- Use for: agency case-study grids

### Web Elements 3D (https://web-elements.webflow.io/)
- Sector: studio
- Idea: a 3D designer's portfolio with a canvas hero over a very short, nav-led
  page
- Techniques: 3d-hero, brutalist
- Built with: likely a Three.js or Spline canvas, loaded as a compressed model
- Speed: one canvas; compress the model and show a still first; first read about
  1687 ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: mirror the layout; the canvas is decoration, so keep Arabic copy in
  the DOM above it and drag direction mirrored
- Use for: 3D artists and motion studios

### T.RICKS Scroll Toggle (https://tr-scroll-toggle.webflow.io/)
- Sector: studio
- Idea: a scroll-driven walkthrough of a 'sitemap of the experience' that swaps
  rooms as you scroll
- Techniques: scroll-pinned, scroll-scrub
- Built with: likely CSS sticky and scroll-driven animation (the site used a
  GSAP-style timeline)
- Speed: long page (about 7,500 px); two sticky layers; first read about 819 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: interior, real-estate and product tours

### EM Freebie Issue 2 (https://em-freebie-issue-2.webflow.io/)
- Sector: studio
- Idea: an editorial agency page that reads like a magazine issue
- Techniques: editorial, minimal
- Built with: likely CSS grid, fonts, Motion
- Speed: 2 MB listed; mostly type and photos; first read about 758 ms
- Phone: shorter lines, effect kept but with fewer elements
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: agencies and publications

### T.RICKS Locomotive Smo (https://tricks-locomotive-smooth-scroll.webflow.io/)
- Sector: studio
- Idea: a studio showcase with inertia scrolling, five videos and a canvas
- Techniques: smooth-scroll, video-hero, parallax
- Built with: likely Locomotive Scroll (studied only; we keep native
  scroll), compressed video
- Speed: 5 videos and 8 MB; autoplay only on desktop; first read about 1419 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: scroll stays vertical; mirror the layout and any sideways travel; keep
  Arabic headings joined, never split by letter
- Use for: showreel and agency sites

### Dazer (https://dazer.webflow.io/)
- Sector: studio
- Idea: a design studio page with a single hero video and bold type that
  introduces the person
- Techniques: video-hero, type-hero, editorial
- Built with: likely compressed video, Motion
- Speed: 13 MB listed; one video, lazy the rest; first read about 1910 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: solo creative studios

### E&W Design Studio (https://ew-dev.webflow.io/)
- Sector: studio
- Idea: a Stockholm design agency page with eight videos, smooth scroll and
  detailed type
- Techniques: smooth-scroll, video-hero, split-text, editorial
- Built with: likely Lenis, Motion, compressed video
- Speed: 56 MB listed; the heaviest page read, so lazy-load all videos; first
  read about 2963 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: brand and design agencies

### Kerstins Portfolio – UX Designer fo (https://kerstins-portfolio.webflow.io/)
- Sector: studio
- Idea: a spatial-design portfolio ('Spatial Connect') for VR and mixed-reality
  work
- Techniques: editorial, minimal
- Built with: likely CSS grid, lazy images
- Speed: 2.4 MB; images only; first read about 1237 ms
- Phone: cards stack in one column; hover becomes tap
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: XR and UX designers

### Amery Digital: Preserving the Unique Char (https://amerydigital.webflow.io/)
- Sector: studio
- Idea: a 3D artist's studio page 'preserving the charm of faded properties':
  sticky scenes, smooth scroll and three layers
- Techniques: smooth-scroll, scroll-pinned, scroll-scrub
- Built with: likely Lenis, CSS sticky and scroll-driven animation
- Speed: 5 MB; GSAP-style timeline recreated with Motion; first read about 1006
  ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: real-estate and architecture visual studios

### Fourmeta (https://fourmeta-stage.webflow.io/)
- Sector: studio
- Idea: a product studio page for founders with one hundred small vector marks,
  a canvas and Lottie loops
- Techniques: lottie, svg-draw, scroll-scrub
- Built with: likely Lottie (dotLottie), inline SVG, canvas, Motion
- Speed: 5.7 MB listed; lazy-load Lottie, keep the canvas below the fold; first
  read about 3945 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: software studios and agencies

### Deduxer Studio (https://deduxer.webflow.io/)
- Sector: studio
- Idea: a development studio page with a canvas hero and twelve vector marks
  over a work list
- Techniques: webgl-image, hover-reveal
- Built with: likely OGL or Three.js canvas, inline SVG
- Speed: 12 MB; one canvas, stills for work thumbnails; first read about 1611 ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: mirror card order and arrows; Arabic text scaled to match Latin
  weight; Arabic-Indic or Western numerals chosen once
- Use for: software houses

### Jungle - web3 gaming studio (https://jungle-demo-website.webflow.io/)
- Sector: studio
- Idea: a web3 gaming studio page with three videos, smooth scroll, 21 vector
  marks and a bold promise
- Techniques: smooth-scroll, video-hero, dark-ui, svg-draw
- Built with: likely Lenis, Motion, inline SVG
- Speed: 5 MB; videos autoplay on desktop only; first read about 5025 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: games and entertainment studios

### Freelancelot - Portfolio Website (https://sir-freelancelot.webflow.io/)
- Sector: studio
- Idea: a freelance designer page 'Designer of Web Pages' with six canvases,
  smooth scroll and sticky layers
- Techniques: smooth-scroll, scroll-pinned, 3d-hero
- Built with: likely Lenis, Three.js or OGL canvases
- Speed: 3.3 MB; six canvases, so create them lazily; first read about 2700 ms
- Phone: smaller canvas or static poster; no pointer effects on touch
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: portfolios of designers and developers
