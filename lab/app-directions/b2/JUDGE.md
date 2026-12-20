# Judge: the vision, clause by clause

Each clause: where it is met, then the gap.

- Smooth 3D UI motion graphics.
  Met: a WebGL scene plus CSS 3D slabs, all on one spring clock.
  Gap: the motion is authored, not path-traced.
- Translucent frosted glass dashboard.
  Met: `.glass` with a 30px backdrop blur, multi-layer radial light, a
  0.5px rim and a top specular line.
  Gap: the blur is CSS, not refracted.
- Floating in dark space.
  Met: an ink backdrop shader with a warm rim light low, sparse dust and
  a vignette.
- Glowing holographic data rings.
  Met: a ring shader with a thin line, halo, tick ring, gold done arc
  and a glowing node.
  Gap: no true bloom pass; the halo is shaded.
- Smoothly rotating.
  Met: the glint and the tick ring rotate in the shader. The done arc
  stays put so it can be read. Reduced motion stills it.
- Expanding.
  Met: each ring springs outward on any state change.
- Subtle camera push-in.
  Met: camera z 7.9 to 7.0 on every route change.
- Iridescent light gliding across metallic edges.
  Met: a slate, paper and yellow glint sweeps each glass top edge on
  entry, and runs along the rings.
  Gap: the edges are glass rims, not metal bezels.
- 60 fps.
  Met in design: springs and render share one tick, and the pixel ratio
  steps down under load.
  Gap: measured only on software GL (48 fps mean, 4x throttle). A phone
  trace is still owed. See `perf/summary.md`.
- Ultra-clean big tech product reveal.
  Met: one display line per view, hairlines, three text steps.
- Octane render.
  Not claimed. Real-time shaders approximate the look.

Against the owner's mock-ups: the same dark glass, amber rim light low,
thin light type, gold track and node, wide glass pill, status pill,
"Jump to" cards, glass pill language switch, gold avatar and floating
glass tab bar with a gold dot. This build adds live rings tied to state,
a camera push-in, edge light, and the five concepts as slabs in depth.
