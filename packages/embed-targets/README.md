# embed-targets

One scene, eight ways to put it on a page. A scene is a WebGL2 fragment
shader, a CSS fallback and some numbers; `embedTarget(target, scene,
options)` returns the file or files for that target. Each file carries
the whole runtime, so nothing is installed and nothing is fetched except
the self-host scene file. Original code; it copies no rival's runtime.

## Targets

- `html`: `name.html`, a div and a script; paste anywhere.
- `react`: `Name.tsx`, a component (`@ts-nocheck`: the runtime is plain
  JS).
- `next`: `Name.tsx`, the same with `"use client"` first; safe on the
  server.
- `vue`: `Name.ts`, `defineComponent` with a render function, no SFC
  compiler.
- `svelte`: `Name.svelte`, the options are props.
- `framer`: `Name.tsx`, a code component with property controls.
- `webflow`: `name.webflow.html`, for an Embed element; the options are
  data attributes.
- `json`: `name.scene.json` and `name.loader.html`; host the scene and
  fetch it.

## Options

`scale` (0.25 to 2, canvas size against its box), `dpi` (1 to 3, ceiling
on device pixels per CSS pixel; default 1.5), `fps` (1 to 120),
`lazyLoad` (default on: the canvas is built when the box first scrolls
into view) and `production` (default on: failures fall back quietly;
off, they warn). A number out of range is an error at build time.

## Runtime behaviour

Draws live only with WebGL2 and no reduced-motion request. Reduced
motion keeps one still frame; no WebGL2 keeps the CSS fallback; off
screen and hidden tabs pause; destroying it removes the canvas and
releases the context. `box.dataset.mfMode` says `waiting`, `shader`,
`still` or `gradient`; `mfFrames` counts frames.

## The size gate

`embedSizeGate()` checks the runtime and every target (built around a
tiny scene) against `RUNTIME_GZIP_BUDGET` (4 KiB gzipped). The runtime is
about 1.6 KiB gzipped. A planted bloat fails it.

## Checks

`pnpm test` runs unit tests and, when Chromium is found, browser tests
that mount every component target for real. `pnpm live` builds each
target and loads it in Chromium; the proof is
`docs/verification/cap-embed-targets.txt`.

Known limits: Next is proved as a client component bundled with React
and rendered on the server with `react-dom/server`, not inside a Next
build; Framer is proved against a stub of its `framer` module; Webflow is
proved as the snippet in a page, not inside the Webflow Designer.
