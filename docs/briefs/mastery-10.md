ROLE: WORKER

# Brief: Higgsfield mastery to 10 of 10 (round 9)

Owner (`LEDGER.md` 4dm, 4dl, 4dk): knowing the tools, knowing why
they work, and using them from our system must each reach 10 of 10.
Where Higgsfield's public API stops, we go direct to the maker. Prompts
are a method, not a library. Study files: `docs/benchmarks/higgsfield/`
(start at `index.md`, `coverage.md`, `arena.md`), and
`docs/benchmarks/higgsfield-tools.md`.

## Rules for every unit

- Facts come from the maker's or Higgsfield's current pages, named
  with the date read; a fact nobody states is marked "not found",
  never guessed. Describe samples in our own words; copy no prompt.
- No paid call, no generation (4cy), no sign-up, no key in any file.
  Read-only catalogue and schema calls are fine.
- Code units: read the existing adapters first (`openai-image.ts`,
  `google-image.ts`, `google-film.ts`, `eleven-*.ts`, `higgsfield.ts`,
  `keys.ts`, `http.ts`, `prices-*.ts`) and follow their style: zod
  input, the key opened through `keys.ts`, the price checked before
  the call, refusals in plain words, stand-in tests only. New files
  with your prefix; in `src/index.ts` add export lines only.
- Study units: new files only, with your prefix; the lead links pack
  files from `SKILL.md` (another unit is editing it).
- Do not touch `film-plan.ts`, `hf-routing.ts`, `catalogue-data.ts`,
  `hf-rows-*.ts`, `prompt-*.ts`, or anything under
  `skills/generation-specialist/frameworks/` that already exists.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `pnpm install --frozen-lockfile`; code units run their
  package typecheck and tests; everyone runs
  `node tools/check-lines.mjs`, `npm run -s gen:check` and, for pack
  files, `node tools/validate-pack.mjs --all`. Do not run the full
  `npm run check` (the lead runs it once for all units).

## Knowing the tools (KT)

- **KT1 Thin video models, from the makers.** Veo 3.1 (Google), Wan
  3.0 and Happy Wan (Alibaba), Kling 4.0 (Kling), MiniMax H3, Gemini
  Omni, FLUX video, Grok video: inputs, limits, prices, known faults,
  from each maker's own docs. Out: `docs/benchmarks/makers/video-*.md`.
- **KT2 Apps, presets and studios.** Every Higgsfield app, preset and
  studio, with full inputs from the read-only connector schemas or
  pages. Out: `docs/benchmarks/higgsfield/apps-*.md`.
- **KT3 Picture models, from the makers.** GPT Image 2.6 (OpenAI), Nano
  Banana 3 (Google), Seedream 5.5 (BytePlus), and Soul (Higgsfield):
  the API fields, limits, edit and reference rules, text and Arabic
  rendering notes, prices. Out: `docs/benchmarks/makers/picture-*.md`.
- **KT4 Finishing tools, from the makers.** Topaz (image and video
  upscale, frame rate), Sync (lip-sync), ElevenLabs (dubbing, voice
  change), background removal routes: the API fields, limits, prices.
  Out: `docs/benchmarks/makers/finish-*.md`.
- **KT5 More samples for thin models.** Public samples on the makers'
  own pages and galleries for the models `coverage.md` lists as thin,
  broken down shot by shot in the same format as the Higgsfield
  sample files. Out: `docs/benchmarks/makers/samples-*.md`.

## Knowing why (WH), new pack files only

- **WH1 Faults to causes.** Every fault seen across all sample files,
  traced to the layer that caused it (intent, beats, spec, grammar,
  dialect) and the fix. Out:
  `skills/generation-specialist/frameworks/fault-causes*.md`.
- **WH2 The Gulf and Arabic layer.** How the method changes for UAE
  pieces: Arabic text in pictures, right-to-left layout, Arabic voice,
  dress, settings, Ramadan and national days, what models get wrong.
  Out: `skills/generation-specialist/frameworks/gulf-method*.md`.
- **WH3 Motion and type.** The method for motion design and kinetic
  type, from the motion-design pack and the samples. Out:
  `skills/motion-design/method*.md` (new files only).
- **WH4 Sound.** The method for music, voice and effects: beats,
  timing to picture, loudness, Arabic voice. Out:
  `skills/generation-specialist/frameworks/sound-method*.md`.

## Using the tools (UT), new code files in `packages/media-gen`

- **UT1 BytePlus direct.** `byteplus-*.ts`: Seedream pictures and
  Seedance film through BytePlus's own API; `prices-byteplus.ts`.
- **UT2 Topaz direct.** `topaz-*.ts`: image and video upscale and
  frame-rate tools; `prices-topaz.ts`.
- **UT3 Sync direct.** `sync-*.ts`: lip-sync through Sync's API,
  joined to the facts in `lipsync-models.ts` (read, do not edit);
  `prices-sync.ts`.
- **UT4 OpenAI current.** `openai-current-*.ts`: GPT Image 2.6 and its
  edit and reference rules, beside `openai-image.ts` (read, do not
  edit); list what the existing adapter lacks.
- **UT5 Google current.** `google-current-*.ts`: Nano Banana 3 and Veo
  3.1 as the pages state them today, beside `google-image.ts` and
  `google-film.ts` (read, do not edit); list what they lack.
- **UT6 Happy Wan request.** Find Happy Wan's request fields from
  Higgsfield's console catalogue or API answers (read-only); if found,
  write `hf-happy-wan.ts` with a typed request and tests; if not,
  write what was tried in `docs/benchmarks/higgsfield/happy-wan-api.md`.
- **UT7 Storyboard through the checks.** In `storyboard-*.ts` (you may
  edit these), pass the film checks (`filmChecks`) on the storyboard
  path, so no storyboard reaches a paid create unchecked.

## Time, branch and report

- Time limit: 120 minutes.
- Branch: `claude/m9-<unit id in lower case>`, for example
  `claude/m9-kt1`. Push only to yours; no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you did, every file, check results, sources with
  dates, and what you could not do and why.
