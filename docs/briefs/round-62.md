ROLE: WORKER

# Round 62: a Producer-Director agent

Base `claude/r62-base`. Branch `claude/r62-<unit>`. Push only there; no
pull request. Time: 90 minutes. Run `pnpm install --frozen-lockfile`
before the tool tests. Report to `session_013JoX2f6CmJZ8tHqNeYqcwr`
with send_message: what changed, checks with counts, anything open.
Every unit runs on Sonnet (4ew). Units P1 to P4 start after P0 merges.

## Why

The owner's bar (LEDGER 4ex, 4ey) is the world's top tier: a film
planned as a major studio's producer and director of photography plan
it. Today the `production-plan` is written by the graphic designer
from the shared `video-production` pack, and no agent chooses a camera
and lens language, designs coverage scene by scene, budgets takes or
plans a campaign's deliverables. The new agent owns that.

## Decisions made

- Id `film-producer`, title "Producer-Director", group `creative`,
  reports to `creative-director`, manages none, placed by the lead.
- It produces `production-plan` for every media piece (film, motion,
  generated pictures, voice and sound). `graphic-designer` leaves the
  producer seat and joins the reviewers (for still pieces);
  `generation-specialist` and `film-editor` stay reviewers;
  `creative-director` still signs. It consumes `creative-brief`,
  `video-brief`, `brand-guidelines`, `arabic-brand-sheet` and the
  estimate; `generation-specialist` turns its plan into the
  `generation-plan`.
- Generated footage is the main route; a filmed shoot is planned to
  the same standard when the brief calls for one.
- The pack teaches judgement for both: what a real camera, lens and
  light would do, and how to ask a model for that look.

## P0: wiring and the pack's frame

- `org/org.json`, `org/artifacts.json`, `org/packs.json` and any
  generated file (`npm run gen`, `node --import tsx
  tools/build-agents.mjs`), and every check or test that names the
  producer of `production-plan` (grep packages and tools). Keep the
  contract's shape; change only who produces.
- `skills/film-producer/SKILL.md` to the pack standard
  (`docs/standards/`): role, principles, definition of done, acting
  alone, escalate, and a router that links exactly these files, which
  P1 to P4 write (create each as a stub with a title and a
  "Being written in round 62" line so the pack validates):
  - P1 `frameworks/camera-and-lens-language.md`,
    `frameworks/light-design.md`, `frameworks/angle-and-meaning.md`,
    `frameworks/format-and-look.md`;
  - P2 `playbooks/design-coverage.md`,
    `playbooks/dialogue-and-action-coverage.md`,
    `frameworks/takes-and-attempt-budget.md`,
    `playbooks/previs-and-storyboard.md`;
  - P3 `playbooks/plan-the-deliverables.md`,
    `frameworks/durations-and-versions.md`,
    `playbooks/write-the-production-plan.md`,
    `templates/production-plan.md`, `examples/` (two filled plans);
  - P4 `playbooks/plan-a-cinema-trailer.md`,
    `playbooks/plan-a-hero-film.md`, `frameworks/studio-standards.md`,
    `uae.md`, `tools.md`, `sources.md`.
- Move `skills/graphic-designer/playbooks/plan-a-media-piece.md`'s
  teaching out of the designer's router: the designer now reviews.
  Leave a one-line pointer to `film-producer`.
- `evals/film-producer/questions.md` (10 questions on the role and
  hand-offs) and `docs/verification/film-producer.md`.

## P1 to P4: the craft

Write only your unit's files, replacing the stubs; do not edit
SKILL.md (send the lead any router line change). Each file teaches
what a top producer or director of photography does, with numbers:
focal lengths and what they say, sensor and format, aspect ratios,
frame rates and shutter, lens families (spherical, anamorphic,
vintage), light ratios and colour temperature, shot size and angle by
meaning, the 180-degree rule, coverage patterns, shots per minute by
genre, attempt counts per shot class, deliverables per platform and
duration, and how each becomes words a video model obeys (pointing to
`generation-specialist` files by name). Cite each fact in
`sources.md` style ([S1]...), mark judgement as [judgment]. Add 6 to
10 questions on your files in `evals/film-producer/questions-p<N>.md`
with a matching `rubric-p<N>.md`. P4 sets the bar: the trailer and
hero-film playbooks must plan to a major studio's release standard.

## Rules

Clients invented; no third-party franchise or character as subject.
No claim of compliance, certification or regulator acceptance; no
person checks (4er); the client releases (4a). Lines at most 80
characters, files about 300 lines, British spelling. No paid calls.

## Checks

`node tools/validate-pack.mjs skills/film-producer` (and `--all` for
P0), `node tools/check-lines.mjs`, `node --test tools/*.test.mjs`;
P0 also `npm run gen` (no diff after commit) and the typecheck and
vitest of every package it touched.
