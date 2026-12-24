# Shader hero starter

A full-screen animated colour field behind the first screen of a page.
Teal, coral and sand drift like silk, react to the pointer and to
scroll, and carry film grain so the dark areas never band. The page
around it is a ready headline block, one button and two statements that
reveal as you scroll. Recipe: `library/craft/cap-shaders.md`.
This field is a ground, not the depth of a brand website (`LEDGER.md` 5bb):
such a site also carries live 3D, film or 3D made in advance.

## Seed and build

With `site_workspace`: act `seed` this folder into the project, then `install`,
`build` and `preview`. Check the result with `site_check` (every width of the
list: 320, 390, 768, 1024, 1440, 1920 px and a phone held sideways) and look at
it with `site_look`. The preview must show the moving field, not the still
poster; the poster appears only when motion is reduced or the device has no
usable graphics.

## What to edit

- Copy: `index.html`. Replace the studio name, the English headline,
  its Arabic counterpart, the sentence, the button and the two
  statements with the client's real words. Keep one button.
- Brand colour: `src/lib/palette.js` holds the six colours the shader
  reads; `src/style.css` holds the same six as CSS variables. Change
  both together. Keep one dark ground, one accent that carries the
  action, and one light colour for type.
- Shape of the field: the ramp in `src/glsl/hero.frag` decides which
  colour appears at which height. Reorder the stops, not the noise.
- Posters: `public/posters/hero-desktop.jpg` and `hero-phone.jpg` must
  be re-captured with `web_capture` after any colour change. Capture
  with the copy hidden (add `?bare=1` to the address), at 1600x1000 and
  390x844 at 2x, so no words are baked into the image.

## Budgets

- Desktop: five noise layers, device pixel ratio up to 2, never more
  than 2560x1440 pixels drawn.
- Phone and weak devices: three noise layers, ratio up to 1.5.
- Reduced motion, software graphics or no WebGL2: the poster only, no
  canvas, and all text visible at once.
- Posters: about 80 KB desktop and 55 KB phone. Keep each under 150 KB.
- Drawing pauses when the tab is hidden or the field is off screen.
- Motion uses transform, opacity and clip-path only.

## Keep

The type must stay readable over the field: keep the soft darkening
under the copy block, and check the headline at 375 and 1440.
Licences for the noise code are in `licence.md`.
