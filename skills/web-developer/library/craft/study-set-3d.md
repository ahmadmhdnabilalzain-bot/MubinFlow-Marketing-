# Study set: shader, 3D, sound and engine sites

Verified: 2026-12-15

**Objects are never drawn in code.** A thing a visitor would name
is a generated picture or film, the client's own picture, or a 3D model
that is generated, scanned or supplied. Ask the picture seat for it.
Where this study names the Blender starter, read "a supplied, scanned
or generated model".

Eight sites: one procedural shader, four built on authored 3D
and sound, three on custom engines. Part of the [study set](study-set.md);
read the grade rule there first. Technique only; never copy a
site's code, design or assets.

### Stripe (https://stripe.com)
- Kind: procedural shader
- What it does: A slow ribbon of orange, pink and violet drifts
  behind the headline on white. A live figure for the share of
  world GDP ticks beside it. The headline is layered so the
  colour passes between two copies of the text.
- Art it relies on: procedural shader (the ribbon); static
  images as the fallback (webp wave in desktop, tablet and
  phone sizes); no photography or film in the hero.
- Technique and our nearest recipe: A WebGL hero drawn on a
  canvas, with a capability check; the page's own messages show
  WebGL is switched off on phones and on weak devices, and the
  fallback image shows instead. The hero canvas itself was not
  seen in the static page (added by script; not checked).
  Nearest: [Custom shaders](cap-shaders.md) (hero backdrop
  pattern), [3D poster fallback](3d-poster-fallback.md),
  [Performance tier](3d-performance-tier.md).
- To match it, our agent needs: the shader starter's backdrop
  pattern tuned to three brand colours; a still render for
  phone and reduced motion; the tier check; grain and dither
  lines; a layered headline test for contrast over the colour.
- Grade: weekend. One fullscreen shader plus a still fallback
  is exactly a recipe and starter we hold.
- Source: [S41114]

### Max Milkin (https://www.maxmilkin.com)
- Kind: authored 3D and sound
- What it does: On our phone capture the first screen is a large
  scanned-looking rock in a sage-green studio with one line of light
  type over it. Counters and numbered labels run through the page and
  the headline letters are doubled for a reveal. A loader is claimed
  by the article; we did not see the spiral.
- Art it relies on: authored 3D (the rock model, lit and textured),
  type (condensed display face, numerals), no sound found.
- Technique and our nearest recipe: a React single-page app whose
  bundle holds a WebGL renderer with custom shader materials and a
  timeline-and-scroll kit with smooth scroll. No separate image or
  video found. Nearest:
  [3D scroll scene](3d-scroll-scene.md),
  [3D materials](3d-materials.md),
  [kinetic type](cap-kinetic.md),
  [layout type signature](layout-type-signature.md).
- To match it, our agent needs: a scanned or modelled hero object as
  glb with baked textures; a studio light set; a poster still; the type
  recipes for counters and split-letter reveals; a performance tier.
- Grade: agency-scale, because the hero is a bespoke 3D object with
  custom shaders; the type and counter work alone would be weekend.
- Source: [S41108]

### Igloo Inc (https://igloo.inc)
- Kind: authored 3D and sound
- What it does: The whole page is one WebGL world: a snowfield with a
  glowing block igloo, mist, falling particles and tiny technical
  labels. The visitor scrolls to move the camera through scenes and
  can switch sound on.
- Art it relies on: authored 3D (igloo, mountains, ground, shattered
  ring, smoke trails, logo and mascot meshes), procedural shader (snow,
  fog, frost and noise textures), sound (about a dozen .ogg cues plus
  a music bed: beeps, click, enter and leave project, manifesto).
- Technique and our nearest recipe: Seen loading: over 20 Draco
  meshes, 15+ KTX2 textures (3D volume and noise textures too), a
  composer for post effects, a tween library on scroll, text drawn as
  a font data texture, and Web Audio cues. Nearest:
  [scroll scene](3d-scroll-scene.md), [post effects](3d-postprocessing.md),
  [glTF assets](3d-gltf-assets.md), [shaders](cap-shaders.md),
  [web audio](../m13/web-audio.md).
- To match it, our agent needs: a modelled hero object and landscape
  as real glb made in the Blender starter (cap-blender-model.md,
  templates/blender-products-starter) or supplied; baked noise and
  volume textures; the scroll recipe; bloom and fog from the post
  recipe; cues by Web Audio synthesis or from the sound designer; a
  poster fallback ([poster](3d-poster-fallback.md)) and a tier check
  ([tier](3d-performance-tier.md)).
- Grade: agency-scale. The modelled terrain, volume effects and scored
  sound need a 3D artist and a sound designer, not generated pictures.
- Source: [S41115]

### Scale & Form (https://scfo.de)
- Kind: authored 3D and sound
- What it does: A dark studio page, in German and English, that swaps
  whole scenes on scroll, arrow keys or W and S, with a side index of
  sections. A large modelled knight and a logo model sit in a lit 3D
  stage behind the text.
- Art it relies on: authored 3D (a knight and a logo as glb files),
  HDR sky lighting (about ten small environment maps in the code),
  bloom. Sound: some audio code is present; not checked what plays.
- Technique and our nearest recipe: React with a three-fiber stage,
  Draco-packed glb, bloom, smooth scroll and a scene counter that
  locks wheel input while a change runs. The page itself skips 3D on
  software renderers, so it showed text only here. Nearest:
  [scroll scene](3d-scroll-scene.md), [glTF](3d-gltf-assets.md),
  [materials](3d-materials.md), [studio look](3d-studio-look.md),
  [fallbacks](../../frameworks/scene-fallbacks-and-rtl.md).
