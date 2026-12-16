ROLE: WORKER

# Brief: store every picture of a multi-picture answer

Branch `claude/w-layer-store`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 90 minutes.

## Goal and done-when

The Nano Banana 3 adapter can now return several pictures from one call
(a layer split: 3 to 6 layers, layer 0 the filled background), as
`made` plus `made.images` (see `packages/media-gen/src/
google-current-image.ts` and `google-current-out.ts`). The store path in
`packages/media-gen/src/index.ts` (around lines 200 to 225) keeps only
the first picture. Done when:

1. `Made` in `packages/media-gen/src/types.ts` carries the optional list
   of pictures as a typed field (move the adapter's ad hoc field there).
2. The store path puts every picture through Files, in order, and the
   answer returns one ref per picture (the first stays `result`, so
   every caller that reads one picture is unchanged), with the layer
   order and each picture's mime type.
3. The cost recorded is the call's one cost, not one per stored file.
4. Tests: a fake adapter returning four layers stores four files in
   order and returns four refs; a single-picture answer is unchanged.
5. If the answer type is declared in `packages/contract`, add the
   optional field there too (optional only), with its test.

## Scope

In: `packages/media-gen/src/types.ts`, `index.ts`, the two
`google-current-*.ts` files only to use the moved field, tests in
`packages/media-gen/tests/`, and the one answer type in
`packages/contract` or `packages/marketing` if that is where it lives
(optional field only). Out: every other file, `site-v3/`.

## Decisions made

- One correct path: if any layer fails to store, the call answers with
  the failure and names the layer; never a partial success.
- Lines at most 80 characters, files under about 300 lines, functions
  under about 30. British spelling.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Checks to run

media-gen test and typecheck, the typecheck of any package you touch,
`node tools/check-lines.mjs`.

## Report

Files changed, test output summary. Push to your branch only; open no
pull request.
