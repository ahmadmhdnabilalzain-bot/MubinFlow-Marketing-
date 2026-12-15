# Particle morph starter

Tens of thousands of points that morph between shapes, driven by curl
noise and a pointer. Vite and three.js; no GSAP.

- Edit the shapes and the word in `src/main.js`.
- Recolour with the `colors` option of `makeParticles` (four hex
  values); the default teal and peach is a placeholder, not a brand.
- Tiers: 65,536 points on desktop, 16,384 on phones, a poster image
  where WebGL is missing, a still frame for reduced motion.
- Replace `public/poster.jpg` and `public/poster-phone.jpg` with a
  capture of the finished scene.
- Recipe: `library/craft/cap-gpgpu.md`.
