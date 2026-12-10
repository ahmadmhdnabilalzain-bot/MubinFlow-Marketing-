# Verification note: out-of-home

Date of build and fact check: 2026-12-10. Branch
`claude/kb-out-of-home`.

## What was built
- Shared pack `skills/out-of-home/`: router, 15 topic files and
  `sources.md` with 32 sources (P 13, S 10, X 9).
- `evals/out-of-home/questions.md`: 34 factual questions.
- A pack entry in `org/packs.json`.

## Coverage map (brief topic, then file)
- Formats and network specs: formats-and-networks.md,
  reading-a-spec-sheet.md
- Seven-second loops: loops-and-motion.md
- Glance reading at speed: glance-reading.md
- Sun and glare contrast: type-and-contrast.md
- Day-part and weather content: daypart-and-weather.md
- Motion and sound-free rules: loops-and-motion.md
- Bilingual lockups at distance: bilingual-lockups.md
- Content approvals (owner, each emirate): approvals-and-permits.md,
  restricted-content-flags.md, landscape-and-owners.md
- Worked examples: worked-examples.md
- Delivery playbook: film-delivery-playbook.md
- Static and print: static-and-print-files.md

## Checks
- `node tools/validate-pack.mjs skills/out-of-home` and
  `node tools/check-lines.mjs`: see the final commit.

## What remains
- No UAE media owner's own spec sheet was readable; every figure is
  from industry documents or resellers and is a starting point.
- Several primary pages were not readable and are tagged
  `[unverified]`: the Dubai manual and resolution, the Dubai content
  guideline text, the Mada site, the Abu Dhabi media office guideline
  and the DoH food policy.
- No UAE brightness, roadside motion or Arabic legibility figures
  were found.
- Thresholds tagged `[judgment]` are working rules.
- Links to compliance, uae-market, platform-specs, video-production and
  measurement resolve when those packs merge.