- To match it, our agent needs: one hero model (glb) from the Blender
  starter or supplied, a studio lighting set with an HDR map, the
  scene-swap logic with keyboard and reduced-motion paths, a poster
  fallback, and the rtl and language checks in the fallbacks file.
- Grade: agency-scale. The knight is a sculpted, rigged-quality model
  that we cannot generate; a plain logo scene would be weekend.
- Source: [S41116]

### Connected Earth (https://www.connected.earth)
- Kind: authored 3D and sound
- What it does: A field-recording archive. A particle globe sits above
  a list of places, and a small radio player offers Broadcast (real
  clips) and Ambient (clips blended into a soundscape). Visitors can
  browse by theme, play, and add a recording of their own.
- Art it relies on: sound (about twenty field-recording mp3 files of
  1 to 2 MB each: nature, ambience, industry), procedural shader and
  points (the globe, a 608 pixel canvas). No authored mesh seen.
- Technique and our nearest recipe: Three.js points on a canvas, a Web
  Audio graph (buffer sources, gain, filters) for blending, a
  recorder for uploads, a hosted back end for the clip list. Nearest:
  [web audio](../m13/web-audio.md), [GPU field](cap-gpgpu-field.md),
  [shaders](cap-shaders.md), [a11y](cap-a11y.md).
- To match it, our agent needs: supplied recordings (real, licensed)
  or synthesised beds from the Web Audio recipe; a points globe from
  the field recipe; a play control that starts only after a tap; a
  captions-style text for each clip; and the contribution form left
  out unless the owner funds a back end and moderation.
- Grade: weekend. The globe and the blended ambient bed are within
  recipes we hold; the live archive and uploads are extra scope.
- Source: [S41117]

### Active Theory (https://activetheory.net)
- Kind: custom engine
- What it does: A studio showcase where the page is the demo: an
  interactive 3D scene with project films, driven by their own
  framework. It refused to start in our headless software browser,
  so the scene itself was not seen.
- Art it relies on: authored 3D and film (a project list with many mp4
  case-study clips), procedural shader, sound (audio context code
  present). Specifics of the scene: not checked.
- Technique and our nearest recipe: A single 1.8 MB script holds an
  in-house engine named Hydra (its own WebGL 1 and 2 layer, KTX2
  textures, worker threads, audio). Content comes from a hosted
  project list. No library stack can be matched from the outside.
  Nearest: [engine choice](../w1/3d-engine-choice.md),
  [scroll scene](3d-scroll-scene.md), [DOM and GL](cap-domgl.md).
- To match it, our agent needs: nothing to copy; it should instead
  choose the open stack in engine choice, supplied project films, and
  an unsupported-device page that still shows the work as video.
- Grade: agency-scale. A bespoke engine plus a team of 3D artists and
  sound designers is beyond what the agent can generate.
- Source: [S41118]

### Bruno Simon (https://bruno-simon.com)
- Kind: custom engine
- What it does: A drivable toy-world portfolio. The visitor steers a
  truck with keys, touch or a pad, knocks things over, jumps, honks and
  reads his work at stops. There is a map, a mute key, quality options
  and achievements.
- Art it relies on: authored 3D (about 25 small glb files: vehicle,
  terrain, trees, fences, benches, crates, lanterns), baked textures
  (KTX2), sound (engine, reveal and ambient mp3), procedural shader.
- Technique and our nearest recipe: Three.js with its node shader
  language, Rapier physics, Howler sound, Draco and Basis packed
  assets, a server for shared messages. Models are tiny (2 to 48 KB
  each). Seen here: loading screen only; the truck was not reached.
  Nearest: [physics](cap-physics.md),
  [physics on the web](../m13/physics-on-the-web.md),
  [glTF](3d-gltf-assets.md), [compression](../w1/3d-compression-2026.md),
  [web audio](../m13/web-audio.md), [tier](3d-performance-tier.md).
- To match it, our agent needs: a set of low-poly glb props made in the
  Blender starter, physics proxies, a vehicle controller (no recipe
  yet), key, touch and pad input, audio cues, a quality switch and a
  non-drivable fallback page.
- Grade: agency-scale. The vehicle feel and a whole modelled world are
  months of tuning by one expert; the agent cannot ship that.
- Source: [S41119]

### Trionn (https://trionn.com)
- Kind: custom engine
- What it does: A studio showreel on a dark page. A huge faceted 3D
  structure turns behind the intro, giant words run across, and
  sections reveal on scroll to a horizontal work carousel and a
  call to action. A sound toggle sits in the header.
- Art it relies on: authored 3D (the hero structure), film (mp4
  clips for team, awards, services), photography and illustration in
  cards, sound (glass shatter, spark, hover beep, whoosh, thunder).
- Technique and our nearest recipe: Next.js, Three.js with custom
  shader materials, a second small GL library, smooth scroll and
  scroll triggers, several canvases, Web Audio cues. The big drawn
  set piece at the end was not confirmed: the last screen seen was
  the work carousel and a call to action. Nearest:
  [scroll scene](3d-scroll-scene.md), [shaders](cap-shaders.md),
  [transitions](cap-transitions.md), [kinetic type](cap-kinetic.md),
  [web audio](../m13/web-audio.md).
- To match it, our agent needs: a hero glb from the Blender starter
  or supplied, short clips as video loops, bespoke card art, cues
  from synthesis or the sound designer, a mute-first default and the
  scroll recipe with a reduced-motion path.
- Grade: agency-scale. Bespoke 3D, art-directed film and cards, and
  tuned shaders across many sections are studio work.
- Source: [S41120]
