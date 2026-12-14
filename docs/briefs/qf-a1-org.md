ROLE: WORKER

# Quote flow, unit A1: org files, generated code and tests

Read `docs/briefs/qf-common.md` first. Branch: `claude/qf-a1-org`.

## Goal

The org files give the order of section B1 of the design map for a
social-media client, with the reviewers of B2. Done when the lifecycle
needs, reviewers and acceptance gate match B1, B2 and E1 to E8, the
generated contract files are regenerated, `org/category-rivals.json`
exists and is checked, and every test you broke is fixed to the new
order (not skipped).

## In scope

`org/lifecycle/*.json`, `org/artifacts.json`, `org/product.json`,
`org/services.json` if the path needs it, new
`org/category-rivals.json` (shape: per category, five accounts with
handle and reason, `readOn`, `signedBy`; no client names, use
categories only, accounts may be left as an empty list with a
`pending` note), `tools/check-org.mjs` (and its test), files produced
by `npm run gen`, and the tests under `packages/engine/tests`,
`packages/marketing/tests`, `packages/signup/tests` that the new order
breaks.

## Out of scope

`skills/` (unit A2), plus the shared out-of-scope list. No change to
engine logic in `packages/*/src` except generated files; if a test can
only pass with a logic change, stop and report it.

## Steps

1. Apply C1 of the design map, file by file.
2. `npm run gen`; then `npx vitest run` in `packages/engine`,
   `packages/marketing`, `packages/signup`; fix the tests to the new
   order.
3. Add the rivals file and its check (fresh within 45 days unless
   `pending`).
4. Run the checks of the common brief.
