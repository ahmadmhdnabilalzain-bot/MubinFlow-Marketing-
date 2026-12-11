ROLE: WORKER

# Brief: code build, round 8 (HA1 and HA2), Higgsfield adapters

Owner (`LEDGER.md` 4dh): Higgsfield's tools come into our system
through adapters in `packages/media-gen`; its best samples set the bar.
The study is done: `docs/benchmarks/higgsfield/index.md` lists the
catalogue, the sample breakdowns, `arena.md`, `credits-at-defaults.md`
and `coverage.md`; `docs/benchmarks/higgsfield-tools.md` gives the tool
verdicts. The client already exists: `higgsfield.ts`, `hf-types.ts`,
`hf-catalogue.ts`, `hf-rows-*.ts`, `prices-higgsfield.ts`.

## Decisions already made (do not reopen)

- Video: Happy Wan is the first model to prove for pieces with no held
  real product and for sequences over 30 s; Seedance 2.5, Kling 4.0,
  Kling 3.0, Cinema Studio 4.0, Wan 3.0 Prime, MAGI-2 and MiniMax H3
  stay in. Every new row is marked "candidate, proof pending": no row
  becomes a default from this round (4di).
- Pictures: GPT Image 2.6 for product fidelity, exact text and edits;
  Seedream 5.5 and Nano Banana 3 are candidates for looks-led stills.
- No cheap tiers (4db): Kling 3.0 Turbo, Veo Lite, Seedance Flash and
  Draft as finals, Wan 2.6 and 2.7 get no row. Seedance 2.5's 480p
  draft may appear only as a draft step whose finish is the full model.
- No 4K unless the request carries the client's written ask (4dc).
- Plan on the API route and the API list price, never app credits.
- Cinema Studio requests always set the prompt language explicitly.

## Rules for every unit

- Read `higgsfield.ts`, `hf-types.ts`, `hf-catalogue.ts` and one
  `hf-rows-*.ts` first and follow their style exactly. Facts come from
  the study files or Higgsfield's current pages, named in a comment at
  the top of each file with the date read; a field nobody states is
  left absent, never guessed.
- Tests only with stand-ins: no paid call, no generation (4cy), no
  sign-in, no key in any file.
- Do not touch `film-plan.ts`, `hf-routing.ts`, `queue-film.ts` or
  `provenance.ts` (other units are editing them now).
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `pnpm install --frozen-lockfile`, media-gen typecheck and
  tests, `node tools/check-lines.mjs`, `npm run -s gen:check`, then
  `npm run check` in full with `STUDIO_ASSETS_OFFLINE=1`. Push as soon
  as the package tests pass.

## Units

- **HA1 Model rows and prices.** New `hf-rows-film-c.ts` and
  `hf-rows-picture-b.ts` for the models above that have no row yet,
  joined in `hf-catalogue.ts`; prices in `prices-higgsfield.ts` from
  the API list with the date read; update `catalogue-data.ts` (CB44's
  shot switch) so its rows match, with Happy Wan and the candidates
  marked as above. Existing rows whose facts the study corrected are
  updated in place, each change named in the report.
- **HA2 Tool adapters.** New `hf-tool-*.ts`: one typed adapter per
  tool the study found on the public API (background remover for image
  and video, the video remove-background model, Topaz image and video
  upscale, FPS boost, lip-sync, stem separation and video translation,
  and any Editing Room or Genjutsu action the API exposes). Each one:
  zod input from the documented fields, the estimate call before any
  paid submit, submit with an idempotency key, poll through the
  existing client, and a refusal in plain words. A tool that appears
  only in the connector catalogue, not on the public API, gets no
  adapter: list it in `hf-tool-index.ts` as "connector only" with the
  date read. Edit only `src/index.ts` (export lines) besides new files.

## Time, branch and report

- Time limit: 150 minutes.
- Branch: `claude/ha1-rows` or `claude/ha2-tools`. Push only to yours;
  no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, test counts, the full
  check result, the sources read with dates, and anything you could
  not do and why.
