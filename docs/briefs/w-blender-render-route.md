ROLE: WORKER

# Brief: Blender builds the scene, the picture model renders it

Branch `claude/w-blender-render-route`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 120 minutes.

## Goal and done-when

The owner decided (`LEDGER.md` 4jx): for pictures and films, Blender
owns the shape, the camera and the layout; Nano Banana 3 (pictures)
or a film model owns the look, taking the Blender passes as
references. Our agents must know this route and be able to run it
with code we already have. Done when:

1. A new playbook `skills/generation-specialist/playbooks/
   blender-scene-then-render.md` (pack standard, under about 300
   lines) covering, in order:
   - When to use it (layout, camera or product shape must hold; a set
     of pictures must match each other or a live 3D page; a film's
     shots must share one geography) and when not (one loose mood
     picture: prompt alone is cheaper).
   - Build: the scene in Blender with the real camera; grey (clay)
     materials are enough; lens by field of view as in
     `skills/film-producer/playbooks/previs-and-storyboard.md`.
   - Passes: `renderScene` in `packages/scene-kit` gives beauty,
     16-bit depth, normals and object masks, pixel-aligned (read
     `packages/scene-kit/src/render/README.md`); it runs free on our
     GPU studio (`skills/blender` and its `library/craft/gpu-studio`
     pages if present; map them).
   - Render: Nano Banana 3 through `packages/media-gen/src/
     google-current-image.ts` (read it: up to 14 references, roles,
     hard-mask edits). Say which pass goes in as which reference, the
     chosen concept picture as the style reference, the prompt wording
     that tells the model to keep the layout and camera and change only
     materials, light and finish (positive wording, as
     `frameworks/makers-picture-nano-banana.md` advises), and a check
     that the result still lines up with the pass (overlay the mask;
     drift is a fail, re-run once with the mask as a hard-mask edit).
   - Layers: split the finished picture into 3 to 6 full-canvas PNG
     layers, or ask for layered SVG with live text where words are
     needed. State what our adapter supports today and what it does not
     (read the code; `svg_layering` with references is refused there);
     never promise what the code cannot do.
   - Films: the Blender camera move rendered as clay frames gives the
     start and end frames, or the reference clip, for the film model;
     keep shots short; route the film model through the existing
     `choose-the-model.md` and `film-from-a-still.md`.
   - Cost: every model call is counted against the picture cap and the
     plan (`write-the-generation-plan.md`, `confirm-before-paid.md`);
     the Blender passes cost nothing.
2. `skills/generation-specialist/SKILL.md` routes to it (one line in
   the index and one trigger phrase line: "Blender", "3D reference",
   "render from a scene").
3. `skills/generation-specialist/playbooks/layered-poster.md` gains a
   short Nano Banana 3 route (layer decomposition 3 to 6 layers;
   layered SVG with live text) beside the existing routes, dated.
4. `skills/blender/SKILL.md` gets one routing line pointing to the new
   playbook for "render the look with a picture model".
5. One new eval file under `evals/` (look at how existing evals for
   generation-specialist are laid out and match it) with three
   questions: a hero picture that must match a live 3D page; a product
   set at five angles; a 4-shot film flying through one set.

## Scope

In: the files named above; `skills/generation-specialist/sources.md`
if you cite a new source. Out: all code under `packages/` (read only),
`site-v3/`, `skills/motion-design/`, `skills/sound-designer/`, every
other file.

## Decisions made

- Sources: Google's Nano Banana 3 announcement of 8 Dec 2026
  (https://cloud.google.com/blog/products/ai-machine-learning/
  announcing-nano-banana-3) and our own
  `docs/benchmarks/makers/picture-nano-banana-3.md`. Cite them; do not
  invent figures. Where a fact is not found, write "not found".
- Extend what exists; do not duplicate. Map the files named above
  first and say what you reused.
- GSAP is banned. UAE only. No compliance or certification claims.
  British spelling. No client names or figures.
- Lines at most 80 characters, files under about 300 lines. Packs follow
  `docs/standards/knowledge-pack.md`; evals go in new files only.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Checks to run

`node tools/validate-pack.mjs skills/generation-specialist`,
`node tools/validate-pack.mjs skills/blender`,
`node tools/check-lines.mjs`, `node --test tools/*.test.mjs`.

## Report

Files changed, what you reused, check results, anything left open
(especially adapter gaps you found). Push to your branch only; open no
pull request.
