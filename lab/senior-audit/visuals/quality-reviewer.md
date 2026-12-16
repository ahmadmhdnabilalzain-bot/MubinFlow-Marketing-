# Live run: quality-reviewer, page-film review plan for the site-v3 hero

Model: Sonnet 5.5 subagent (in session). Date: 2026-12-16.
Prompt files: skills/quality-reviewer/SKILL.md,
playbooks/review-a-page-film.md (and the links it needs). Not in this
checkout: the built page, films, stills. The run said so and marked
every "seen" item `not checked: build absent`. No model call made.

## Scenario

Write the page-film review plan for the R1 hero (two product screens,
a moving trail, six dark panels): films, script, size, rate, questions
for the seeing model, frame checks, meters, verdict shape, record.

## Expected (the senior bar)

Per-device and per-language films plus a reduced-motion film; a fixed
script; readable size; higher rate on motion clips; two passes; frame
check before citing; meters for numbers; `return` or `hold`, never a
`pass` from film alone; a record.

## Actual (summary)

Five films, a twenty-second script, recording size set to the viewport,
two fast clips, a blind pass then thirteen page-specific questions with
time and quoted words, frame checks (panel count, colour share, trail
end, flat region), a meter list, verdict `return` or `hold`, a record,
and hero-specific seeded faults for calibration.

## Did the playbook carry the answer?

- Films, size, two passes, frame check, record: yes in outline.
- Script: mostly; nothing for a scroll-driven scene or reaching Arabic.
  Fixed: new section.
- Rate: no numbers (acceptable as judgment); cost quoted at default
  only. Left as judgment.
- Questions: no page-specific list. Fixed: the section names the kinds.
- Frame checks: no means for counts, colour share or flat regions.
  Fixed.
- Verdict: conflict (`return` only) with the sheet's pass, return,
  hold. Fixed: step 8.
- Gaps fixed: GPU gate pointer, fallback stills, one-family calibration
  stays provisional, Arabic mirroring rule, sideways scroll from the
  eight-width render.
- Open: no page-film record template (the finished-film template is
  for video); the run's list of meter names stays in `web-qa.md`.

## Changes made after the run

`playbooks/review-a-page-film.md`: step 8 verdict, new section "A hero
with a scroll-driven scene".
