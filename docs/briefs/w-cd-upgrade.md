ROLE: WORKER

# Brief: give the Gemini creative director the knowledge it needs

Branch `claude/w-cd-upgrade`, from `claude/keen-hawking-l3f8cw`.
Report to the lead session `session_013JoX2eddMELLGbc2YcgGe7` with
`send_message`, and repeat the report as your final message.
Timebox: 2 hours. Spend cap: $2.00 of Gemini calls in all.

## Why

LEDGER 4kc: the creative director's judgements come from Gemini 4
Carbon through `tools/gemini-review.mjs`. Today that tool sends only
the role's `SKILL.md` plus one or two frameworks named by hand. The
knowledge the agency already has for judging work (the `taste` pack,
`design-foundations`, the business read, the honest-picture and
AI-asset frameworks) is not sent, and three subjects the current job
needs have no framework at all. The model has a 1M-token window and
costs $4 per million input tokens, so sending 60k to 120k tokens of
the right knowledge costs about $0.25 to $0.50 a call.

## Done when

1. **Review kits.** `skills/creative-director/review-kits.md` names,
   per kind of review, the files sent to the model, across packs:
   `route` (concepts and prompts), `picture` (stills and AI pictures),
   `render` (Blender and CG renders before the picture model), `film`
   (cuts and motion), `sound` (voice, music, effects), `web` (a page
   or hero as built). Each kit always includes `SKILL.md`,
   `industry-playbooks/know-the-business.md`, the relevant `taste`
   files (`score-sheet.md`, `great-visual.md`, `slop-picture-film.md`,
   `ai-tells.md`, `benchmark.md`, `gulf-cliches.md` as fits) and the
   creative director frameworks that fit (`critique-method.md`,
   `idea-evaluation.md`, `concept-routes.md`, `honest-picture.md`,
   `ai-asset-direction.md`, `imagery-motion.md`,
   `typography-arabic-latin.md`, `colour-accessibility.md` as fits).
   Read each file before you put it in a kit; only what serves the
   kind of review. Keep each kit under about 120k tokens (count
   characters / 4) and print each kit's size.
2. **Tool.** `tools/gemini-review.mjs` gains `--kit <name>` (reads
   the kit list; paths relative to `skills/`) and `--business <file>`
   (the client's business read, always sent when given). Unknown kit,
   missing file: refused with a reason. `--frameworks` still works.
   The output file records which files were sent. Tests for both.
3. **Three new frameworks** in `skills/creative-director/frameworks/`,
   each written from sources you read today (cite them in
   `sources.md` with new S-numbers that do not clash: check the
   highest in use first), at most about 150 lines, British spelling:
   - `sector-technology.md`: art direction for software, AI and SaaS
     brands: how category leaders present product (real interface,
     the product doing a job, restraint), the clichés (glowing brains,
     circuit boards, node networks, robots, blue swooshes), and how to
     judge a software hero.
   - `web-hero-direction.md`: judging a website hero and its picture
     or 3D scene: room for the headline and buttons, phone-first crop,
     Arabic mirror, contrast under text, motion on scroll, weight.
   - `cg-render-critique.md`: judging a Blender or CG render: light,
     materials, scale cues, edges, CG tells, counts and layout read
     from the scene, what to fix in the scene rather than in the
     picture model.
   Add each to the router in `SKILL.md` (keep it at 250 lines or
   fewer; reword a line rather than cut a rule) and to the right kits.
4. **Calibration**, real calls inside the cap: run the `picture` kit
   on `site-v3/concepts/a1.jpg` (round 0, rejected by the owner as a
   luxury object with nothing about technology; fetch branch
   `claude/site-v3`) and on `r1.jpg`, with the site-v3 business read
   from its `PICTURES.md`. Do not tell it the owner's verdict. Record
   in `lab/gemini-review/calibration.md` whether it now rejects a1 for
   the right reason, what it says on r1, the tokens and the cost.
5. One eval file `evals/creative-director/kits-questions.md` with five
   questions on the new frameworks, in the format of the others there.

## Scope

In: the files above. Out: `site-v3/`, every other pack's files (read
them, do not edit them), `packages/`.

## Decisions made

- Model and price are fixed by LEDGER 4kc; do not change them.
- UAE only; no other country's law, calendar or market. No claim of
  compliance or certification. Repo is public: no client names or
  figures. Lines at most 80 characters, files under about 300 lines.

## Checks to run

`node tools/validate-pack.mjs skills/creative-director`,
`node tools/check-lines.mjs`, `node --test tools/*.test.mjs`,
`npm run -s gen:check`.

## Report

Files, kit sizes, checks with results, calibration result and cost.
Push to your branch only; open no pull request.
