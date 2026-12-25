# The one door for paid makers (5bq, 4ty, 4tz)

Every paid call passes `gatedFetch` (`tools/lib/usage.mjs`). Before it pays,
`takeRecord` (`tools/lib/prompt-record.mjs`) asks for the record of the exact
words: seat and model, the maker's guide files with their marks, the guide
lines followed, the second reading and its adjustments, the mark of the
prompt. A record pays once (or for the candidates its job declares) and is
written to `prompt-records.jsonl` in the job folder. The guide files come
from `org/craft-handover.json`.

The writer's and second reading's call ids must be answered calls in the
job's `usage.jsonl`. Speech is held to the `Voice:` lines of an approval
filed on the order (`<piece>.approved.json`). A made-up id or a free-text
approval is refused.

## The roads

"Loop" is draft, review, adjust (`tools/lib/gen-loop.mjs`). The review step
is held by `org/gen-loop.json` unless lifted; a held loop makes nothing.

| Road | Kind | Writer | Guides | Review before pay |
|---|---|---|---|---|
| Logo symbol (`logo-symbol*.mjs`) | picture | loop | maker pages | loop |
| 3D source picture (`asset-3d`) | picture | loop, was code | yes | loop |
| Social pictures | picture | loop | yes | loop |
| People (`people-take`) | picture | loop | yes | loop |
| Profile pictures | picture | loop | yes | loop |
| Website pictures (`website-makers`) | picture | loop | yes | loop |
| Film plates, shots, restyle | film | loop | yes | loop |
| Film music bed | sound | loop | yes | loop |
| Card previews | edit | specialist | five pages | second reading |
| Concept previews (`preview-run`) | edit | specialist | yes | added here |
| Speech (film voice-over) | voice | approved script | - | filed approval |
| `media_make`: image, video, music, sound | all | specialist | yes | added |
| `media_make`: voice | voice | agent's input | - | none: refused |
| Card, app, effects and template art | picture | code | - | cannot run |
| `image-effects/live/sources.mjs` | picture | code | yes | none: refused |
| `scene-kit/scripts/proof-textures.ts` | picture | code | none | refused |

"Refused" means the gateway turns the call away before payment until the road
is given the write and second reading (`tools/lib/prompt-write.mjs`).

Why the last four stay refused:

- The art scripts (`card-art`, `app-art`, `effects-imagery`, `template-art`)
  import `google-current-image.ts`, which is not in the repository: they
  stop before any call.
- `sources.mjs` is under the judging hold, and its writer call is a website
  call, which the gateway refuses without an order file. It has no order.
- `proof-textures` uses `gemini-2.5-flash-image`, which has no maker page.

## Proof on this machine, stand-ins only

`node tools/prompt-door-scenario.mjs`, run 24 December 2026:

```
REFUSED a prompt built by code (no record): a picture of google/nano-banana-3 
is refused: the prompt has no written record (5bq, 4tz)
PAID    generation loop (draft, review, adjust) (1 call out)
PAID    write and second reading (preview, outside the loop) (1 call out)
PAID    card road (record filed beside the card) (1 call out)
REFUSED a second payment on the same record (retry, remake): a picture of 
google/nano-banana-3 is refused: the prompt has no written record (5bq, 4tz)
REFUSED words changed after the review: a picture of google/nano-banana-3 is 
refused: the prompt has no written record (5bq, 4tz)
PAID    speech: the approved script (1 call out)
REFUSED sound with no record: a sound of sound-generation is refused: the 
prompt has no written record (5bq, 4tz)
REFUSED film with no record: a film of alibaba/happy-wan/image-to-video is 
refused: the prompt has no written record (5bq, 4tz)
REFUSED 3D from a prompt with no record: a 3d of 
fal-ai/hunyuan-3d/v3/text-to-3d is refused: the prompt has no written record 
(5bq, 4tz)
vendor calls that went out: 4; guides held for google/nano-banana-3: 4

REFUSED a made-up reviewer call id: the record's call invented is not an
answered call of this job
```

`node --import tsx tools/prompt-door-make-scenario.mjs` (`media_make`'s make
through the real gateway), same day:

```
REFUSED media_make with no writer: a picture of google/nano-banana-3 is
refused: the prompt has no written record (5bq, 4tz)
PAID    media_make, written and second-read: "A round loaf on an oak board,
soft window light from the left."
vendor calls that went out: 1
```

Tests: `tools/prompt-door.test.mjs` (scan of the tree, altered prompt,
missing guide, another prompt's record, single use, made-up call id, the
real gateway), `tools/prompt-write.test.mjs` and
`packages/media-gen/tests/written-prompt.test.ts`.
