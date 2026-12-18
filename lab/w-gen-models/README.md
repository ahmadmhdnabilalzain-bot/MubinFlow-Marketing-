# w-gen-models: the API for each model, and a no-charge run (2026-12-18)

Later the same day (4pd, 4pe, 4pk): see "Typed fields, uploads, dry run"
at the end. No clip and no picture was generated.

`quote-run.mts` builds the three requests of the brief and the smallest
operation of every function with the real code, prices them from fal's
table and makes one free queue read. Output: `quote-run.json`. Nothing
was generated; fal has no quote call, so a quote is the table's figure.

## Which API, and why

Schemas read from fal's OpenAPI (`fal.ai/api/openapi/queue/openapi.json
?endpoint_id=...`, kept in `packages/media-gen/src/fal-schemas.json`),
Higgsfield's pages and connector `models_get`, and Google's pages.

| Model | Provider | Functions | Fields per function | Lacks |
| --- | --- | --- | --- | --- |
| Muse Video 2 | **fal** (chosen) | 5: text, image, reference, video-to-video, continue | 4, 5, 6, 7, 7 | no end frame, 720p only, no audio flag |
| | Higgsfield connector | 1 call, 3 modes (generate, edit, extend) | mode, duration + 3 media roles | no REST row at all (`/models` lists 118, no Muse; every estimate: `model_not_found`) |
| | Meta direct | none found | | |
| Happy Wan | **fal** (chosen) | 5: text, image, reference, edit, extend | 6, 8, 9, 8, 7 | no quote call |
| | Higgsfield REST | 5 workflows | 6, 8, 9, 8, 6 (each with a fixed `mode`) | edit takes one film, extend takes no reference films, no safety flag |
| | Alibaba direct | none found | | |
| Nano Banana 3 | **fal** (chosen) | 8: generate, edit, upsample, layers, segment, dense perception, SVG layering, film to picture | 14, 18, 5, 10, 11, 10, 9, 14 | no `svg` output format; about 18 per cent dearer by token |
| | Google (relay, direct) | generate, mask edit, upsample, layers, SVG; segment and dense maps are documented, never built | about 9 fields (size, ratio, mime, background, thinking, task) | no seed, system prompt, safety level, count, PDF or film input in our wiring |
| | Higgsfield connector | 1 call | 7 (resolution to 8K, `svg`, background, thinking, both searches, batch of 4) + 3 roles | no layers, segment, dense, upsample or film-to-picture function; no seed |

Choice: the API with the most functions and fields for each model. fal
for all three (and Muse is reachable nowhere else by code). Costs of the
choice: Muse USD 0.08 a second on fal (Higgsfield's connector quote was
USD 0.05); NB3 USD 35.294 a million image tokens (Google: 30); Happy Wan
the same as Higgsfield (USD 0.05, 0.10, 0.20 a second; fal's 50 per cent
offer to 2027-01-14 is not used).

Happy Wan Prime (recorded, not allowed): fal adds `hdr` on all five
endpoints; schemas in `fal-schemas.json` under `alibaba/happy-wan/prime/`.

## Run (no charge)

- Muse 5 s 9:16 (720x1280): `meta/muse-video-2/text-to-video`, USD 0.40.
- Happy Wan 5 s 9:16 at 720p: `alibaba/happy-wan/text-to-video`, USD 0.50.
- Nano Banana 3 1:1, 1K: `google/nano-banana-3`, USD 0.0572 (1120 image
  tokens, 2000 text tokens allowed, input by length).
- A status read of a request that does not exist: `NOT_FOUND`, HTTP 404:
  the proxy's key is accepted by `queue.fal.run`.
- All 18 functions plan, validate and price (`operations` in the JSON).
- Paid generation: none, awaiting "spend approved".

## Typed fields, uploads, dry run (4pd, 4pe, 4pk)

- **Every schema field is typed.** `scripts/fal-types.mjs` writes
  `src/fal-types-{nb3,muse,wan}.ts` from the snapshot (201 fields, 18
  endpoints, read 2026-12-18; `scripts/fal-snapshot.mjs --check` reads
  fal again and says whether it still matches: it did). The test
  `fal-types.test.ts` fails when a snapshot field is missing from the
  types, a type has a field the snapshot lacks, or the files differ from
  what the generator writes. `planFalEndpoint` takes the typed input.
- **Uploads:** `upload-proof.md`. A data address works; fal's storage
  upload is not reachable. `fal-upload.ts` makes one from local bytes,
  checks type, field and size, and the job record (`made-content`)
  lists each upload by label, field, type, size and hash.
  A sheet may list pictures, sounds and films as references.
- **Dry run:** `dry-run.mts` (no network) builds, for each of the 18
  functions, the smallest valid call and a call with every field set
  and every file uploaded, and prints the request that would be sent:
  `dry-run.json`, 36 calls, none refused, none sent.
- **Muse Video 2 only:** named "Muse Video 2"; any other Muse version
  or id (`muse_video_1`, `meta/muse-video-1`, `fal-ai/muse-pose`) is
  refused at the list, the schema check, the planner and the router.
- **Lip-sync removed** (adapter, prices, models, tests, clearance row).
  `fallbackModel` removed from the generation plan schema.
- **Copied notes (4pk):** every film and picture prompt goes through
  the contract's `marketingRefuseCopiedNote` (`copy-guard.ts`): in the
  router before pricing, and in every typed operation. A host must
  supply `noteCheck`; with none, the call is refused.
