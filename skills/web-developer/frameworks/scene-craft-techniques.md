# Live scene craft: the techniques behind award-level 3D pages

Use when the owner or a client asks for a live WebGL or 3D page and the
[open motion stack](open-motion-stack.md) says a live scene is
justified. Technique only; every piece is rebuilt from our own assets.

Verified: 2026-12-11

## First, the failures to avoid

A teardown of seven top sites found the same faults in most of them:
an empty page for a screen reader, no handling of reduced motion, the
same heavy download on a phone, and a loader that waited on 3D and
never cleared on a weak graphics card. Our builds do the opposite.
[judgment]

- The first view is real HTML text and a poster, never an empty DOM.
- A block-list screen ("browser not supported") is forbidden: a
  device we cannot grade gets the poster and the full text.
- A first view over its written budget is refused; the scene loads
  after it under its own budget.

## The techniques, each with its open tool and test of done

1. **A persistent canvas behind live HTML.** One fixed full-screen
   canvas, the DOM text above it, so the scene carries across
   sections.
   - Tool: three.js (MIT), or React Three Fiber and drei for a React
     app. `pointer-events: none` on the canvas; text in HTML.
   - Done when: text selects, tabs and finds in the page, and the
     page works with the canvas removed.
2. **Compressed assets in the loader.** Draco or meshopt geometry,
   KTX2 textures, one small environment map.
   - Tool: `@gltf-transform/cli` in the build, rules in
     [3D asset rules](3d-asset-rules.md).
   - Done when: the build prints before and after sizes inside the
     budget line.
3. **Environment-lit and matcap-lit objects.** A glossy object lit by
   one small HDR map or a matcap texture needs no real lights.
   - Tool: three.js `PMREMGenerator`, `MeshMatcapMaterial`. Matcaps
     are drawn by the team or generated; never taken from a site.
   - Done when: the object holds its look at pixel ratio 1.5 on a
     mid phone at 30 frames a second or better.
4. **Instanced particles.** Dust or petals over a real picture as one
   `InstancedMesh` of very small supplied meshes (a few kilobytes), moved by
   a vertex shader or a per-frame matrix update.
   - Tool: three.js `InstancedMesh`; count capped per tier.
   - Done when: draw calls stay at 30 or fewer and the count halves
     on the reduced tier.
5. **A noise-mask wipe between states.** A fragment shader reads a
   small noise texture and a progress value to reveal one image
   over another.
   - Tool: a three.js `ShaderMaterial` with a 256 pixel noise map, or
     CSS `mask-image` and `clip-path` for a flat version.
   - Done when: the wipe has a CSS fallback (a fade) and the
     progress value is driven from the scroll position, not time.
6. **Stylised look from shaders and textures, not mesh weight.**
   Flat colour, noise, a colour look-up table and a few small
   meshes can carry a whole look in under 1 MB. [judgment]
   - Tool: a 3D look-up texture for grading; Blender for baking.
   - Done when: the whole first view loads in 1.5 MB or less, or the
     reason it cannot is written in the build file.
7. **Post-processing, last and optional.** Bloom, depth of field and
   grain only on a high tier, off on mid phones and under reduce.
   - Tool: the three.js `EffectComposer` (MIT) before any
     third-party package; a package under Zlib or other licences
     goes to the account-manager first.
   - Done when: the scene reads well with every pass off.
8. **Display text in the canvas.** Baked to a texture or drawn from
   a glyph atlas; English only unless Arabic is drawn on a 2D canvas
   with `direction = "rtl"` and a loaded font, then uploaded.
   - Tool: 2D canvas text, `troika-three-text` (MIT) for Latin only.
   - Done when: the same words are in HTML for readers and search,
     and the Arabic passed the automated Arabic checks
     (text hygiene and dialect markers; steps in
     `skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
     .
9. **Virtual scroll is refused by default.** A page that traps the
   wheel and hides the native scroll bar breaks find, anchors, the
   keyboard and zoom. Use native scroll with a sticky stage; a camera-led
   page reads it and takes nothing over.
   - Tool: `position: sticky` plus a scroll timeline.
   - Done when: Page Down, Tab, Home, End and in-page find all work.
10. **A camera path authored once.** Sequence a camera and objects on
    a timeline by eye, ship the keyframes as JSON.
    - Tool: `@theatre/core` (Apache-2.0) in the build; the studio
      editor is AGPL and never ships.
    - Done when: the page reads the JSON and plays with no editor
      code in the bundle.
11. **Sound only after a gesture.** The browser blocks audio before a
    tap; a control that names sound
    (not a plain "start") gates music, and sound is off by default.
    - Tool: the Web Audio API (not howler); files in ogg or m4a,
      1.5 MB or less in all.
    - Done when: nothing plays before a tap, a mute control is
      reachable and remembers the choice, and reduced motion keeps
      sound off.
12. **Device grading.** Test WebGL in a try-catch, probe the first
    second of frames, pick a tier. Never a block list that shows an
    error screen.
    - Tool: `detect-gpu` (MIT) as a coarse tier; frame time over 33
      ms steps down.
    - Done when: a software renderer lands on the poster tier with
      the full page, tested with WebGL off.
13. **No preloader that holds content.** A short designed opening that
    delays nothing and can be skipped is allowed. The text is in the
    DOM and the poster paints at once; the scene fades in over it when ready,
    whatever its state.
    - Tool: a plain timer and a `ready` class.
    - Done when: a throttled run with the scene blocked still shows
      the page with no loader holding it.

## The tier table

- High: full scene, post passes, pixel ratio 2, sound after a tap.
- Mid: no post passes, pixel ratio 1.5, fewer particles.
- Low and no WebGL: video loop, then poster alone. Ladder in
  [scene fallbacks](scene-fallbacks-and-rtl.md).
- Reduced motion and `Save-Data`: the poster stack with all words.

## Choosing

- **Persistent canvas behind live HTML**: a story or product page where
  one scene carries across sections. Does not fit a page of
  unrelated blocks; separate small scenes, or video.
- **Matcap or one small environment map**: a glossy hero object on a
  phone. Does not fit a scene where light must move or cast shadows.
- **Instanced particles**: dust or petals over a picture; cap the count.
  Not for ten objects: a plain mesh is simpler.
- **Noise-mask wipe**: a state change between two images; the CSS
  `mask-image` version when the browser list or budget forbids a shader.
- **Post-processing**: last, optional, off on mid phones; the scene must
  read with every pass off.
- **Virtual scroll**: refused; a camera-led page reads native scroll over
  a sticky stage, as reading pages do.
- Decide by what the visitor must do (watch, look around, choose) and
  the lowest tier that must still complete the action. [judgment]

## Failure modes

- Per-character split text on Arabic. Catch: word-only rule in the
  [text splitter](gsap-to-open-map.md).
- Two animation engines on one page. Catch: one library per page.
- A 30 MB asset set "because it streams". Catch: first-view budget.
