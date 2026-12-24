# No picture or background drawn in code (unit W-CODE-BACKGROUNDS)

The owner's rule (5bc, 5bd): code never draws the picture. It may light,
bend, grade or move a real, generated or supplied picture, film or model,
set lettering, a flat or two-colour ground, a small one-colour menu icon,
or bars and lines of real figures. Live 3D of supplied or properly
modelled objects stays.

In its place, always one of: a generated picture or film from the
client's own idea, the client's real material, or a plain ground. The
design seat's choice is `picture` or `none`.

## Roads

- Design choice `shader-light`, `env-scene`. Draws: light, landscape. Verdict:
  refused. Instead: `picture`, `none`.
- `env-scene` block and `layer-stack` scene layers. Draws: worlds. Verdict:
  refused. Instead: picture or film.
- Shader blocks: aurora, extra, fabric, light, lines, particles, pattern.
  Draws: backgrounds. Verdict: refused. Instead: picture, film, plain.
- Shader blocks: sky, solid, vortex, water, waves. Draws: scenes, liquid.
  Verdict: refused. Instead: picture or film.
- `shader-ripples`. Draws: light on water. Verdict: refused without a picture
  under it. Instead: real picture.
- `shader-author-loop`, `embed-target`. Draws: any shader. Verdict: refused.
  Instead: a shader over a picture.
- `scene-sequence`, and the client's video export of a shader scene. Draws:
  filmed scenes. Verdict: refused. Instead: generated film.
- `bg-liquid`, `bg-retro`, `fluid-ink`, `electric`. Draws: liquid, grids,
  bolts. Verdict: refused. Instead: picture, plain.
- `fx-piece` beams, mesh, noise, grain, glow. Draws: fields. Verdict: refused.
  Instead: picture.
- `fx-piece` blob, glass, sculpt, orb, star. Draws: solids. Verdict: refused.
  Instead: 3D model.
- `fx-piece` tunnel, helix, tilt. Draws: moves pictures. Verdict: allowed with
  pictures.
- `atmos-hero` ribbons. Draws: smoke. Verdict: refused; fog over a model
  stays. Instead: 3D model.
- Liquid, smoke, cloth and drawn-thing cursors. Draws: liquid, creatures.
  Verdict: refused. Instead: type and dot cursors.
- `particle-form`. Draws: a symbol or word from particles. Verdict: refused.
  Instead: lettering.
- Solid, globe, lanyard, hair and mock-up blocks. Draws: objects. Verdict:
  refused. Instead: photo, film, model.
- CSS mesh, conic and repeating gradients. Draws: patterns. Verdict: refused.
  Instead: one plain ground.
- A shader that takes no picture, film or model. Draws: the picture. Verdict:
  refused by what it reads. Instead: sample an input.
- `cap-shaders-starter` template. Draws: shader hero. Verdict: removed.

## Closed by the lead's second ruling

- `particle-form` (words too), `glow-surfaces`, `glow`, `particles`,
  `physics2d`: refused.
- `text-gl` mode `assemble` (words made of points): refused.
- Cursors stardust, particle-web, ascii-field, swirl, pixel-trail,
  click-burst, dot-grid-warp: refused.
- Distort trails, stylise-picture, ripples and liquid-glass cursors: kept
  only over an `<img>` of a file of the order.
- Library and editor: grain, mesh, noise and beams are not listed and are
  refused by name; every listed effect shows the order's pictures.
- Dot, grid, line, check and tile surfaces: removed from the UI elements
  (13 ids). Style systems name no texture or backdrop.
- `tools/texture-pack.mjs`: the command line makes no pack.
- Starters: `cap-gpgpu-starter` is refused at the seed; the drawn line and
  tick canvases are gone from `cap-aiux-starter` and `micro-starter`, whose
  grounds are plain.
- Blender liquid and city pages: simulated or built by script is for study
  and camera tests, never a client picture.
- Software study: the real product or a film of it, no drawn mechanism
  (`--mend`, no paid call).

Later rulings: the dot-trail cursor and the ring, band, zigzag and spot
surfaces are refused; shockwave and the vignette only over a real picture.

