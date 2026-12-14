ROLE: WORKER

# Quote flow, unit A2: the packs say the new order

Read `docs/briefs/qf-common.md` first. Branch: `claude/qf-a2-packs`.

## Goal

Every pack that describes the path to the quote says the order of
section B1 of the design map and the reviewers of B2. Done when every
place listed in C2 (except costing-analyst) is rewritten, no pack
still describes the six-reviewer recommendation, nine assessments
before the quote for a social client, a per-client rival search, or
planning after acceptance, and the validator passes on every pack you
touched.

## In scope

`skills/*` except `skills/costing-analyst/` and
`skills/document-shapes/`; `evals/` for the packs you touch; files
produced by `npm run gen`.

## Out of scope

`org/` and `packages/` (unit A1), plus the shared out-of-scope list.

## Steps

1. Apply C2 of the design map. Grep all packs for `win-plan`,
   `proposal`, `rival-find`, "six reviewers", "after the client
   chooses" and the old order; fix each to the new one.
2. Account-manager: the quote is `agency-recommendation`, made after
   `cost-model` is signed, three packages of 12, 16 and 20 pieces.
3. Social-media-manager: the calendar runs once before the quote for
   the 20-piece package; rivals come from `org/category-rivals.json`.
4. Trend-analyst: a playbook to refresh the rivals file monthly.
5. Generation-specialist, graphic-designer, sound-designer: they
   write the final prompt before the quote; nothing is generated until
   the client accepts. Plan a month's pieces of one kind in one run.
6. `node tools/validate-pack.mjs skills/<id>` per pack, then the
   checks of the common brief.
