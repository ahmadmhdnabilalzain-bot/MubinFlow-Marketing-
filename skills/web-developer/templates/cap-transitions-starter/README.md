# Persistent world starter

A three-page site where one 3D scene never reloads: a page change moves
the camera to the next station while the headline words rise out and in.
Built with Vite, three.js, Taxi, Motion and Lenis. No GSAP.

Edit `src/config.js` for pages, colours and which model stands at each
station (a folder in `public/models` holding `<name>.gltf`). Pages are
plain HTML with a `data-taxi` wrapper; the canvas and header sit outside
it. The recipe is `library/craft/cap-transitions.md`.
