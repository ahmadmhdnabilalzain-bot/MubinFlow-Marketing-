# Physics and touch starter

Copy, edit the text and surfaces, build. `main.js` gives magnetic
buttons, a mouse-only cursor and cards that fall into their grid slots
(an uneven grid: keep it so, never rows of equal cards).
`pile-example.js` is the Rapier pile (drag, throw, sleep); it loads
`public/models/stand-in.glb` and an HDRI, which you supply. Put the
supplied model in its place: the build refuses a page holding the
stand-in. No pile wanted: delete the stand-in and `pile-example.js`.
Dependencies: three, @dimforge/rapier3d-compat, vite. No GSAP.
Recipe: `library/craft/cap-physics.md`.

`pile-example.js` expects this markup: `canvas#c`, `button#shake`,
`picture#poster` (hidden poster for no-GL devices) and a `.copy` block
with one `p`. Add it to a second page, or adapt the ids.
