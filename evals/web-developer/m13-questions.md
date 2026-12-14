# Questions (M13, interactive features): web-developer

Answer from the pack alone. Files are under
skills/web-developer/library/m13/ unless stated.

### Q1
Level: basic. What starts an `AudioContext` in the running state?

Expected: Creating or resuming it inside a user gesture, normally a click.

File: web-audio.md


### Q2
Level: basic. Which AR file does an iPhone use, and which app shows it?

Expected: USDZ (or .reality) in Quick Look.

File: ar-and-model-viewer.md


### Q3
Level: basic. Which attribute stops visitors resizing a sofa in AR?

Expected: `ar-scale="fixed"`; it applies to all three AR paths.

File: ar-and-model-viewer.md


### Q4
Level: basic. What does `clamp(1.5rem, 1.071rem + 2.143vw, 3rem)` return at a
very wide screen?

Expected: 3rem; the maximum caps the preferred value.

File: fluid-type-and-fonts.md


### Q5
Level: basic. Does `fetch` reject on a 404?

Expected: No. It resolves with `ok` false; only network failures reject.

File: js-modules-and-client-data.md


### Q6
Level: basic. Which font-display value gives no swap period?

Expected: `optional`.

File: fluid-type-and-fonts.md


### Q7
Level: basic. How do you load a heavy viewer only when needed?

Expected: Dynamic `import()` on view or interaction.

File: js-modules-and-client-data.md


### Q8
Level: basic. What is the default staleness of TanStack Query data?

Expected: Stale at once; it refetches on mount, focus and reconnect.

File: js-modules-and-client-data.md


### Q9
Level: senior. A client wants AR for a sofa shop. Which tool and why not a
custom R3F build? (selection)

Expected: model-viewer with ar; R3F plus own WebXR costs weeks and lacks Quick
  Look and Scene Viewer.

File: ar-and-model-viewer.md


### Q10
Level: senior. A brief asks for animated AR on iPhone. What must you supply?
(selection)

Expected: An `ios-src` USDZ or .reality file; the generated USDZ has no
  animation.

File: ar-and-model-viewer.md


### Q11
Level: senior. A hero needs a premium moving feel on mid-range phones. Pick
the technique. (selection)

Expected: A short muted video or still with CSS reveal; not a live scene, for
  paint and phone cost.

File: technique-choice.md


### Q12
Level: senior. A page lets people build a custom product with a price. Pick
the viewer. (selection)

Expected: An R3F configurator; model-viewer outgrows variants and price logic.

File: technique-choice.md


### Q13
Level: senior. An animated logo must stay sharp at every size and be
restylable. Pick. (selection)

Expected: Lottie or Rive; video cannot be restyled and is not resolution
  independent.

File: technique-choice.md


### Q14
Level: senior. A restaurant page wants a click sound. What default?
(selection)

Expected: Silent first load, sound toggle off by default, cues paired with
  visuals; no autoplay.

File: web-audio.md


### Q15
Level: senior. A dense booking dashboard with many API calls. Pick the data
approach. (selection)

Expected: TanStack Query; hand-made state drifts and duplicates calls; plain
  fetch suits one small call.

File: js-modules-and-client-data.md


### Q16
Level: senior. Marketing headings jump at breakpoints and the app tables are
dense. What type approach for each? (selection)

Expected: Clamp with rem plus vw for headings; fixed rem steps for tables.

File: fluid-type-and-fonts.md


### Q17
Level: senior. Why must the middle term of a fluid clamp include rem?

Expected: A vw-only size ignores the user's text size and fails 200 percent
  resize; rem keeps it in play.

File: fluid-type-and-fonts.md


### Q18
Level: senior. The AR button never shows inside an embedded page. First check?

Expected: The iframe needs `allow="xr-spatial-tracking"` and HTTPS for WebXR.

File: ar-and-model-viewer.md
