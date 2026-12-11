# Verification note: logo-designer

A role pack for the Logo and Identity Designer, `skills/logo-designer/`,
with its evals in `evals/logo-designer/`. Built from
`docs/benchmarks/logo-identity/`.

## What was built

- `SKILL.md` with the router, principles, definition of done, acting
  alone and escalation.
- 10 playbooks, 8 frameworks, one review template (the size test
  sheet), two worked routes, 2 checklists, `uae.md`, `tools.md` and
  `sources.md` (17 sources, reached on 2026-12-11 by search summary).
- Evals: 11 scenarios and a rubric.
- Org entries: `org/org.json`, `org/runtime.json`, `org/packs.json`
  and `org/release-policy/logo-designer.json`.

## Coverage map

- Process (brief, search, two routes, tests, one revision,
  acceptance): `playbooks/open-the-job.md` to `accept-and-build.md`.
- Arabic and Latin together: `frameworks/arabic-latin-pairing.md`.
- File matrix and the brand kit: `frameworks/file-matrix.md`,
  `tools.md`.
- Guidelines for a logo-only sale: `playbooks/short-guidelines.md`.
- Trade mark hand-over note: `frameworks/trade-mark-hand-over.md`.
- No dead ends: `playbooks/when-a-step-fails.md`.

## Checks

`node tools/validate-pack.mjs skills/logo-designer` and
`node tools/check-lines.mjs` pass. The results of the full set are in
the lead's report.

## What remains

- Every external fact is from a search summary and is tagged for a
  re-read before it is quoted to a client.
- The templates and finished examples of `logo-brief` and
  `logo-routes` wait for their catalogue rows (unit RO1): the field
  lists are in `frameworks/brief-and-routes-fields.md`.
- The file matrix marks formats the brand kit writers of unit LF1
  add; the pack says to check each build's manifest.
