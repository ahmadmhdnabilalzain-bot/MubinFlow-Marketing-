ROLE: WORKER

# Round 39: an honest skill matrix for every agent and the app

Read `CLAUDE.md` first. Your unit is named in the message that
started you. Branch `claude/r39-<unit>` in lower case; push only
there; open no pull request. Report to the lead session named in
that message, with `send_message`: what changed, the checks you ran
and their result, and anything the brief got wrong.

## Why

The owner asked whether the rest of the app is built perfectly. It
is not: packs pass their format checks, but craft is little proven
(one case study scored 5 to 7 of 10; the owner rated the web
developer at 5%). The owner expects mastery from every agent
(LEDGER 4en, 4eo). Round 38 wrote the first two matrices:
`docs/standards/skill-matrix-web.md` and `skill-matrix-logo.md`.
Read both; copy their shape exactly (the seven fields per row, the
meaning of `built`, the summary line). This round gives every other
agent, and the app itself, the same honest measure.

## Rules

- A row is `built` only if its proof could be run today with a named
  tool or test and the pass line read from the output. Knowledge in a
  pack alone is at most `partly built`. Be strict; the owner wants
  the truth, not a good-looking count.
- The pass line is master level: the work a leading agency in that
  discipline would sign. Name the reference standard for each row
  (a public body of work or a published method, technique only).
- Every `Backed by` path must exist. Gaps name what is missing.
- Websites only for web work (4eo). British spelling; no claim of
  compliance. Lines at most 80 characters.
- One file per agent: `docs/standards/skill-matrix-<agent-id>.md`.
  Do not edit `skill-matrix-web.md` or `skill-matrix-logo.md`.

## Units

- **MX1.** managing-director, account-manager, client-onboarding,
  marketing-strategist, project-manager, operations-manager. Also
  owns `tools/skill-matrix.test.mjs`: extend it to check every
  `docs/standards/skill-matrix-*.md` file (the others' files land
  later; the test must pass on whatever files exist).
- **MX2.** creative-director, copywriter, graphic-designer,
  arabic-editor, gulf-reader.
- **MX3.** social-media-manager, community-manager, trend-analyst,
  performance-lead, ppc-specialist.
- **MX4.** seo-specialist, cro-specialist, crm-email-specialist,
  marketing-analyst, costing-analyst.
- **MX5.** generation-specialist, film-editor, colourist,
  sound-designer, compositor.
- **MX6.** business-kit-designer and quality-reviewer, then
  `docs/standards/skill-matrix-app.md` for the product itself: what a
  client and the operator meet (sign-up, set-up, questions, plan and
  pay, work and review, figures, orders and invoices, operator
  screens, Arabic, phone, speed, accessibility, look). Use
  `org/product.json`, `apps/web` and the screens that exist; the look
  is measured against LEDGER 4el.

Each unit ends its report with a table: agent, rows, built, partly,
not built.

## Time

90 minutes. Push work in progress at least every 30 minutes. Checks:
`node tools/check-lines.mjs`, `node --test tools/skill-matrix.test.mjs`.
