ROLE: WORKER

# Brief: Nano Banana 3 adapter, the missing options

Branch `claude/w-nb3-adapter`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 120 minutes.

## Goal and done-when

`LEDGER.md` 4jw and 4jx: website pictures are Nano Banana 3 renders
of a Blender scene, split into layers. The adapter
`packages/media-gen/src/google-current-image.ts` cannot do that yet
(see "What the adapter does today" in
`skills/generation-specialist/playbooks/blender-scene-then-render.md`).
Done when, each with tests in `packages/media-gen/tests/`:

1. A request can carry, and `generate` passes through: thinking level
   (minimal, medium, high), background (auto, transparent, opaque) and
   task (upscale, svg_layering, and layer split if found in 3). Add
   the optional fields to the media request type in
   `packages/marketing/src/marketing/ports/media.ts` (optional only;
   nothing else in `packages/marketing` changes) and thread them.
2. A masked edit can carry other references beside the base and the
   mask, if Google's page documents a role for them; otherwise keep
   today's rule and say so in the report.
3. Layer split: find the exact request spelling for layer
   decomposition (3 to 6 full-canvas layers) and for layered SVG with
   references in Google's own pages
   (https://ai.google.dev/gemini-api/docs/image-generation and the
   pages it links; https://docs.cloud.google.com/gemini/platform/
   models/gemini/nano-banana-3). Implement only what a page states,
   with the page and date in the file header. If a spelling is not
   found, implement nothing for it and report "not found".
4. A response with several images (layers) returns all of them, in
   order, each with its mime type; the single-image path is unchanged.
5. Estimates count every output image a request asks for.
6. Update "What the adapter does today" in the playbook above to match
   the code, and the matching lines of
   `skills/generation-specialist/frameworks/makers-picture-nano-banana.md`.

No paid call is made. Tests use recorded or hand-written bodies.

## Scope

In: `packages/media-gen/src/google-current-image.ts`, new helper files
in `packages/media-gen/src/` if the file would pass 300 lines,
`packages/media-gen/tests/`, `packages/media-gen/src/index.ts` for
exports, the optional fields in `packages/marketing/src/marketing/
ports/media.ts`, the two pack files named in 6. Out: every other file,
`site-v3/`, `packages/scene-kit/`, `engines/`.

## Decisions made

- One correct path: an option the page does not state is refused with
  a reason, never guessed or silently dropped.
- 4K still needs the written brief; 8K stays out.
- Lines at most 80 characters, files under about 300 lines, functions
  under about 30. British spelling. No compliance claims.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Checks to run

`pnpm --filter @payroll/marketing-media-gen test` and `typecheck`
(check the package name in its package.json),
`pnpm --filter @payroll/marketing typecheck`,
`node tools/validate-pack.mjs skills/generation-specialist`,
`node tools/check-lines.mjs`.

## Report

Files changed, what the pages state (with links), what was not found,
test output summary. Push to your branch only; open no pull request.
