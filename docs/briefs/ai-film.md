ROLE: WORKER

# Brief: master AI film the way the best do (FM1, FM2)

Owner (`LEDGER.md` 4da, 4cz): people make full films with AI, so our
agents must too, with characters, products and places that hold from
the first shot to the last. The client's own product pictures (their
website or files) are the real product.

## FM1: the study and the pack

1. Study how today's leading AI filmmakers hold consistency across a
   whole film: at least 15 public sources (behind-the-scenes posts,
   workflow breakdowns, festival winners' write-ups, provider guides
   for character and element references, open research on identity
   and multi-shot consistency). View up to 10 of their films or
   breakdown videos with Gemini through the relay (flash model, low
   resolution, viewing only; cap USD 3; log each cost). Write what
   they actually do, step by step, with links and dates:
   `docs/research/ai-film-1.md` (and `-2.md` if needed).
2. Turn it into the packs: `skills/generation-specialist/` (new
   playbook `make-a-full-film.md`, and updates to
   `ai-characters-across-shots.md`, `references-and-consistency.md`,
   `product-and-place-fidelity.md`) and `skills/film-editor/` (one
   playbook on cutting an AI film for continuity). Cover at least:
   character sheets and turnarounds; trained identity (Higgsfield Soul
   ID and Elements in our connector, LoRA on RunPod); first and last
   frame chaining; keeping wardrobe, light, lens and grade the same;
   the client's product pixels kept by compositing, and 3D from the
   client's pictures for turning shots; continuity sheets; how long
   a film can run before quality drops and how the best get past it.
3. One eval per new rule in `evals/generation-specialist/` and
   `evals/film-editor/` (files `scenarios-fm.md`, `rubric-fm.md`).
- File set: the files named above and `docs/research/ai-film-*`.
- Checks: check-lines, check-org, `validate-pack --all`,
  `npm run -s gen:check` (run `npm run gen` if routing changes).
- 90 minutes.

## FM2: the continuity kit in code

In `packages/media-gen/` (and `packages/edit/` only for the composite
step), build, with tests that use stand-ins and make no paid call:
1. A continuity sheet type: characters, products, places, wardrobe,
   light, lens, grade, each with its reference pictures and, where
   trained, its identity id (Higgsfield Elements or Soul ID).
2. Shot planning that passes the right references to every shot of a
   film and refuses a shot that names a character or product with no
   reference.
3. Chaining: a shot may start from the previous shot's last frame;
   films longer than one take are planned as chained shots.
4. Product plate-lock: a composite step that places the client's real
   product picture over the generated frames, tracked, so labels and
   logos are never redrawn (use the existing `packages/edit` compose
   code; read it first).
- File set: new files in `packages/media-gen/src/` and
  `packages/edit/src/`, their tests, and `index.ts` exports. Read
  `CLAUDE.md` limits: files about 300 lines, functions about 30.
- Checks: the full `npm run check` must pass (install with pnpm as
  the repository does). 120 minutes.

## Both

British spelling; lines at most 80 characters; no claim of
compliance or certification; no named real person; people are AI
characters (4cq). Branch in your kickoff message; push only there;
no pull request. Report to session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message.
