ROLE: WORKER

# Brief: prompts as a method (PM1 and PM2)

Owner (`LEDGER.md` 4dk): prompts are not copied. We reverse-engineer
why the best work works, generalise it into a method, and build every
prompt from the brief through that method, for any media type and any
model, including a kind of piece no sample shows.

Evidence to derive from (read before writing):
`docs/benchmarks/higgsfield/samples-*.md` (207 shot-by-shot
breakdowns), `docs/benchmarks/higgsfield-samples*.md`,
`skills/generation-specialist/frameworks/` (the anatomies, cookbook,
recipes, `sample-patterns.md`, `fault-catalogue.md`,
`camera-and-motion-words.md`), `skills/motion-design/`.

## The method, in outline (both units hold to it)

1. **Intent**: what the piece must make the viewer feel, know or do.
2. **Beats**: the change from first frame to last, as cause and
   effect.
3. **Shot spec**: per shot, model-free: subject and what holds true
   about it, the action with its cause, the camera move with start and
   end, the lens and framing, light (source, direction, quality, time),
   the setting, sound, the end state, and the constraints (brand, text,
   culture, rights).
4. **Grammar**: rules that turn a spec into words any model reads
   well: order, one move per shot, concrete nouns, cause chains,
   stated end states, measured quantities, what never to write.
5. **Dialect**: per model family only what differs: field names, word
   limits, reference syntax, what it ignores, its known faults.
6. **Check**: lint and the free pre-spend checks; after a take, the
   fault catalogue tells which layer to fix, never "reword and retry".

Reverse engineering runs the same layers backwards: any reference
piece (a sample, a competitor's advert, a client's example) is taken
apart into intent, beats and shot specs, so we can make its idea, not
its copy.

## Units

- **PM1 The method in the pack.** In `skills/generation-specialist/`:
  - New `frameworks/prompt-method.md` (split into `prompt-method-2.md`
    and so on if it runs long): the six layers above, each rule with
    *why it works* and the sample rows that show it, cited by file and
    sample number. Where samples disagree, say so. Rules apply to
    pictures, film, motion and sound, and say where they differ.
  - New `frameworks/prompt-reverse.md`: how to take any reference
    apart into the layers, with three worked examples from the
    breakdowns. Describe the samples in our own words.
  - Rework the `higgsfield-recipe-*.md` and `recipes-*.md` files so
    each example shows the method at work (spec, then grammar, then
    dialect), never a prompt to copy; remove "copy this" framing.
  - Link the new files from `SKILL.md` and its router.
  - New evals in `evals/generation-specialist/` named `*-method.md`:
    at least 10 scenarios, of which at least 5 are media or industries
    no sample covers (for example a clinic, a bank app, a perfume in
    Arabic, an outdoor billboard, a sound-only spot). The rubric fails
    any answer that reuses a recipe's wording instead of deriving it.
  - Checks: `node tools/validate-pack.mjs skills/generation-specialist`,
    `node tools/check-lines.mjs`, `npm run -s gen:check`,
    `node --test tools/*.test.mjs`.
- **PM2 The method in code.** In `packages/media-gen`:
  - One shared grammar for every family: new `prompt-grammar-*.ts`
    taking a model-free shot or picture spec to ordered clauses.
  - A thin dialect per family: new `prompt-dialect-*.ts` for Seedance,
    Kling, Wan and Happy Wan, Veo, Cinema Studio, MiniMax, GPT Image,
    Seedream and Nano Banana: only field names, limits, reference
    syntax and known faults. Route `buildPrompt` in `prompt-build.ts`
    through grammar then dialect; the existing family builders become
    dialects or are absorbed. Every existing prompt test keeps passing;
    where an output changes, say which test and why.
  - New `prompt-reverse-*.ts`: from a structured breakdown of a
    reference (the fields the sample files record) to a shot spec,
    refusing what it cannot know rather than guessing.
  - The shot spec stays model-free: a test builds one spec for three
    different families and checks that each prompt holds the same
    subject, cause, move and end state.
  - Do not touch `film-plan.ts`, `hf-routing.ts`, `queue-film.ts`,
    `provenance.ts`, `catalogue-data.ts`, `hf-rows-*.ts` or
    `hf-tool-*.ts` (other units are editing them). Edit only
    `prompt-build.ts`, the family builders you absorb, `src/index.ts`
    (export lines), and new files.
  - Checks: `pnpm install --frozen-lockfile`, media-gen typecheck and
    tests, `node tools/check-lines.mjs`, `npm run -s gen:check`, then
    `npm run check` with `STUDIO_ASSETS_OFFLINE=1`.

## Rules for both

- Tests and evals only: no paid call, no generation (4cy), no key.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- No copied prompts from any outside source; describe in our words.

## Time, branch and report

- Time limit: 180 minutes.
- Branch: `claude/pm1-method` or `claude/pm2-grammar`. Push only to
  yours; no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, check results, and
  anything you could not do and why.
