# Judge: the vision sentence, clause by clause

1. "Smooth 3D UI motion graphics": a three.js scene runs in real time;
   panel entry, ring expansion and camera use one spring clock.
2. "translucent frosted glass dashboard floating in dark space": the
   panels are `backdrop-filter` glass over a #08080A void, light edge,
   specular top line, no drop shadow.
3. "glowing holographic data rings smoothly rotating and expanding":
   five ring shaders, slate to paper with a yellow edge, rotating
   0.02 to 0.05 rad/s, expanding on every state change.
4. "subtle camera push-in": 420 ms ease-out dolly on each screen
   change; opening a service moves the camera into that orbit.
5. "iridescent light reflections gliding across metallic edges": a
   light band travels along every ring; the core carries a moving
   specular; slate to paper shift with a yellow fresnel edge.
6. "60fps": `perf.cjs` records frame timing; see `perf/summary.md`.
7. "ultra-clean big tech product reveal style": one panel, one lead
   decision per screen, 95 / 50 / 30 type steps, no card in card.
8. "Octane render": the concept pictures are Nano Banana 3 studio
   photographs, not Octane; the base compositions are physically
   based three.js renders.

## UI bans: how each is met

No card in card: one glass panel; inner groups are hairline-separated
rows or tonal wells without borders. Hairlines are .5 px at 6%.
No drop shadows: depth is luminance, a specular top edge and a very
soft ink-tinted occlusion at 8%. No two-stop gradients: every fill is
layered radial light; the scene adds dither. Status is a 4 px glowing
dot with neutral text. Fonts: Inter (optical size = Display) and IBM
Plex Sans Arabic. Text steps 95 / 50 / 30. Logical properties only.
Tabular numerals on all numbers. Icons are 1.1 to 1.25 px hairlines at
70% opacity. Springs 300 / 28 / 0.8. Shared elements (the language
thumb, the tab mark) glide, they do not remount. No idle bounce or
pulse. Press feedback under 50 ms: brightness 1.18 and scale .985.
No inline SVG over 28 px, no SVG art, no CSS shape art, no wireframe
previews: previews are rendered stills. Ambient light is shader light
with film grain. App surfaces are obsidian glass.
