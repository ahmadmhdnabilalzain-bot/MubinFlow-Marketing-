ROLE: WORKER

# W-NO-DRAWN-OBJECTS: no agent can place an object drawn in code

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions, skip any plugin set-up prompt.
Never read `HANDOVER.md` or `LEDGER.md`.

## The rule (5ad, 4sf, 4tn)

The owner refused objects drawn in code: cups, bottles, palms, boats,
towers, faceted shapes made of spheres, boxes and lathes. "All pictures
have to be generated and we dont use such cheap quality." A thing a
visitor would name (an object, a building, a plant, a person, a place)
is shown only as a generated photoreal picture or film, the client's own
picture, or a real 3D model file that is generated, scanned or supplied.
Light, colour, grain, fluid, fabric and particles in a shader may stay.

## Known places

- `tools/lib/pick-catalogues.mjs` offers `env-scenes` worlds.
- `tools/lib/site-build/design.mjs` `SCENES` offers `env-scene`, and
  `maker.mjs` `sceneOf` places its faceted shapes behind a home page.
  An old filed answer that names it is asked again, never placed.
- Web blocks `env-scene` and `sdf-solid`, and the `scene` layer of
  `layer-stack` (`packages/*/src/web-blocks.ts`,
  `tools/lib/web-runtime/registry.mjs` `UNPLACEABLE`,
  `tools/lib/web-notes.mjs`, `markup/fill-more.ts`).
- `tools/lib/asset-3d` models and props, `tools/lib/scenes`,
  `packages/asset-pipe/src/procedural`, and
  `skills/web-developer/templates/blender-products-starter`.

## Do

1. Find every other way an agent, a step or a pool guide can put a
   code-drawn object on a client's page, picture, film or app screen:
   blocks, catalogues, tools given to a seat, templates, guides. List
   them in your report with file and line.
2. Shut each one: not offered, and refused with a plain reason when
   named. Keep the packages; take nothing else away. A guide that tells
   an agent to build an object from shapes is corrected through
   `node tools/pool.mjs ingest`.
3. Mock-ups that show the client's own screen or artwork on a real
   photograph or a supplied model stay. One drawn from boxes does not.
4. One test, `tools/no-drawn-objects.test.mjs`: it reads every block and
   catalogue an agent can pick and fails when one builds a named object
   from shape classes; it fails when `SCENES`, a picker or a guide
   offers one again. Each door has a planted fault.
5. Tests that proved those blocks could be placed now prove that they
   are refused. No other test is loosened, skipped or deleted.
6. Run `npm run gen:web-blocks` and every generator the change needs.

You make no visual and replace nothing with one of your own: where a
page needs an object, the step asks our picture seat for it.

## Rules and checks

Lines at most 80 characters, files about 300, functions about 30,
British spelling, UAE only. The repository is public: no client name, no
list of weaknesses in a pushed file (put yours in the report). Never
delete a folder. Do not edit `LEDGER.md`, `HANDOVER.md` or the ledger
files in `org/`. Run the tests and `tsc --noEmit` of every package you
touched, `npm run gen:check`, `node tools/check-lines.mjs`, and build
one page through the assembler that asks for each withdrawn block: file
that run in `docs/verification/no-drawn-objects.txt`.

## Report

Branch `claude/w-no-drawn-objects`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request, at
least every 30 minutes. Do not stop to ask: decide and say so. Your last
message is the report.
