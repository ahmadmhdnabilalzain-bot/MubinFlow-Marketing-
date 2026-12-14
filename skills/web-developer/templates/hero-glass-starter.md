# Hero starter: a glass letter, big type, a camera that flies

Verified: 2026-12-14

A full-screen first screen for a studio site: one glass letter that
turns toward the pointer, a headline set edge to edge over it, a
hairline navigation bar, and a camera that flies past the letter into a
field of glass fragments as the page scrolls. English and Arabic. The
how and why are in the [hero recipe](../library/craft/cap-layoutsys.md).

## Use it

Seed a workspace with `site_workspace`, write every file below to its
path, then install, build and preview through the same tool. Build with
the relative base set here so the folder runs from any path. Check the
result with `site_check` at eight widths. Make any extra pictures with
`media_make`. The files are split over several pages, each a list of
paths with the exact contents:

- this page: `package.json`, `vite.config.js`, `index.html`
- [light](hero-glass-starter-light.md): `Scene.jsx`, `Backdrop.jsx`,
  `shaders.js`
- [glass](hero-glass-starter-glass.md): `Glyph.jsx`, `glyph.js`,
  `Fragments.jsx`
- [headline](hero-glass-starter-headline.md): `Headline.jsx`,
  `copy.js`, `params.js`
- [bar](hero-glass-starter-bar.md): `Nav.jsx`, `Cursor.jsx`,
  `magnet.js`, `App.jsx`, `main.jsx`
- [motion](hero-glass-starter-motion.md): `clock.js`, `scroll.js`
- [style](hero-glass-starter-style.md): `hero.css`
- [outline](hero-glass-starter-outline.md): `noon.json`

## Change for a client

- `src/copy.js`: every visible word in both languages. Nothing else is
  ever shown. Keep each headline line to one or two short words.
- `src/noon.json`: the letter outline. For another letter take its
  outline from the brand's own font and keep the same file shape.
- `src/hero.css`: the colours at the top. Keep the ground warm and near
  black, never pure black.
- `src/Scene.jsx`: light colours and strength. Keep one warm key and one
  cool rim.

## Rules it already follows

- Exact dependency versions, no GSAP. Scroll uses Lenis; motion is
  transform, opacity and clip only.
- Reduced motion shows one composed frame: no cursor, no veil.
- The canvas pauses when the tab is hidden; pixel ratio is clamped to 2.
- The headline is real text, so screen readers and search read it.
- Arabic letters stay joined: the headline moves by word, not by
  letter, and gets no letter spacing.
- No image files: the light comes from drawn light panels, so the
  folder is text only and loads on any host.

## Do not

- Do not add boxes, cards or rounded rectangles over the canvas.
- Do not show any technical word on the page.
- Do not replace the letter with a sphere, blob or primitive shape.

## Files

`package.json`

```json
{
  "name": "hero-glass-starter",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@fontsource-variable/bricolage-grotesque": "5.2.5",
    "@fontsource-variable/noto-kufi-arabic": "5.2.5",
    "@react-three/drei": "10.0.7",
    "@react-three/fiber": "9.1.2",
    "@react-three/postprocessing": "3.0.4",
    "lenis": "1.3.30",
    "postprocessing": "6.39.6",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "three": "0.187.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "4.3.4",
    "vite": "5.4.11"
  }
}
```

`vite.config.js`

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// The page lives in hero/. Font files are served from node_modules.
export default defineConfig({
    plugins: [react()],
  resolve: {
    alias: {
      '@fonts': resolve('node_modules/@fontsource-variable'),
      '@kufi': resolve('node_modules/@fontsource-variable/noto-kufi-arabic'),
    },
  },
  server: { fs: { allow: [resolve('.')] } },
  base: './',
  build: { outDir: 'dist', emptyOutDir: true },
});
```

`index.html`

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0c0908">
<title>Nakhla</title>
<link rel="stylesheet" href="/src/hero.css">
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

