# Depth starter

A page with two scenes: a camera that travels through layered plates
(with focus that follows the scroll), and a lit picture whose lamp
follows the pointer. Read `library/craft/cap-depth.md` first.

Seed it with `site_workspace` (act `seed`), then:

1. Make plates with `media_render` (one camera, one pass per depth
   band, transparent above the land except the sky) and a matching
   normal image. Write them to `public/art/` under the names in
   `src/config.js`, or change the names and depths there.
2. Replace the headline and sentence in `index.html` with the
   client's own words. The sample plates are neutral desert renders.
3. `site_workspace` install, then build and preview, then check with
   `site_check` (every width of the list: 320, 390, 768, 1024, 1440, 1920 px and
   a phone held sideways) and look with `site_look`.

Phone: scroll only, no focus blur, smaller textures. Reduced motion:
flat plates, no canvas.
