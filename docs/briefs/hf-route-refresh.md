ROLE: WORKER

# Brief: Higgsfield picture-model routing refresh (unit HR1)

## Goal

On 2026-12-10 the lead read Higgsfield's live model catalogue (the
read-only connector, `models_list type=image`). Its purpose lines say:

- GPT Image 2.6 (`gpt_image_2_6`): the default image model, "for every
  image request that meets no other entry's condition: photos, product
  shots, edits, text rendering, design, native animated GIF and SVG".
- Nano Banana 2.1 (`nano_banana_2_1`): "Only for a new cartoon or
  illustrated character, or when the user asks for Nano Banana 2.1. Not
  for photos, product shots, edits of a photo, or exact text."
- Seedream 5.5 (`seedream_5_5`): "Only for a character sheet, or an
  edit of a supplied image that must keep everything untargeted
  unchanged, including face edits on real photos."
- Soul 2.0: only a new photorealistic person from text. Recraft V4.1:
  only vector graphics, logos, icons, brand assets. Nano Banana 3 and
  GPT Image 2.6 Flare: only when asked for by name.

The packs still send product angles and photo edits to Nano Banana 2.1.
Make every pack route pictures by these purpose lines, dated
2026-12-10, with the catalogue as the source.

Done when: no pack file recommends Nano Banana 2.1 for a photo, a
product shot, a photo edit or exact text; the model-facts conflict note
in `skills/generation-specialist/frameworks/model-facts.md` is resolved;
evals that expect the old routing are corrected; all checks pass.

## Scope

In: `skills/generation-specialist/**`, `skills/higgsfield/**`,
`skills/gemini/nano-banana.md` (only where it describes Higgsfield
routing), `evals/generation-specialist/**`, `evals/higgsfield/**`.

Out: `packages/` (code). `packages/media-gen/src/hf-routing.ts` and
`hf-listed.ts` describe what the developer interface lists, which may
differ from the connector catalogue. Do not change code. If a pack line
and the code disagree after your edit, say which in the pack (the
developer interface and the connector catalogue are different routes)
and list the difference in your report for the lead.

## Rules

- CLAUDE.md "Worker" and "Everyone" apply: 80-character lines, files
  under 300 lines, SKILL.md under 250, British spelling, no claim of
  compliance or certification, no client names or figures beyond the
  repository's existing fixtures.
- Source: add one sources.md entry in each pack you change: "Higgsfield
  model catalogue, read through the read-only connector, 2026-12-10".
  You cannot read it yourself; quote only the lines above.
- No paid generation. Do not spend any credits.

## Checks

`node tools/validate-pack.mjs --all`, `node tools/check-lines.mjs`,
`node tools/check-org.mjs`, `node --test tools/*.test.mjs`,
`npm run gen` then `npm run gen:check` (run `CI=true pnpm install
--frozen-lockfile` first if needed).

## Branch, time, report

Branch `claude/hf-route-refresh` from the integration branch; push only
there; no pull request. Time limit 45 minutes. Report to the lead
session session_013JoX2f6CmJZ8tHqNeYqcwr with send_message: head, checks,
files changed, eval items changed, any pack-code difference.
