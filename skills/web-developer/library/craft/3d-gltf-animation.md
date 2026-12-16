# glTF animation clips: play one mixer, stop cleanly

Use when a glTF model carries clips (a door opening, a product
unfolding, a character idle) and the page plays them. The model
pipeline is in [glTF pipeline](../w1/3d-gltf-pipeline.md); R3F
structure is in [R3F patterns](../w1/3d-r3f-patterns.md).

Decision rule: one `AnimationMixer` per model, one clip playing at a
time, started by the visitor or by scroll, never by load. A clip that
only decorates is cut. [judgment]

Verified: 2026-12-16

## Rules

- Load the model once. The mixer plays a clip through `clipAction`,
  and advances with `update(delta)` from the frame loop, delta in
  seconds. [S45515] With drei, `useAnimations` returns the mixer and
  the actions.
- Play one clip at a time and cross-fade between clips; two clips
  moving the same bones fight. [judgment]
- Reduced motion: do not auto-play. Show the rest pose or the last
  frame, and start a clip only on a clear action. [S192]
- Scroll-driven clips set the time from scroll progress instead of
  playing; keep the page readable with the clip at frame zero.
  [judgment]
- Pause the loop when the canvas is off screen; see
  [performance and loading](cap-perf.md).
- On leave: stop the actions, `uncacheClip` and `uncacheAction` the
  ones you will not play again, then dispose the model. [S45515]
- Keep clips short and few: each clip adds bytes to the .glb, and
  the 3D budget in [3D asset rules](../../frameworks/3d-asset-rules.md)
  counts them. [judgment]
- The facts the clip shows (what opens, what it costs) also exist as
  text; the clip is never the only route. [judgment]

## Failure modes

- Clip starts on load and runs while the tab is hidden.
- A second mixer made on every re-render: bones jitter, memory grows.
- A clip left running under reduced motion.
- Clip authored with scale keys that the page's compression removed;
  test the optimised file, not the source.
