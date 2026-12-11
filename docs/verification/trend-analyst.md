# Verification note: trend-analyst

## What was built

A role pack for the Trend and Culture Analyst: `SKILL.md`, 11
playbooks, 9 frameworks, one template (`trend-watch`), two worked
examples (Rimal Roastery, Sahaab Skin Clinic; both fictional),
2 checklists, `uae.md`, `tools.md`, `sources.md` (17 sources, all
read on 2026-12-06), and evals in `evals/trend-analyst/`: 11
scenarios, a rubric and 18 questions.

## Coverage map

- What "rising" means and how it is read from public figures:
  `frameworks/what-rising-means.md`, `frameworks/reading-public-figures.md`.
- The life of a sound, a format and a subject: `frameworks/trend-life.md`.
- Fit and risk for a brand: `frameworks/fit-and-risk.md`.
- Culture, calendar and sensitivities: `frameworks/sensitivity-screen.md`,
  `uae.md`, `playbooks/moments-next-30-days.md`.
- Speed: `frameworks/speed-and-timing.md`, `playbooks/ride-a-trend.md`.
- Rights: `frameworks/rights-in-trends.md`, `playbooks/vet-a-sound.md`.
- When not to follow: `playbooks/when-not-to-follow.md`.
- The weekly watch and open slots: `playbooks/weekly-trend-watch.md`,
  `playbooks/calendar-slots.md`.

## Checks

Line length passes. The pack validator needs the new pack row and the
`trend-watch` catalogue row from the roster unit; it was run against a
copy with those rows and passes apart from what that unit adds.

## What remains

Rows to confirm in the catalogue: the consumers of `trend-watch`, the
trend analyst as a consumer of `research-dossier` and `content-calendar`.

## Mastery build (2026-12-10)

Unit: small closes (licensed-field screen before a trend is used).
Branch `claude/mb-small-closes`.

- Second screen: `frameworks/sensitivity-screen.md` (licensed fields:
  creator, health claim, finance claim); `playbooks/ride-a-trend.md`
  step 3 and the "licensed field with a check missing" decision point;
  and the item in `checklists/pre-handoff.md`.
- Evals: scenarios 11 to 13 in `evals/trend-analyst/scenarios.md`,
  rubric entries in `evals/trend-analyst/rubric.md`, and questions
  Q19 to Q21 in `evals/trend-analyst/questions.md`.
- Still to measure: a fresh agent takes scenarios 11 to 13 and the
  three questions.

Update 2026-12-10 (V-research): NMA advertiser permit and visitor permit
pages read. No permit lead-time claim in this pack; nothing to change.

## Finishing pass (round 58, 2026-12-11)

Branch `claude/r58-trend-analyst`. Checked by automated readers; no
person checked anything.

- Pack now holds 16 playbooks, 12 frameworks, one template, two
  examples, 2 checklists, `uae.md`, `tools.md`, `sources.md` (22
  sources) and 10 eval files. The counts in "What was built" above
  are from the first build.
- Router: every file in the pack is linked from `SKILL.md`; no link
  in the pack is dead. No file was removed.
- Sources: every source in `sources.md` is cited by at least one file;
  none removed.
- Matrix `docs/standards/skill-matrix-trend-analyst.md`: each row
  gained a "Taught in" field naming the pack files that teach it. No
  state changed.
- Open: `evals/trend-analyst/scenarios.md` numbers scenarios 11 to 13
  twice (first set and second set); left as is, for the lead.
- Open: `SKILL.md` has the Account Manager "signs" the note and the
  strategist "reviews" it, and the checklist and template carry
  review and sign-off statuses; these are agency roles in the
  product, not a claim that a person checked this pack. Reported,
  not rewritten.
