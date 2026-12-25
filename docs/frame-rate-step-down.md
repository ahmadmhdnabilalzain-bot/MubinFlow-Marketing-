# Effects that do not ask the governor to shrink them

When a device gives under 30 frames a second, the governor
(`tools/lib/governor.mjs`) asks effects to draw less. The files below
do not take that ask themselves. The delivery check still measures
every page they are on, and refuses one that stays under 30.
`tools/step-down.test.mjs` keeps this list complete.

## No pixels to shed

They move, fade or time page elements, or only schedule work for another
effect.

- `packages/scene-events/src/dom.ts`
- `packages/site-runtime/src/fx/bg-liquid/live.ts`
- `packages/site-runtime/src/fx/gallery-fx/masonry.ts`
- `packages/site-runtime/src/fx/gallery-fx/panels.ts`
- `packages/site-runtime/src/fx/lanyard/index.ts`
- `packages/site-runtime/src/fx/live-cursors/mount.ts`
- `packages/site-runtime/src/fx/micro-tactile/hold.ts`
- `packages/site-runtime/src/fx/micro-tactile/squish.ts`
- `packages/site-runtime/src/fx/site-utils/hide.ts`
- `packages/site-runtime/src/fx/site-utils/progress.ts`
- `packages/site-runtime/src/fx/text-cycle/clock.ts`
- `packages/site-runtime/src/gpu/loop.ts`
- `packages/site-runtime/src/interact/budget.ts`
- `packages/site-runtime/src/scroll/clip-reveal.ts`
- `packages/site-runtime/src/scroll/counter.ts`
- `packages/site-runtime/src/scroll/frame.ts`
- `packages/site-runtime/src/scroll/hscroll.ts`
- `packages/site-runtime/src/web-b/audio/cues.ts`
- `packages/site-runtime/src/web-b/loader/index.ts`
- `packages/ui-library/src/components/numbers.tsx`
- `tools/lib/web-runtime/section/stats.ts`
- `tools/lib/web-runtime/stage/drive.ts`

## Short bursts or small 2D drawings

A burst or a small line drawing; its size is set when it starts.

- `packages/site-runtime/src/fx/globe/globe.ts`
- `packages/site-runtime/src/fx/micro-tactile/confetti.ts`
- `packages/site-runtime/src/gpu/field.ts`

## Size set when mounted or when the box changes

The canvas is sized at mount and by its own size observer, which a step down
does not fire.

- `packages/site-runtime/src/hero-scene.ts`
- `packages/site-runtime/src/scenes/mount.ts`
- `packages/site-runtime/src/shader-bg.ts`
- `packages/site-runtime/src/shaders/pass.ts`
- `packages/site-runtime/src/web-b/fluid/index.ts`
- `packages/site-runtime/src/web-b/strands/index.ts`
- `packages/site-shaders/src/runtime.ts`

## A ladder of its own

It lowers its own pixel ratio and steps from its own frame timings.

- `packages/site-runtime/src/web-b/portal/index.ts`

## Through the window resize the governor sends

Its size budget reads the share when the window reports a resize.

- `packages/depth-relight/src/mount.ts`