The finished page is checked: `assembledFaults` runs the same list. The
design pass, which looks at the built pages, is told that a picture drawn
by code is a fault by what it looks like.

## Social design kit

No drawn mark: the six overlay layers, the mirror family, doodles, tape,
rings, waves, grids, crop marks, stripes, grain, bubble tails, object icons
and the carried carousel line are gone. A carousel "walk" is one system of
full pictures. Ready-made families are never a client's (4tj). Kept:
straight rules and frames, rounded picture masks, plates that hold words,
arrow, swipe, phone and web signs. Samples:
`code-backgrounds-proof/social/families.jpg`.

## Web blocks and guides

- Refused and marked: `loader-intro`, the loader pieces, orb, thinking and
  assistant pill, `nav-fx` gooey, `live-cursors` (no relay on a built
  site). `fx-piece` and `shader-ripples` say they need a picture.
- The stock Rive character is not offered; a client's own file plays.
- Guides: the physics grid is uneven, a device is a supplied or generated
  model, no wire sphere, no drawn pattern or calendar ground, no money cap
  before launch, the language is asked of the client.

Declined: `scroll-hscroll` (native scroll, nothing captured); lettering set
in code; one-colour service icons; button press and progress feedback.

Open for a ruling: the site starters still lay a grain texture over their
grounds.

## Tests that fail when it is broken

- `tools/owner-noes-backgrounds.test.mjs`, `owner-noes-drawn.test.mjs`
- `tools/no-drawn-objects.test.mjs`, `no-drawn-pieces.test.mjs`
- `tools/code-backgrounds-lines.test.mjs` (no page offers it again)
- `tools/web-shader-pointer.test.mjs`, `web-bake-gen.test.mjs`
- `tools/owner-noes-over-picture.test.mjs`, `texture-pack.test.mjs`
- `tools/no-drawn-guides.test.mjs`, social-templates `drawn.test.ts`
- in packages: `refused-backgrounds`, `review-offered`, `drawn-surfaces`,
  `style-systems`, `starters`, `starter-look`

## Live proof

`node --import tsx tools/live/code-backgrounds-proof.mjs <dir>`: the real
website build of a stand-in order, no paid call. Files in
`code-backgrounds-proof/`: `run.log`, first screen and whole hero at 1440
and on a phone. The design seat asked for `shader-light`, was refused,
and the build finished with a real product screen on a plain ground. One
stand-in page is answered with a different first section, as noted in the
script. Screens were looked at.

The three live scripts that build a shader page were run after the change:
`code-backgrounds-proof/live-scripts.log`.

## Knowledge pages corrected

- motion-design/tool-canvas-svg-webgl.md. Said: full-screen shader background,
  with code. Now: shaders bend or join real pictures; a ground is plain.
- motion-design/catalogue/canvas-and-3d-1.md. Said: particle field recipe with
  code. Now: not used; recipe removed.
- motion-design/catalogue/canvas-and-3d-2.md. Said: noise gradient background
  with code. Now: not used; recipe removed.
- motion-design/catalogue/choosing.md, index.md, vendor-reads.md. Said:
  background shader, particle backgrounds. Now: shader over a picture only.
- web-library/SKILL.md and open-3d-*.md, open-motion-reveal.md. Said:
  technique `shader-background`, shader scenes to copy. Now: study of layout,
  light and timing; ours uses a real or generated picture, film or model.
- web-library/webflow-effects.md. Said: background effects. Now: same study
  sentence.
- web-developer/library/craft (3d-studio-look, cap-gpgpu, cap-layoutsys,
  cap-shaders, index, study-set-3d). Said: drawn backgrounds and a starter to
  build from. Now: the same rule; starter gone.
- web-developer/templates/cap-shaders-starter/. Said: a shader hero starter.
  Now: removed.
- taste/library (three study pages). Said: shader grounds admired. Now: study
  only, same sentence.
- web-blocks pages (generated). Said: liquid and light backgrounds offered.
  Now: listed as not on client pages.

- motion-design/code-or-generation.md. Said: what code may draw. Now: also
  the three things that stand in place of a drawn picture or background.
