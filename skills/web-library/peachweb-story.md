# PeachWeb: storytelling sites

Read from page text, asset lists and published scene settings; the
effects are inferred, not seen running. Technique only. Where a source
uses Lenis it is studied only: our builds keep native scroll.

### The Mongols (https://mongols.peachworlds.com/)
- Sector: exhibition
- Idea: an immersive history exhibit; scroll travels across a steppe
  and chapters open overlays for more reading
- Techniques: 3d-hero, particles, camera-path, scroll-scrub,
  smooth-scroll, sound
- Built with: Three.js, Lenis, Web Audio (likely)
- Speed: a heavy statue model; ship a 4k texture only on desktop
- Phone: native scroll, particles cut, statue replaced by a still
- Arabic: mirror overlays; long Arabic body text needs larger leading
- Use for: museums, heritage and cultural-institution campaigns

### Mission: Mars (https://missionmars.peachworlds.com/)
- Sector: exhibition
- Idea: an interactive rocket story with an audio opt-in ("initiate
  audio") and a scroll that follows the flight
- Techniques: 3d-hero, camera-path, scroll-scrub, sound, preloader
- Built with: Three.js, Draco and KTX2 models, Web Audio (likely)
- Speed: models compressed with Draco and texture compression
- Phone: lower texture tier, audio stays opt-in
- Arabic: mirror overlays; right-to-left story order
- Use for: infographics and launches with a journey

### Blockchain History (https://blockchainhistory.peachworlds.com/)
- Sector: education
- Idea: a timeline where each pivotal moment is a different 3D scene
  the visitor is carried into
- Techniques: 3d-hero, camera-path, scroll-pinned, scroll-scrub,
  preloader
- Built with: Three.js, Draco and KTX2 models (likely)
- Speed: very large page (many scenes); stream scenes as they near
- Phone: one scene per step, no video
- Arabic: timeline runs right to left; dates keep a consistent numeral
- Use for: company histories and explainers with eras

### Anima (https://anima.peachworlds.com/)
- Sector: wellness
- Idea: a therapy clinic where calm objects (a chair, stones, chess
  pieces, a key) carry the metaphor of a journey
- Techniques: glb-model, scroll-scrub, minimal, editorial
- Built with: Three.js, soft light (likely)
- Speed: many small objects; load per section
- Phone: static objects behind text
- Arabic: mirror; use a soft Arabic face, never tight tracking
- Use for: clinics, therapy and wellness brands
