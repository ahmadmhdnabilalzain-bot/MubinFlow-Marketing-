ROLE: WORKER

# Brief: round 12 (limits from the makers, fal names, spend hosts)

Owner direction (`LEDGER.md` 4dm, 4dn, 4do): Higgsfield mastery to 10
of 10, far more work in parallel; Topaz dropped; fal.ai is a route.
Round 10 checked each film dialect against its maker and found the
limits and multi-shot rules out of step with the makers.

## Rules for every unit

- Facts come from the maker's own pages or the repo's dated study
  files (`docs/benchmarks/makers/`), named with the date read. A fact
  nobody states is marked "not found", never guessed.
- No paid call, no generation, no sign-up, no key in any file.
- Touch only the files your unit names. In a package `src/index.ts`
  add export lines only.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `pnpm install --frozen-lockfile`; the package's
  `npx tsc --noEmit` and `npx vitest run`; `node tools/check-lines.mjs`;
  `npm run -s gen:check`. Do not run the full `npm run check`.
- Time limit 90 minutes. Branch `claude/r12-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks you ran and their results, and what is not done.

## Units

- **DV4 Limits and multi-shot from the makers.** In
  `packages/media-gen/src/prompt-limits.ts`,
  `prompt-film-check.ts` and their tests: MiniMax prompt cap 7,000
  characters and references 9 images, 3 videos, 3 audio (12 in all)
  with roles reference, first frame, last frame; Kling cap 3,072
  (keep 2,500 as the advised length if the file has that notion);
  Wan seconds by version (Wan 3.0 up to 30, Wan 2.7 2 to 15); add
  Kling and Wan to `MULTI_SHOT` and take MiniMax out (no multi-shot
  documented for H3). Sources: the header comments in
  `prompt-dialect-kling.ts`, `-minimax.ts`, `-wan.ts` and
  `docs/benchmarks/makers/video-*.md`. Also make Veo speech possible
  in its own form (`the man says: ...`): add what the shot grammar
  needs in `prompt-grammar-shot.ts` without changing other families'
  output, and drop the Veo `fault-dialogue-form` warning when it is
  met. All existing prompt tests must still pass unchanged except
  those that assert the old limits.
- **FA2 Hidden names and the last fal rows.** Add "minimax",
  "alibaba", "happy wan" and "bria" (and spellings the test needs) to
  `packages/contract/src/marketing-hidden-names.ts`, then add the fal
  rows for MiniMax H3, Happy Wan and Bria film to
  `packages/media-gen/src/prices-fal.ts` from
  `docs/benchmarks/makers/fal-gaps.md`, with tests. Files: those two,
  their tests.
- **TK2 TikTok business scopes in the session.**
  `packages/connect-tiktok/src/session.ts` splits the scope string on
  commas, as the content API returns it. The API for Business returns
  scopes as numeric ids (see the comment in `spend-join.ts`). Read the
  Business API OAuth pages, make the session read both forms, and test
  both. Files: `session.ts`, its test.
- **SW2 Stored spend watch in the tool host.**
  `packages/marketing/src/marketing/services/toolhost-report-spend.ts`
  still calls the old `spendWatch`. Switch it to `spendWatchStored`
  (engine), with the campaign lookup and alarm store as host seams on
  the tool host's options, refusing in plain words when the host gave
  none. Files: that file, the tool host options type it uses, tests.
