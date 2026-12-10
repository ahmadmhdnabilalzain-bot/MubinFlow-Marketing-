ROLE: WORKER

# Brief: the shared pack `blender`

Branch `claude/kb-blender`, from `main`. Report to the lead session
named in your kickoff message with `send_message` (section 10 of
the standard), and repeat it as your final message. Timebox: 150
minutes; progress line to the lead at 90.

## Why

The owner's ruling (`LEDGER.md` 4bv): every film is finished in
Blender, driven by code, on a rented machine; it must serve every
type of film, not only animation. The film editor, compositor,
colourist and sound designer hold craft packs but almost nothing on
Blender. This pack gives them senior-level command of it.

## What the pack covers

Built to `docs/standards/knowledge-pack.md` (version 6) as a shared
pack, wired as `motion-design` is (its entry in `org/packs.json`,
the agents that hold it). Held by: film-editor, compositor,
colourist, sound-designer, generation-specialist,
quality-reviewer.

1. The Video Sequence Editor for real cutting: strips, retiming,
   transitions, proxies, frame rates, audio sync, multi-camera,
   and its limits against Resolve and Premiere, stated plainly.
2. The compositor: keying, masks and rotoscoping, colour work in
   OpenColorIO and ACES, glow, grain, lens effects, depth of field,
   motion blur; node trees that read as expensive, and the cheap
   tells.
3. Motion tracking and stabilisation in the Movie Clip Editor;
   object and camera tracking; placing 3D and titles into live
   footage.
4. 3D for marketing: product shots, typography, packshots, Cycles
   and EEVEE choices, render time against quality on a rented GPU.
5. Live action, creator-style, product, generated and motion-led
   films: a playbook for each, from the timeline to delivery.
6. Sound inside Blender and where it must leave Blender (our own
   mix and loudness rules).
7. Driving all of the above by Python (`bpy`) without a screen:
   what can and cannot be done headless, version notes for 5.3.
8. How to judge a Blender finish against the quality bar
   (`docs/standards/quality-bar.md`).

Each playbook names what the product's engine supports today
(`packages/edit/docs/finishing-blender.md`) and what it does not
yet, so an agent never asks for an effect the engine refuses.

## Scope

In: `skills/blender/`, `evals/blender/`,
`docs/verification/blender.md`, the pack's entry in
`org/packs.json`, and the holder lists the checker requires (run
`npm run gen` for generated files). Out: every other file.

## Checks to run

`node tools/validate-pack.mjs skills/blender`,
`node tools/check-org.mjs`, `node tools/check-lines.mjs`,
`npm run check`.
