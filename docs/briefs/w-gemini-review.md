ROLE: WORKER

# Brief: the creative director judges with Gemini 4 Carbon

Branch `claude/w-gemini-review`, from `claude/keen-hawking-l3f8cw`.
Report to the lead session `session_013JoX2eddMELLGbc2YcgGe7` with
`send_message`, and repeat the report as your final message.
Timebox: 90 minutes. Spend cap: $1.50 of Gemini calls in all.

## Goal (LEDGER 4kc)

The creative director's judgements come from Gemini 4 Carbon
(`gemini-4-carbon`), a model that sees pictures and video and hears
audio, not from a Claude session. Build the call, wire the pack to
it, and prove it on real work.

## Done when

1. `packages/media-gen/src/gemini-review.ts`: one function that sends
   a system text (the role and its frameworks), a task text, and any
   number of media files (jpg, png, webp, mp4, wav, mp3) to
   `gemini-4-carbon` with generateContent and returns the answer text,
   the token counts and the cost in USD from `usageMetadata`. Reuse
   `relay.ts`, `google-common.ts` and the pattern of `stt-gemini.ts`
   (inline data up to the 20 MB request limit; above it, refuse with
   a reason, or use the Files API if the docs you read say how). Send
   a `User-Agent` header (the relay refuses calls without one). Price
   row: $4 in, $20 out per million tokens, read 16 Dec 2026 from
   https://ai.google.dev/gemini-api/docs/pricing (check it, and any
   higher tier for long prompts; record what you read). Model name
   in one constant. Tests with a fake fetch: request shape, cost,
   refusals (no text, unknown file type, over the limit, HTTP error).
2. `tools/gemini-review.mjs`, run as `node --import tsx
   tools/gemini-review.mjs --role creative-director --task <task.md>
   [--frameworks a.md,b.md] [--media f1 f2 ...] --out <review.md>`.
   The system text is the role's `SKILL.md` plus the named framework
   files. The output file holds the answer verbatim, then the model,
   token counts and cost. It prints the cost.
3. `skills/creative-director`: one routing line in `SKILL.md` and a
   short section in `playbooks/review-decision.md` saying the
   judgement is made by Gemini 4 Carbon through this tool, the worker
   writes the task and files the answer verbatim, and never adds its
   own ranking. Keep SKILL.md at 250 lines or fewer.
4. Proof, real calls, inside the cap:
   - re-run the site-v3 picture review: task = the brief of
     `docs/reviews/site-v3-picture-review.md` (what to judge, the kill
     tests from `docs/reviews/site-v3-route-review.md` section 3),
     frameworks `critique-method.md`, `idea-evaluation.md`, media
     `site-v3/concepts/r1.jpg` and `r2.jpg` (fetch branch
     `claude/site-v3`), plus the business read section of its
     `site-v3/PICTURES.md` in the task. Save to
     `docs/reviews/site-v3-picture-review-gemini.md`.
   - one hearing check: render the `success` meaning in the `calm`
     and `bold` packs (`packages/studio/src/sound/pack-sound.ts`,
     `renderMeaning`) to wav, and ask the model to describe each and
     say which is calmer. Save to `lab/gemini-review/hearing.md`. Do
     not commit the wav files.

## Scope

In: the files above, a test file next to the new source, the media-gen
index export if needed. Out: everything else.

## Decisions made

- The model is `gemini-4-carbon` (Google: "our most capable reasoning
  model"; text, image, video, audio input). Not Argon (deprecated).
- The repo is public: no keys in files. The proxy injects the key.
- UAE only, British spelling, lines at most 80 characters, files under
  about 300 lines, functions under about 30.

## Checks to run

media-gen tests and typecheck, `node tools/validate-pack.mjs
skills/creative-director`, `node tools/check-lines.mjs`,
`node --test tools/*.test.mjs`.

## Report

Files, checks with results, the real cost of each call, and the
Gemini picture verdict in five lines. Push to your branch only; open
no pull request.
