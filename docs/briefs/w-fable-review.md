ROLE: WORKER

# W-FABLE-REVIEW: can this system make the UAE's best agency? (4ve)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

You run on Fable by the owner's ruling (LEDGER 4ve), for this review
only. You read and judge; you change no product code.

## The owner's target, in their words

"My aim is to have the strongest, best marketing agency in the UAE
... once they start with us and they see the results, they will be
using us frequently, month after month, and they will talk to each
other about us ... We cannot compromise on any output ... optimizing
the workflow, the cache, the usage, the speed, like literally
everything is extremely important."

## What the system is

An AI agency: the agents (`org/`, `skills/<agent>/`), six services
(website, logo-and-identity, social-content, social-campaigns, seo-geo,
ugc-photo-video), a knowledge pool built per service from the packs
(`node tools/build-pool.mjs`, `org/knowledge-map.json`,
`org/knowledge-pool.json`, `pool/` after a build), one model door
(`tools/lib/model-door.mjs`, `tools/lib/claude-ask.mjs`,
`tools/lib/pool-retrieve.mjs`) that puts the service's pool before a
cache boundary, a pool exam (`tools/pool-exam.mjs`, `evals/`), order
machines and connectors (`packages/`), the web app (`apps/web`), the
plan (`docs/plan/phases.md`, `docs/plan/gaps-units.md`,
`docs/plan/rival-units.md`, `org/rival-gaps/`) and the rules in force
(`docs/ledger/rules-in-force.md`). Run `pnpm install` and
`node tools/build-pool.mjs` first; `npm run check` lists the checks.

## Questions to answer, with evidence (file and line)

1. Knowledge: is the pool shaped so agents use it, not only read it?
   How does an agent meet a reference (text, picture, video) today,
   and what would make it apply it? Compare: raw pictures to a vision
   model; structured written studies of each reference (as was done
   for videos with one report per video); a mix. Recommend one, with
   its cost per call and its effect on quality.
2. Quality: does the maker, reviewer and judge loop (Sonnet makes,
   Opus reviews, same knowledge) reach a senior agency's bar? Where
   does output fall short of what a top UAE agency delivers, per
   service? Read a few real outputs in `lab/` and `docs/verification/`.
3. Results and retention: what in the system makes a client see
   results month after month (reporting, learning from each client's
   own figures, growth loops)? What is missing?
4. Cost and speed: tokens per order, cache use (the cache records in
   `spend/*.jsonl`), latency, waste. Where can we save without losing
   quality?
5. Architecture and risk: will the code, with the planned units,
   carry this to launch and scale? What breaks first?
6. Against rivals (`org/rival-gaps/`, `docs/plan/rival-gaps.md`): where
   can we stand out, not only match?

## Output

A detailed plan: findings ranked by impact on the owner's target, each
with evidence, the fix, its size, its order and what it depends on;
then a sequenced roadmap in units that do not share files. Mark facts
and assumptions apart.

Write it to `lab/private/fable-review.md` (git-ignored: the repository
is public and weaknesses stay out of pushed files). Push nothing else.
Branch: none (this unit writes no repository file).
Then send the whole report to the lead by send_message to session id
session_01MHFn2qZfGw49HcEZ9PSRiG, in parts of under 60 KB, numbered.

Rules: no client names or figures; UAE only (4fq); no model or image
calls of your own beyond reading (no spend); no edits outside
`lab/private/`. Time limit 3 hours.
