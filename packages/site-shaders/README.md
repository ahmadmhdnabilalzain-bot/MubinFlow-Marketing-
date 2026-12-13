# site-shaders

Shader backgrounds for client sites: three presets (grain, mesh
gradient, soft noise) that take brand-kit colours.

## What it does

- `buildPreset(name, hexes)`: a WebGL1 fragment shader plus the
  colours, two to six hex values from the brand kit.
- `choose(hints)`: decides `shader` or `static`. Static wins when WebGL
  is missing, `prefers-reduced-motion` is set, or a low-power hint is
  present (save-data, 2 GB memory or less, 2 cores or fewer).
- `cssGradient(hexes)`: the still stand-in, in the same colours.
- `FrameBudget`: stops drawing while the tab is hidden, and trips when
  too many frames in a window run long, so the page falls back to the
  still picture.
- `mount(el, options)`: wires the above into a page.
- `renderFrame(name, hexes)`: one frame in headless Chromium (software
  WebGL), used by the test and to make a static fallback picture.
  Returns null where no Chromium is found.

## Source and licence

The presets are written for this package. The method (a full-screen
fragment shader fed brand colours) follows the open work in
paper-design/shaders, whose LICENSE is Apache-2.0 (version 0.0.84
checked). No code from it is copied and it is not a dependency.
Attribution to Paper Shaders is not needed by that licence's NOTICE for
this package; if code is ever ported, keep that NOTICE here.

## Limits

The fallback decision uses hints the browser volunteers; they can be
wrong. The frame budget is a guard, not a performance guarantee.
