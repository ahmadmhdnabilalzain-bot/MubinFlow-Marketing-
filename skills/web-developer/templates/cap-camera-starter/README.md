# Camera path starter

A scroll-scrubbed camera in Theatre.js over a lit set of real glTF
objects: eased holds, focus pulls, a light and backdrop change per
chapter, a portrait framer that keeps the empty band under the copy
under a third of the screen, and page chrome (grain, entrance, large
blended type, cursor, magnetic links). Recipe: library/craft/
cap-camera.md. No GSAP.

- Chapters live in `src/rig/chapters.js`; `author.mjs` turns them into
  `public/state/camera.json` (run it after editing the table).
- Swap the objects in `src/rig/objects.js` (`SET`) and the matching
  `subject` names in the chapters. The four CC0 Poly Haven models and
  the CC0 studio HDRI are in `public/` for a first run; licences in
  `public/LICENCE.txt`.
- Replace the placeholder copy with the client's words.
- Reduced motion: pin chapter 1 (done). Add rendered stills per
  chapter and fill `.stills` for the full still-per-chapter version.
- About 6.7 MB of assets; the code is under 40 KB.
