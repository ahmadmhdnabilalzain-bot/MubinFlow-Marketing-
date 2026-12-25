# PeachWeb: agency and studio sites

Read from page text, asset lists and published scene settings; the
effects are inferred, not seen running. Technique only. Where a source
uses Lenis it is studied only: our builds keep native scroll.

### Horizon Studio (https://horizon.peachworlds.com/)
- Sector: studio
- Idea: a hybrid page: a 3D scene behind an ordinary agency layout
- Techniques: 3d-hero, glb-model, scroll-scrub, sound, hover-reveal
- Built with: Three.js, Lenis, Web Audio (likely)
- Speed: one glb plus a studio HDR; text and nav are plain HTML, so
  first paint does not wait for the model
- Phone: scene simplified, hover states become taps
- Arabic: mirror nav and sections; scroll stays vertical; the sound
  toggle must stay visible and off by default
- Use for: creative agencies and studios showing a reel of brands

### Nova Agency (https://nova.peachworlds.com/)
- Sector: studio
- Idea: an agency page with one lit 3D object and a studio HDR as the
  stage, sections reading as a calm editorial scroll
- Techniques: 3d-hero, glb-model, scroll-scrub, editorial
- Built with: Three.js, Lenis (likely)
- Speed: a single model and one HDR; text first, scene second
- Phone: model scaled to fit, parallax reduced
- Arabic: mirrored columns, Arabic headline set in a matching weight
- Use for: agencies and consultancies wanting depth without a game feel

### Passion (https://passion.peachworlds.com/)
- Sector: studio
- Idea: a 3D agency concept built from abstract glass and lamp shapes
  that the camera moves past as the visitor scrolls
- Techniques: 3d-hero, glass-refraction, camera-path, scroll-scrub
- Built with: Three.js (transmission material), EXR lighting (likely)
- Speed: several small compressed models; glass is the costly part
- Phone: fewer glass objects; fall back to a still render
- Arabic: headline letters are spaced apart, so Arabic needs a separate
  unsplit headline; mirror nav
- Use for: agency and portfolio sites selling craft and depth

### Curved (https://honest-fccedzxh.peachworlds.com/)
- Sector: studio
- Idea: a rendering studio's work list inside a curved 3D screen that
  the visitor scrolls around
- Techniques: 3d-hero, glb-model, webgl-image, preloader, sound
- Built with: Three.js, textured planes, a counted preloader (likely)
- Speed: a single screen model; the source hides texture loads behind
  a percentage preloader, ours shows the list at once
- Phone: the curve flattens to a vertical list
- Arabic: mirror the list order and the curve direction
- Use for: visual and render studios with a campaign portfolio

### The Drop (https://drop.peachworlds.com/)
- Sector: studio
- Idea: scrolling "goes under": the page becomes depth, with a ring, a
  rock and a hand floating in an infinite space
- Techniques: 3d-hero, camera-path, glb-model, scroll-scrub
- Built with: Three.js, EXR lighting, a scroll-driven camera (likely)
- Speed: five small models and one EXR; copy is HTML overlays
- Phone: camera path shortened, one object per screen
- Arabic: mirror copy blocks; depth direction is unchanged
- Use for: launches that sell "a new way to experience the web"

### Ruinspire (https://ruinspire.designmadecool.com/)
- Sector: studio
- Idea: listed by the builder as an agency portfolio in 3D
- Techniques: 3d-hero
- Built with: not read: the host name did not resolve on 2026-12-24
- Speed: not read
- Phone: not read
- Arabic: not read
- Use for: nothing; no technique is taken from a page not seen

### PeachWeb home (https://peachweb.io/)
- Sector: product
- Idea: the builder sells itself with a looping video, a feature list
  and a gallery of its own sites as proof
- Techniques: video-hero, fade-up, bento
- Built with: HTML, a lazy video loaded on idle (likely)
- Speed: the first image is preloaded with high priority; the video
  loads only when scrolled near or on first scroll, then pauses off
  screen
- Phone: video kept; scroll set to native on mobile
- Arabic: mirror the hero, tabs and the feature grid
- Use for: any product page whose proof is a showreel
