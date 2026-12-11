ROLE: WORKER

# Brief: round 11 (wiring, packs from the maker studies, blind tests)

Owner direction (`LEDGER.md` 4dm, 4dn, 4dl, 4do): Higgsfield mastery
to 10 of 10, far more work in parallel, direct routes to the makers
where Higgsfield's public API stops. Topaz is dropped. Round 9 left
maker studies in `docs/benchmarks/makers/` and direct adapters in
`packages/media-gen/src/` (`byteplus-*`, `sync-*`, `openai-current-*`,
`google-current-*`, `hf-happy-wan.ts`) that are not yet wired in.

## Rules for every unit

- Facts come from the maker's own current pages or the repo's dated
  study files, named with the date read. A fact nobody states is
  marked "not found", never guessed.
- No paid call, no generation, no sign-up, no key in any file.
- Touch only the files your unit names. In a package `src/index.ts`
  add export lines only.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `pnpm install --frozen-lockfile`; for code, the package's
  `npx tsc --noEmit` and `npx vitest run`; `node tools/check-lines.mjs`;
  `npm run -s gen:check`; for pack files
  `node tools/validate-pack.mjs --all` (new pack files must be linked
  from that pack's `SKILL.md`; you may edit the router lines of the
  `SKILL.md` your unit names). Do not run the full `npm run check`.
- Time limit 120 minutes. Branch `claude/r11-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks you ran and their results, and what is not done.

## Code (WR, TL, CD, EL)

- **WR1 Wire the direct adapters.** Add `"byteplus"` and `"sync"` to
  `ProviderId` in `types.ts` and key slots in `keys.ts`; remove the
  casts in `prices-byteplus.ts` and `sync-key.ts`. Wrap BytePlus
  (Seedream, Seedance), Sync, Nano Banana 3 (`google-current-image`)
  and GPT Image 2.6 (`openai-current-*`) as `MediaAdapter`s and
  register them where `prepare.ts` registers the others. Tests with
  stand-ins. Do not touch `hf-routing.ts`, `film-plan.ts` or
  `catalogue-data.ts`.
- **TL1 Minimum take length.** Storyboard shots of 2 to 3 seconds and
  `splitTakes` pieces such as 1.75 seconds fall below every model's
  minimum, so the film guard now refuses them. Make `splitTakes`
  (`film-chain.ts`) and the storyboard plan (`storyboard-plan.ts`,
  `storyboard-batch.ts`) produce takes at or above the chosen model's
  minimum from the rule table: join short pieces or lengthen and trim
  in the edit, never send a take below the minimum. Tests.
- **CD1 Catalogue corrections from the maker studies.** Apply the
  corrections in `docs/benchmarks/makers/video-index.md` and
  `docs/benchmarks/higgsfield/happy-wan-api.md` to
  `catalogue-data.ts`, `hf-rows-*.ts` and `prices-hf-new.ts`: Happy
  Wan and Prime prices by resolution, MiniMax tiers and prices, Kling
  reference counts and prompt caps, FLUX video sizes, no 2.39:1 where
  no maker offers it, Veo 3.1 no longer on the Gemini API. Keep the
  Happy Wan `needs` refusal until Higgsfield's REST body names are
  confirmed. Tests.
- **EL1 ElevenLabs prices re-read.** `eleven-prices.ts` holds a dubbing
  v1 rate (0.33) and a voice-changer rate (0.12 a minute) that
  `docs/benchmarks/makers/finish-eleven.md` could not confirm. Re-read
  ElevenLabs' own pricing and API pages, correct or mark each row, and
  add Gulf Arabic availability (dubbing, voice changer, text to speech)
  as stated or "not found". Files: `eleven-prices.ts`, its test,
  `finish-eleven.md`.

## Packs from the maker studies (PK)

The agent only reads its pack. Fold the studies into new pack files,
in our own words, each fact with its source and date, with "use it
for / avoid it for" lines and what to refuse.

- **PK1 Video makers** into `skills/generation-specialist/frameworks/`
  `makers-video*.md` from `docs/benchmarks/makers/video-*.md` and
  `samples-*.md` there.
- **PK2 Picture makers and finishing** into
  `skills/generation-specialist/frameworks/makers-picture*.md` and
  `makers-finish*.md` from `picture-*.md`, `finish-*.md` and
  `google-current-gaps.md`.
- **PK3 Higgsfield apps, presets, studios** into
  `skills/higgsfield/` (new files with prefix `apps-`) from
  `docs/benchmarks/higgsfield/apps-*.md`; link them from
  `skills/higgsfield/SKILL.md`.

PK1 and PK2 add their router lines to
`skills/generation-specialist/SKILL.md` just above the line
"Templates, checklists, examples:", kept together; the lead joins
them.

## Small units (AG, SP)

- **AG2 PPC specialist and `spend_watch`.** Same guidance as
  `skills/performance-lead/tools.md` has for `spend_watch`, written for
  the PPC specialist in `skills/ppc-specialist/tools.md`, with one
  scenario and rubric entry in `evals/ppc-specialist/` (create the
  files in the same shape as `evals/performance-lead/`).
- **SP1 Sample patterns figures.** Rewrite the figures in
  `skills/generation-specialist/frameworks/sample-patterns.md` from
  `prompt-method-evidence.md` (216 rows), keeping the file's shape;
  remove the pointer note once the figures are current.

## Blind answers (BA), the baseline score

Each BA unit answers eval scenarios as the agent would, reading only
`skills/generation-specialist/`, `skills/higgsfield/` and the shared
packs their `SKILL.md` files link. Do not open any `rubric*.md`,
`docs/assessment/` or anything under `docs/benchmarks/`. Write each
answer in full, as the agent would hand it over. Out:
`docs/assessment/higgsfield/answers-<set>.md`, one section per
scenario, ending with the pack files you used. No scoring.

- **BA1** `evals/generation-specialist/scenarios-hf.md` (HF1 to HF12).
- **BA2** `scenarios-hs.md` and `scenarios-method.md`.
- **BA3** `scenarios-bar.md`, `scenarios-media-repos.md` and
  `evals/higgsfield/scenarios-4k.md`.
