# Imagery starter

A Vite page whose image slots grade generated photographs at runtime
(crop to a focal point, levels, two-colour ramp, halftone, riso
ghosting, grain) in a WebGL shader. No offline tooling.

1. Copy this folder into the project; run `npm install`.
2. Make the photographs with `media_make`; put them in
   `assets/generated/`.
3. Name each in `src/slots.json`: file, look, focus, alt text.
4. Replace the demo copy in `index.html` with the client's own words.
5. Check with `site_check` at every width of the list (320, 390, 768, 1024,
   1440, 1920 px and a phone held sideways).

Looks are rows in `src/looks.js`. Recipe:
`library/craft/cap-imagery.md`. No asset is shipped; `LICENCE.md`
says so.
