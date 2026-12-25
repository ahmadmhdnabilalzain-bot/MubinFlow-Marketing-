# Study set: art-led sites

Verified: 2026-12-15

Seven sites whose motion rides on made pictures, loops and
photographs. Part of the [study set](study-set.md); read the
grade rule there first. Technique only; never copy a site's code,
design or assets.

### Family (https://family.co)
- Kind: art-led
- What it does: A wallet app page opens on a cream field where cartoon
  vector figures and coins rise in and then keep drifting. Below, it
  scrolls through feature blocks and phone screens that play as short
  recordings. The visitor mostly scrolls and reads; little is clickable.
- Art it relies on: bespoke illustration (about ten emoji-style
  characters, repeated in three loops of the same set); screen
  recordings as film (four video files seen); custom brand typefaces.
- Technique and our nearest recipe: Next.js page, no canvas and no
  video tag in the first HTML, six keyframe sets, no animation or
  smooth-scroll library seen in the markup; motion is CSS drift on
  stacked PNG characters, with product demos as looping video. Nearest:
  [Motion choreography](layout-motion.md), [Micro](cap-micro.md),
  [Type signatures](layout-type-signature.md),
  [Video-led pages](../../frameworks/video-led-pages.md).
- To match it, our agent needs: a consistent illustration set (generate
  one set and select one style, or use the client's own); transparent PNG
  cut-outs from a picture model; CSS drift and entrance keyframes with
  reduced-motion off-switch; muted looping screen recordings with
  posters; phone and right-to-left checks.
- Grade: weekend, if the characters come from a generated, consistent
  set; the code is plain CSS, but the set itself is the cost.
- Source: [S41101]

### Money in Check (https://moneyincheck.org)
- Kind: art-led
- What it does: A book site for one novel. The first screen is a
  cover: green serif title on ledger-paper, a knight wrapped in a
  rolled banknote, chess moves pencilled as margin notes, a drawn
  scroll cue. Scrolling moves through story, author, formats, sign-up.
- Art it relies on: illustration and photographic cut-outs (knight,
  banknote, coin, horse); short film loops (loading, doodle, horse,
  footer); editorial serif and handwritten typefaces.
- Technique and our nearest recipe: Single-page app, small script
  bundle (about 87 KB), one canvas string and a smooth-scroll library
  named in the code; four mp4 loops and webp stills; three CSS
  keyframes only (sign-up form). Rendered look, loop content and
  scroll behaviour were not checked in a browser. Nearest:
  [Scroll sequences](cap-scrollseq.md), [Imagery](cap-imagery.md),
  [Type signatures](layout-type-signature.md),
  [Video-led pages](../../frameworks/video-led-pages.md).
- To match it, our agent needs: one strong object metaphor and a
  matching illustrated or photographed object set; hand-drawn doodle
  loops (generated, or the client's own); graded stills via the imagery
  recipe; a serif plus handwriting font pair with licences; poster
  fallbacks for every loop; reduced-motion and phone checks.
- Grade: agency-scale; the weight is bespoke art direction and
  hand-made doodle films we cannot generate to that standard.
- Source: [S41102]

### Marble (https://withmarble.com)
- Kind: art-led
- What it does: A kids' learning app page. The wordmark sits over a
  looping modelled island scene, then the page turns editorial on cream
  paper with serif type. Visitors scroll through steps, try a small
  "what happened in the session" demo, and follow a child's path.
- Art it relies on: authored 3D, rendered to film (a looping island
  hero video); character illustration (six figures plus team cards);
  product film (six tablet recordings); photography-free otherwise.
- Technique and our nearest recipe: Static page with inline script,
  no WebGL words found. Hero is a muted looping video; six more videos
  lazy-load on demand. About 47 CSS keyframe sets (bubbles, clouds,
  idle bobs), many webp images, observer-driven reveals (17 uses), one
  canvas element (purpose not checked). Nearest:
  [GPU studio](gpu-studio.md) for the render,
  [3D poster fallback](3d-poster-fallback.md),
  [Video-led pages](../../frameworks/video-led-pages.md),
  [Micro](cap-micro.md), [Motion choreography](layout-motion.md).
- To match it, our agent needs: a hero diorama as a short seamless
  loop (generated film, or renders of supplied models); character art;
  lazy-loaded muted recordings with posters; CSS idle loops;
  a small interactive demo built in plain JS; weight and phone checks.
- Grade: weekend, for the page with a rendered-loop hero (the article
  says copy-paste to a weekend); agency-scale if the characters and
  world must be authored from scratch.
- Source: [S41103]

### Hilos (https://hilos.sh)
- Kind: art-led
- What it does: A chat product page. A crowd of small drawn animals
  fills the background behind one calm card; the page text says they
  react to hover or tap, but that behaviour was not checked. Below it
  reads as a normal product page: how it works, features, questions.
- Art it relies on: illustration (27 animal portrait SVG files seen,
  more in the crowd) and one background video file; type and layout
  are plain.
- Technique and our nearest recipe: Next.js page, no canvas, no
  keyframes in the HTML; 53 images, 20 inline svg, one hidden video
  tag (opacity 0 until ready). Crowd layout and hover response likely
  run in script; not checked. Nearest:
  [DOM-to-GL](cap-domgl.md), [Physics](cap-physics.md),
  [Micro](cap-micro.md), [Imagery](cap-imagery.md).
- To match it, our agent needs: a set of 20 to 30 consistent
  vector animal portraits (made by a picture model, kept as pictures);
  a crowd layout that thins on phones; hover and tap response with a
  touch fallback; a calm foreground card; frame-rate and weight checks.
- Grade: weekend, if the portrait set can be generated and cleaned; the
  interaction is small, but a unified set is the real cost.
- Source: [S41104]

### Format (https://useformat.ai/podcasts)
- Kind: art-led
- What it does: A waitlist page for a podcast product. Colour-graded
  video loops sit behind the hero and two later bands, muted and
  endless. Small vinyl-style vector discs add colour; scrolling reveals
  the copy over the moving colour.
- Art it relies on: film (3 short muted mp4 loops, one reused with a
  blend-mode overlay), illustration (3 flat vector discs, 3 how-it-works
  pictures) and a product screen image.
- Technique and our nearest recipe: plain video elements that cover
  their box, autoplay, muted, looped, inline on phones; one layer uses
  a blend mode. No canvas, no WebGL seen. Nearest:
  [video-led pages](../../frameworks/video-led-pages.md),
  [generated pictures](gpu-studio.md),
  [imagery](cap-imagery.md).
- To match it, our agent needs: 3 to 4 graded loops of 6 to 10 seconds
  (generated video, graded to one palette); poster frame per loop;
  compressed mp4 under the page weight budget; a fallback still for
  reduced motion and slow links; text contrast check over every frame.
- Grade: weekend, because it is only looped video and
  generated clips graded to one palette cover it.
- Source: [S41105]

### Paul Kalkbrenner (https://www.paulkalkbrenner.net)
- Kind: art-led
- What it does: A white opening screen with the artist's name in huge
  type and a small photograph sitting inside the wordmark. A loader
  runs first. Then a sound toggle, a now-playing line and release
  covers appear; moving between pages uses a transition.
- Art it relies on: photography (black-and-white portraits and album
  art in avif), a wordmark and logo drawn as vector, music for the
  sound toggle (audio file not checked).
- Technique and our nearest recipe: built in a hosted site builder
  with a timeline-and-scroll animation kit, smooth-scroll and a
  page-transition library (all loaded as scripts); no canvas or video
  seen. Nearest:
  [transitions](cap-transitions.md),
  [kinetic type](cap-kinetic.md),
  [motion choreography](layout-motion.md),
  [web audio](../m13/web-audio.md).
- To match it, our agent needs: a licensed photo set, cropped to a tiny
  inline frame and a full frame; a type-led intro sequence; a sound
  toggle that is off by default; reduced-motion version; phone check.
- Grade: weekend, because the intro is type, a still and a transition
  that our recipes hold; the photographs must come from the client or
  be generated.
- Source: [S41106]

### Agent Card (https://www.agentcard.sh)
- Kind: art-led
- What it does: A deep blue hero on the live page (it redirects to
  agentcard.com). When we captured it the hero was a field of floating
  glossy 3D objects (cards, laptops, coins, phones) behind a big
  headline. The article describes an older hero: a suited man whose
  eyes follow the cursor; we did not see that version.
- Art it relies on: authored 3D (rendered object set, now live),
  photography (the gaze portrait, per the article), procedural shader
  (11 canvases in the page; purpose of each not checked).
- Technique and our nearest recipe: a React app with many canvas
  layers, including a loader and a full-page "universe" canvas, plus
  CSS for window-bar and keycap details. Pointer listeners are in the
  bundle. Gaze method for the old hero is not checked. Nearest:
  [shaders](cap-shaders.md),
  [DOM and GL](cap-domgl.md),
  [3D showcase](3d-showcase-patterns.md),
  [poster fallback](3d-poster-fallback.md).
- To match it, our agent needs: for the gaze effect, one portrait plus
  an eye-region cut-out or a few pre-rendered gaze frames, switched by
  pointer angle; for the object field, a set of generated pictures of
  objects, or renders of supplied models, drawn on a canvas; a still
  fallback; touch and reduced-motion handling.
- Grade: agency-scale, because the current hero depends on an authored
  3D object set; the older gaze portrait alone would be weekend.
- Source: [S41107]
