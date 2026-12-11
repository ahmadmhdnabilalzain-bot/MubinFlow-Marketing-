ROLE: WORKER

# Brief: round 18 (score the second answers, fix the words packs)

Owner direction (`LEDGER.md` 4dm, 4dq, 4dn, 4cc): mastery measured,
not described, for the media and for the words. Round 15 wrote second
blind answers for Higgsfield and independent questions; round 16
studied copy, story and hooks (`docs/benchmarks/words/`), wrote blind
answers (`docs/assessment/words/answers-*.md`) and mapped the packs'
contradictions (`docs/assessment/words/consistency.md`).

## Rules for every unit

- Touch only the files your unit names; other fixes go in your report.
- Facts carry a source and a date, or a `[judgment]` tag. A figure on
  what works names who measured it, on what, and when.
- Ledger rules win: no draft, Flash, Lite, Mini or 480p on client
  work (4db); no 4K without a written ask (4dc); Topaz dropped (4do);
  no paid generation (4cy, 4cn); confirmation first (4cz).
- Books and courses: ideas in our own words, cite the work, at most
  one short quoted line. Never copy an ad's script.
- All clients fictional. No claim of compliance or certification.
  British spelling. Arabic marked for the attested-usage check (4cx).
- Lines at most 80 characters, files about 300 lines (split into
  `-b`, `-c` parts if needed).
- Checks: `node tools/check-lines.mjs`; for pack or eval files
  `pnpm install --frozen-lockfile`, `node tools/validate-pack.mjs
  --all` and `npm run -s gen:check`.
- Time limit 90 minutes. Branch `claude/r18-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## Strict scoring (SC, WR)

Score as a 20-year senior would: each rubric line 0 to 3 (0 missing
or wrong, 1 named but thin, 2 right, 3 right with the senior's reason
and numbers). Turn the total into a mark out of 10. Quote the
answer's words for every mark below 3 and name the pack file that
should have carried the point. Do not fill a gap from the pack. End
with a table per scenario (mark, three biggest gaps) and the four
mastery areas (knowing the tools, knowing why, using the tools,
proven mastery) out of 10 with evidence. For a second answer, add a
column with the first round's mark from the matching
`scores-*.md` and say what moved and why; note any rubric line that
changed since (round 14 updated rubrics to the ledger). Touch only
your output file(s).

- **SC1** `docs/assessment/higgsfield/answers-hf-r2.md` against
  `evals/generation-specialist/rubric-hf.md`. Out:
  `docs/assessment/higgsfield/scores-hf-r2.md`.
- **SC2** `answers-hs-r2.md` and `answers-hs-r2-b.md` against
  `rubric-hs.md`. Out: `scores-hs-r2.md`.
- **SC3** `answers-method-r2.md` and `-r2-b.md` against
  `rubric-method.md`. Out: `scores-method-r2.md`.
- **SC4** `answers-bar-media-4k-r2.md` against `rubric-bar.md`,
  `rubric-media-repos.md` and `evals/higgsfield/rubric-4k.md`. Out:
  `scores-bar-media-4k-r2.md`.
- **WR1** `docs/assessment/words/answers-creative-director*.md`
  against the `evals/creative-director/` rubrics that cover those
  scenarios (find them by scenario id). Out:
  `docs/assessment/words/scores-creative-director.md`.
- **WR2** `docs/assessment/words/answers-social*.md` against the
  `evals/social-media-manager/` rubrics that cover them. Out:
  `docs/assessment/words/scores-social.md`.

## Answers to the independent questions (IA)

Answer as the agent would, reading only the agent's own pack and the
shared packs its `SKILL.md` links. Do not open any `rubric*.md`,
anything in `docs/assessment/` or `docs/benchmarks/`. Write each
answer in full, as handed over. No scoring.

- **IA1** generation specialist:
  `evals/generation-specialist/scenarios-iq-pictures.md`. Out:
  `docs/assessment/higgsfield/answers-iq-pictures.md`.
- **IA2** generation specialist: `scenarios-iq-film.md`. Out:
  `docs/assessment/higgsfield/answers-iq-film.md`.
- **IA3** copywriter: `evals/copywriter/scenarios-iq-hooks.md`, the
  copy itself in English and Gulf Arabic. Out:
  `docs/assessment/words/answers-iq-hooks.md`.
- **IA4** creative director: `evals/creative-director/`
  `scenarios-iq-story.md`. Out:
  `docs/assessment/words/answers-iq-story.md`.

## Words pack fixes (WF)

The lead accepts the owner map in section 5 of
`docs/assessment/words/consistency.md`: one owner file per topic, the
others carry one sentence and a link. Numbers come from the studies
in `docs/benchmarks/words/` (WS1 to WS5), not from the old packs;
where a study found a pack figure wrong (for example "most viewers
watch muted on every platform", or a hook window the platform pages
do not support), the study wins and the old line goes. Fill each gap
the studies' "What our packs lack" sections name for your pack, with
sources. Each unit edits only its own pack:

- **WF1** `skills/copywriter/`: the hook list (merged, with a count
  rule), beat budget, video ending, calls to action, long-form,
  founder and creator scripts, persuasion versus manipulation, and
  the copywriter rows of consistency C1 to C14 and D1 to D9.
- **WF2** `skills/creative-director/`: the hook-window table, brand
  timing, story shape by length (0 to 90 s and long form), series
  and episodic story, emotion versus information, hero story, award
  criteria from the WS2 study, and the creative-director rows.
- **WF3** `skills/social-media-manager/`: the case for attention,
  retention diagnosis table, noise and sample floor, platform hook
  guidance for LinkedIn, Snap and X, paid-partnership wording, and
  the social rows.
- **WF4** `skills/taste/`: signs of a weak hook, script and story
  (taste signs and a score-sheet line), the rival test as one line
  linking the five-part test, and the taste rows.

## Other fixes

- **CP1 UAE media regulator name.** Files: `skills/compliance/` only.
  The WS5 study found the pack says "Media Council" where the current
  body may be the National Media Authority, with an advertiser permit
  from 1 February 2026. Check the regulator's own pages and dated
  news, fix the name and permit facts with sources, and list other
  packs that need the same change (do not edit them).
- **GX1 generation pack conflicts.** Files:
  `skills/generation-specialist/examples/sahaab-picture-set.md`,
  `examples/daleel-technician-plate.md`,
  `playbooks/batch-variants-and-localisation.md`,
  `playbooks/choose-the-model.md`,
  `frameworks/higgsfield-recipe-seedance.md`,
  `frameworks/film-lessons.md`, and `skills/higgsfield/`
  `seedance-2-5.md`. Remove GPT Image 2.6 Flare from the examples
  (4db); batch step 6 crops or extends to a new ratio (4df), with a
  re-make only as a stated fall-back; one rule for GPT Image quality
  (high first, max only when high fails the accept rows); settle
  Seedance 2.5 `end_image` from the dated schema note in the pack;
  film-lessons: words marked "to test" are not in the lint list.
