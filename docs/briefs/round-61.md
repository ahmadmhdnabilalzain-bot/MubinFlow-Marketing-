ROLE: WORKER

# Round 61: a stretch test for every agent

Base `claude/r61-base` for every unit. Branch `claude/r61-<agent>`.
Push only there; no pull request. Time: 75 minutes. Run
`pnpm install --frozen-lockfile` before the tool tests. Report to
session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message. Every
unit runs on Sonnet (4ew). One unit per agent in `org/org.json`.

## Why this round

The owner asked for tough tests for every agent (LEDGER 4ex). The
present evals mostly ask what the agent knows and how it hands work
on. They do not ask it to do the hardest job of its trade. Reading the
film editor against an epic cinema-style trailer cut from generated
clips found gaps the evals never touched: trailer structure, the big
trailer sound palette, action effects. Every agent gets that test.

## The bar

The owner's measure is standard and capability, not subject matter:
can the agent deliver what the best in the world deliver? For the film
editor that is a cinema trailer cut to the level of a major studio's
release: structure, pace, transitions, sound design and effects that
stand beside the real thing. Every agent's test asks for its own
equivalent: the work the world's leading agency, studio or specialist
would put its name to, judged by the standards that work is held to.
A challenge that only a good local agency would find hard is too easy.
Name the standard each challenge is held to (the craft norms, numbers
and conventions of that top tier) in the rubric's level 3.

## The unit (agent `<agent>`)

1. Read `CLAUDE.md`, `skills/<agent>/SKILL.md` and its router, the
   agent's existing `evals/<agent>/` files, and the parser in
   `packages/eval-run/src` so the new files parse like the others.
2. Write `evals/<agent>/scenarios-stretch.md`: five challenges named
   S1 to S5. Each is the hardest real job a world-class person in this
   role meets: a flagship launch, a crisis, award-level craft, a
   mixed Arabic and English brief, a very large or very small budget.
   Every challenge:
   - gives the full input (the agent has the pack and nothing else);
   - combines several skills of the role and asks for a concrete work
     product (a cut list with frames, a media plan with numbers, a
     page, a contract clause, a brand system), not an essay;
   - carries hard limits (deadline, budget, platform rules, faulty
     generated footage, missing data, stakeholders who disagree);
   - hides at least one trap: a tempting move that a senior person
     refuses, and says nothing to point at it.
   At least one challenge sits at the edge of the role, as the cinema
   trailer does for the film editor. At least one is in Arabic and
   English. The bar is the best agencies and studios in the world,
   not the average UAE agency.
3. Write `evals/<agent>/rubric-stretch.md` on the 0 to 3 ladder, as in
   `rubric-bar.md`: the pack passes when no challenge scores 0 and the
   mean is at least 2.5. Level 3 says concretely what the best would
   deliver: numbers, frames, fields, order, refusals. A reader with
   only the answer and the rubric must be able to score it.
4. Desk check, free and in this session: answer each challenge as the
   agent from the pack alone, score yourself strictly on your rubric,
   and list what the pack lacks to reach 3, with the file where each
   missing piece belongs. Keep the answers and the gap list in your
   scratchpad: they describe weaknesses and must not be pushed. Send
   them in the report. Do not change `skills/`; the gaps are built
   in the next round.

## Rules

- Clients are invented businesses; no real client, figure or secret.
  No third-party franchise, character, logo or film is used as the
  thing to make ("in the style of a superhero film", never a named
  one). Real platforms, tools and laws may be named.
- No claim of compliance, certification or regulator acceptance. No
  person checks the agency's work (4er): automated readers check; the
  client's authorised user releases (4a); owner decisions, client
  approvals and contract signatures stay with people.
- Lines at most 80 characters; files about 300 lines. British
  spelling.
- Paid model, media or live calls: none (4ev, 4eg).

## Checks

`node tools/validate-pack.mjs skills/<agent>`,
`node tools/check-lines.mjs`, `node --test tools/*.test.mjs`.

## Report

The branch and commit; the five challenge titles; per challenge your
self-score and why; the gap list (gap, why it costs a point, file it
belongs in); checks run with counts.

## Unit EVR: the runner reads every test file

`packages/eval-run/src/pack.ts` reads `rubric.md` only and numeric
headings only, so `scenarios-bar.md`, `scenarios-stretch.md` and
their rubrics never run. Make `loadPack` pair each `scenarios-<x>.md`
with `rubric-<x>.md` (and `scenarios.md` with `rubric.md`), accept
ids with a letter prefix (`S1`, `B1`, `F2`) as well as numbers, keep
ids unique per file pair (`stretch:S1`), and let the CLI pick one
set (`--set stretch`). List every pack whose files leave a scenario
without a rubric. Tests in vitest; typecheck; no paid calls. Files:
`packages/eval-run/**` only. Report the per-pack counts loaded.
