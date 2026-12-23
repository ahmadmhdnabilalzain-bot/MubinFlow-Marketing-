# Persistent world starter

A three-page site where one 3D scene never reloads: a page change moves
the camera to the next station while the headline words rise out and in.
Built with Vite, three.js and Motion. No GSAP; native scroll.

Edit `src/config.js` for pages, colours and which model stands at each
station (a folder in `public/models` holding `<name>.gltf`). Pages are
plain HTML; a small router in `src/router.js` swaps only `<main>` inside
a View Transition, and the canvas and header sit outside
it. The recipe is `library/craft/cap-transitions.md`.
