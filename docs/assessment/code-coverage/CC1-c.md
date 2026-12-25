# CC1 tables, part C: engines and vendors

Unit CC1 (Production), read 2026-12-10 against `packages/`.
Status: **in** = in code with a proving test; **part** = some of
it; **text** = no code does it. Prefixes: MG `packages/media-gen/src`,
ED `packages/edit/src`, ST `packages/studio/src`, FN `packages/finish/src`,
VA `packages/viewer-av/src`, MS `packages/media-studio/src`, DP
`packages/delivery-profiles/src`, BK `packages/brand-kit/src`. A test
name is a file in that package's `tests/`. "None" means a search of
`packages/` found nothing.

## blender

| Capability | St | File or gap |
|---|---|---|
| Headless bpy run, device report | in | ED/blender.ts; blender.test |
| Sequencer cut with speed, | in | engines/blender/clips.py; |
| reframe |  | blender.test |
| Joins: dissolve, dip, push, | in | engines/blender/joins.py; |
| whip, luma |  | blender.test |
| Grade nodes, look table, OCIO | in | grade_nodes.py; blender-ocio.ts; |
|  |  | blender.test |
| Layers with alpha over the film | in | layers.py; blender.test |
| Sound strips with duck | in | sound.py; blender.test |
| Export from a delivery profile | in | finish.py; proof.test |
| Rented GPU per edit | in | edit-remote; remote.test, |
|  |  | runner.test |
| 3D shot: product, physics, light | in | ST/three-d; render.test, |
|  |  | sim.test |
| Scripted multi-view render, | text | scene-kit src/index.ts is empty |
| camera paths |  |  |
| Product geometry from dimensions | text | scene-kit BC-A not built |
| Terrain and places from map data | text | scene-kit BC-B not built |
| AI textures, procedural models | text | scene-kit BC-C not built |
| Image to 3D model | text | none |
| Local grade, stabilise, denoise | text | engine refuses by name |
| Film Editor keying and masks | part | matte pair only |
| Motion tracking, stabilise | text | none |
| Geometry nodes, rigging, grease | text | none; pack teaches Blender |
| pencil |  |  |
| 3D Arabic text | part | studio fonts; no 3D extrude |
| Studio finish steps in Blender | text | refused by name |

Counts: in 9, part 2, text 9.

## higgsfield

| Capability | St | File or gap |
|---|---|---|
| Adapter, key header, idempotency | in | MG/higgsfield.ts; |
|  |  | higgsfield.test |
| Catalogue as data, 84 rows | in | MG/hf-rows-*.ts; higgsfield.test |
| Listed models without a schema | part | hf-listed.ts refuses; fields not |
|  |  | guessed |
| Estimate before paying | in | higgsfield.ts; higgsfield.test |
| Bench across models, blind | in | MG/hf-bench.ts; |
|  |  | higgsfield-bench.test |
| Live proof, two pictures, five | in | higgsfield-live.test (needs key) |
| seconds |  |  |
| Routing by job | in | hf-routing.ts; |
|  |  | higgsfield-routing.test |
| Upload files for references | in | higgsfield.ts |
| Cancel queued | in | higgsfield.ts |
| Delete finished files | text | none |
| Webhooks | text | none |
| Soul, genjutsu, cinema studio, | part | only what the API pages document |
| marketing studio |  |  |
| Console or MCP only features | text | not reachable from code |
| Training exclusion setting | text | a console switch; a person |

Counts: in 8, part 2, text 4.

## elevenlabs

Per the pack's own adapter-and-gaps file, checked against code.

| Capability | St | File or gap |
|---|---|---|
| Speech, model eleven_v4 | part | eleven-voice.ts; mp3 only, 4 |
|  |  | languages |
| Voice settings, stability, | text | none |
| similarity |  |  |
| Stitching long text, | text | none |
| pronunciation, normalisation |  |  |
| Gulf form of Arabic | text | refused; the pages name none |
| Dialogue endpoint | text | none |
| Voice design, voice clone | text | none |
| Voice changer, isolation | text | none |
| Transcription and alignment | text | none |
| Dubbing | text | none |
| Music v2.5, length and | part | eleven-music.ts; no plan, no |
| instrumental |  | wav, no inpaint |
| Sound effect v3, loop | part | eleven-sound.ts; no influence, |
|  |  | no wav |
| Price table, age refusal | in | prices-eleven.ts; eleven.test |
| Error handling, charge unknown | in | eleven-common.ts; |
|  |  | eleven-more.test |

Counts: in 2, part 3, text 8.

## gemini

Per the pack's adapters-today file, checked against code.

| Capability | St | File or gap |
|---|---|---|
| Nano Banana image, up to 14 | in | MG/google-image.ts; google.test |
| references |  |  |
| Omni film, 3 to 15 s, 16:9 or | in | MG/google-film.ts; google.test |
| 9:16 |  |  |
| Omni edit and extend | text | none |
| Viewer: watch and listen to a | in | VA/viewer.ts; watch.test |
| film |  |  |
| Both viewers, stricter answer | in | VA/both.ts; both.test |
| Files API for large film, | in | VA/send.ts; limits.test |
| deleted after |  |  |
| JSON schema response, system | text | viewer asks JSON in words only |
| instruction |  |  |
| Retry with backoff, flex tier | text | none; failure returned |
| Neon price row, model drift | text | none |
| check |  |  |
| Music and speech models of | text | not called |
| Gemini |  |  |
| Relay instead of a key | in | MG/relay.ts, VA/relay.ts; |
|  |  | relay.test |
| Live API, long media tools | text | none |

Counts: in 6, part 0, text 6.

## studio-catalogue

Generated from the families of the studio by `npm run gen`.

| Capability | St | File or gap |
|---|---|---|
| Every component, join, move, | in | 56 ids all in the pack (checked) |
| finish listed |  |  |
| Composition schema and | in | ST/schema.ts, validate.ts; |
| validation |  | validate.test |
| Worked examples render | in | ST/examples.ts; rendered.test |
| Catalogue built from code | in | ST/catalogue.ts; families.test |
| Fonts pair, Arabic scale | in | ST/fonts.ts; glyphs.test |

Counts: in 5, part 0, text 0.

