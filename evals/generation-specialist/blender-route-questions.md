# Questions: Blender scene then picture-model render

Selection questions with keys (4gx). Files are in
`skills/generation-specialist/`. Decision: `LEDGER.md` 4jx.

### BR1 (selection)
Brief: a hero picture for a landing page that also has a live 3D scene
of the same product. The picture must match the page's camera and
shape. One prompt, or the Blender route? Why, and what goes in?

Expected answer: the Blender route. The live scene's camera and
shapes are rebuilt in Blender (lens by vertical field of view), the
passes (clay beauty, depth, object ids) come from `renderScene`, and
Nano Banana 3 takes the clay beauty as the layout, the passes as
guidance and the chosen concept as the style, with positive wording
that keeps layout and camera and changes materials, light and finish.
Check the result against the object masks; drift fails, with one
hard-mask re-run. A prompt alone cannot hold the camera. Each call
counts against the picture cap. File:
`playbooks/blender-scene-then-render.md`.

### BR2 (selection)
Brief: one product at five angles that must read as one set. Which
passes and how many model calls, and what stops a drifting view?

Expected answer: one Blender scene, `packshotSet` or five pose views,
passes per view. Five Nano Banana 3 calls, one per view, each with
that view's clay beauty as layout, the same concept as style and the
same real product photographs; the same prompt wording each time.
Overlay each view's mask on the result; a drifting view gets one
hard-mask re-run (second and last attempt), never a third. The
passes are free of model calls; the five calls count against the cap
and the plan. File: `playbooks/blender-scene-then-render.md`.

### BR3 (selection)
Brief: a 4-shot film flying through one set. How does the route keep
one geography, and which parts of the route does the adapter not do?

Expected answer: one Blender set, a new camera move per shot, clay
frames rendered; the start and end frames of each shot go through the
picture step and drift check as accepted stills with the same style
reference, then the film model is chosen by `choose-the-model.md` and
run as film from a still (start and end stills on one ratio). Shots
stay short. The adapter does not send a layered SVG with references
(refused), a layer-decomposition task, transparent background,
thinking level or upscale; none may be promised. File:
`playbooks/blender-scene-then-render.md`, `film-from-a-still.md`.
