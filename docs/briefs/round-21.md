ROLE: WORKER

# Brief: round 21 (leftovers from rounds 17 to 19; score the
# independent answers)

Owner direction (`LEDGER.md` 4dm, 4dq, 4cc): mastery measured, gaps
closed, packs that agree. These units close what the round 17 to 19
reports left open, and score the answers to the independently
written questions.

## Rules for every unit

- Touch only the files your unit names; other fixes go in your report.
- Facts carry a source and a date, or a `[judgment]` tag.
- Ledger rules win: no draft, Flash, Lite, Mini or 480p on client
  work (4db); no 4K without a written ask (4dc); Topaz dropped (4do);
  no paid generation (4cy, 4cn); confirmation first (4cz).
- All clients fictional. No claim of compliance or certification.
  British spelling. Arabic marked for the attested-usage check (4cx).
- Lines at most 80 characters, files about 300 lines.
- Checks: `node tools/check-lines.mjs`; for pack or eval files
  `pnpm install --frozen-lockfile`, `node tools/validate-pack.mjs
  --all` and `npm run -s gen:check`; for code, the package's
  `npm run -s typecheck` and `npx vitest run`, and the root
  `npm run typecheck`.
- Time limit 90 minutes. Branch `claude/r21-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## NM1. The regulator's current name across the packs

The UAE media regulator is the National Media Authority (NMA); the
compliance pack already says so (`skills/compliance/`). Replace
"Media Council" / "National Media Council" where it names today's
regulator; where it names an old document or a past act, keep the old
name with "(now the NMA)". Files: `copywriter/uae.md`,
`seo-specialist/uae.md`, `performance-lead/uae.md` and `sources.md`,
`graphic-designer/sources.md`, `compositor/sources.md` and
`frameworks/content-credentials-handback.md`,
`social-media-manager/uae.md`, `sources.md`,
`frameworks/creator-scoring.md`, `playbooks/creator-collaboration.md`,
`trend-analyst/uae.md` and `frameworks/rights-in-trends.md`,
`gulf-reader/tools.md`, `film-editor/sources.md`,
`project-manager/uae.md`, `uae-market/culture.md`,
`media-platforms.md`, `sources.md`, `community-manager/sources.md`,
`marketing-strategist/uae.md` (all under `skills/`). Not the creative
director's pack (another unit has it).

## CW2. Copywriter leftovers and the Arabic study

`skills/copywriter/` only. (1) "9 digits after 05" in
`examples/sahaab-landing-page.md` and
`frameworks/readability-scanning-microcopy.md`: it is 8. (2) The 12
gaps at the end of `docs/benchmarks/words/ws4-arabic-gulf-copy.md`
that fall in the copywriter pack: define "white dialect" in
`arabic-craft.md` (point to the gulf reader's register file by
name); say "dialect beats MSA" is claimed, not shown, with the one
measured test and a pointer to `testing-copy.md`; Gulf markets beyond
the UAE; positive Arabic craft (paired words, rhythm, reuse of a
known form); Arabic hook patterns for the first seconds; code-
switching in voice; and the rest of the list where the file is in
this pack. (3) The gaps in `docs/assessment/words/scores-copywriter.md`
that name a pack file: every Arabic line in an example marked for the
attested-usage check, a gender-neutral checklist that catches hidden
ـك forms, the lead phrase in a caption's first line, a filled case
row in the attention template, Arabic hooks written for Arabic, not
translated.

## HF3. Higgsfield and generation leftovers

(1) `skills/higgsfield/catalogue-picture.md`: remove the "cheap-first
path" (Z-Image Turbo, Soul at 720p) as a client route (4db); it may
stay as a fact about the catalogue. (2) Flare in
`skills/higgsfield/recipes-picture.md`, `marketing-and-ads-studio.md`
(Ads Studio's renderer is fixed to a Flare variant: say we do not use
it for client pictures, and why), `generation-specialist/playbooks/
choose-the-model.md`, `picture-prompt.md`, `settings-and-cost.md`:
Flare exists but is never offered. (3) `settings-and-cost.md`: a proof
clip is costed as one short clip. (4) `skills/higgsfield/
pricing-and-estimates.md`: the Plus credit is USD 0.049 (USD 49 for
1,000, plan page read 2026-12-11); Ultra USD 129 for 3,000; earlier
readings marked superseded; Remove Background, Outpaint and upscale
prices if a dated source gives them, else "not found". (5) The line
"example details are not defaults" in `generation-specialist/
frameworks/higgsfield-recipe-happy-wan.md`, `-pictures.md`,
`-tools-edit.md` and `playbooks/client-in-the-room.md`. (6)
`skills/costing-analyst/frameworks/rate-card.md`: the same dated
credit values.

## RT5. fal Wan 3.0 in the route table (code)

`packages/media-gen/src/route-table.ts` and its test: add the fal Wan
3.0 and Wan 3.0 Prime routes from the rows now in `prices-fal.ts`, so
`cheapestRoute` compares fal with Higgsfield for film from words and
from a still. Test that fal Wan 3.0 at 1080p is chosen over
Higgsfield's floor when its listed price is lower, and that a barred
row (4db) is never chosen.

## SI1, SI2, SI3. Score the independent answers

Score strictly as round 18 did: each rubric line 0 to 3, quoted words
for every mark below 3, the pack file that should carry each gap, the
four mastery areas (tools, why, using, proven), a mark out of 10.

- SI1: `docs/assessment/higgsfield/answers-iq-pictures*.md` against
  `evals/generation-specialist/rubric-iq-pictures.md`; output
  `docs/assessment/higgsfield/scores-iq-pictures.md`.
- SI2: `docs/assessment/words/answers-iq-hooks*.md` against
  `evals/copywriter/rubric-iq-hooks.md`; output
  `docs/assessment/words/scores-iq-hooks.md`.
- SI3: `docs/assessment/words/answers-iq-story*.md` against
  `evals/creative-director/rubric-iq-story.md`; output
  `docs/assessment/words/scores-iq-story.md`.

Edit nothing else.
