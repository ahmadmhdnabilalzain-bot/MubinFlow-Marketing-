# Physics and touch starter

Copy, edit the text and surfaces, build. `main.js` gives magnetic
buttons, a mouse-only cursor and cards that fall into their grid slots.
`pile-example.js` is the Rapier pile (drag, throw, sleep); it needs a
glTF model at the path it loads and an HDRI, which you supply.
Dependencies: three, @dimforge/rapier3d-compat, vite. No GSAP.
Recipe: `library/craft/cap-physics.md`.

`pile-example.js` expects this markup: `canvas#c`, `button#shake`,
`picture#poster` (hidden poster for no-GL devices) and a `.copy` block
with one `p`. Add it to a second page, or adapt the ids.
