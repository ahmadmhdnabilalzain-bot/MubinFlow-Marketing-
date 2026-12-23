# W-GUIDES-BIND: every seat works from the pool's guides

ROLE: WORKER

Branch: the local branch `claude/w-guides-bind` in the worktree the lead
names. Commit there; do not push, open no pull request, start no
sub-session. Time limit: 3 hours. Report as your last message.

## Rules you need

Copy of `docs/briefs/attachments/lean-rules.md` applies; read it. Lines
at most 80 characters, files about 300 lines, functions about 30.
British spelling. UAE only. No client names, figures or secrets in
pushed files. Never skip, loosen or delete a test to get green. Delete
no folders. Publish, post and send nothing.

- 4zn: knowledge is handed over by the action in hand, by code,
  whatever the service ordered. "Every action should trigger something."
- 4zl: no agent makes or judges work on its own guess where the pool
  holds a guide; the work says which guide it followed.
- 4zo: a missing guide never stops an order: take the nearest guides,
  record the gap. Only our own tests are strict.
- 4zt: a call on an order that names no action is given the action of
  its step by code; a piece whose calls opened no guide is not shown.
- 4lc: no work beside the coded flow.
- 4kg: prove it live, with the real model, and file the output.

## What the lead measured

- `tools/actions-sites.test.mjs` is red on this tree: `social-direct`,
  `document-read` and `social-film-board` call a seat and are in no
  list of `org/action-sites.json`.
- `tools/lib/social-order-wiring.mjs` gives its `ACTIONS` only to the
  runner's agents. `claudeAsk` goes bare to the ideas, buyer, stranger,
  screens, lock and comment seats, the positioning draft and others.
  The scan passes the file because the words are in it somewhere: the
  scan reads files, not calls. That is the hole.
- `forCall` with nothing declared and step `social-ideas` or a draft of
  a film script returns no guide at all, with no gap recorded.
- `tools/social-film-board.mjs` runs script steps as `media-generation`.
  A script is the copywriter's work, its reading the creative
  director's. The seat was sent website and explosion pages.
- Retrieval by words sends `sources.md` pages (lists of links) and other
  crafts' pages: ten of them crowd out what matters.

## What to do

1. **By step, in the door.** Add `org/action-steps.json`: every step
   name a call carries on an order (`social-ideas`, `social-buyer`,
   `social-stranger`, `social-people-*`, `p*-draft`, the website, logo
   and document steps...) with its actions, judge or make, and its
   role. The door (`tools/lib/usage.mjs`, `model-door.mjs`,
   `actions.mjs`) uses it when the call declares none. A call's own
   declaration wins. A step in no list on an order's call: take the
   role's nearest action, and record the gap (`undeclared step`).
   Mind both names: `withUsage`'s step and `claudeAsk`'s step.
2. **The right guides, not all.** The four blanket actions of the social
   wiring give a carousel's repair the whole film-script shelf. Narrow
   by the piece's kind where the call knows it (post, carousel, reel).
3. **Missing actions.** Where no action fits (choosing campaign ideas,
   reading as the buyer, reading as a stranger, campaign directions),
   add it to `org/actions.json` with the best guides the pool holds.
   Read those guides before you list them. Judge rows too.
4. **The film script.** `social-film-board.mjs` and
   `social-film-script.mjs`: roles and `film-script` action as above.
   Do not run the tool on our order: the owner refused that film.
5. **Retrieval.** Keep `sources.md` out of passages for a making or
   judging call, and other crafts' pages out unless the call's actions
   need them. Do not empty retrieval where no guide was opened.
6. **No receipt, not shown.** Where a social piece is filed for a
   reader (the accept and show path in `social-order-seams.mjs` and the
   order's pages), check its calls' usage lines: each making and
   judging call opened at least one guide. If not, the piece is
   remade through the flow, never silently shown. Keep the receipt
   (piece, step, guides opened, guides followed) with the piece.
7. **Tests that fail when it breaks.** At the call, not the file: drive
   every social seat with a stub at the model boundary and assert the
   guides in the text the model receives. A test that reads the code
   for step names and fails on one missing from `action-steps.json`.
   Plant each fault once and see it red.
8. **Live proof.** With an invented UAE business (not a real one, not
   ours): ideas, one carousel's words, one 30 second film script and
   its reading, real model. File in `lab/w-guides-bind/`: per call the
   step, role, guides opened and followed, and the text made. Read the
   script against the guides yourself and say honestly where it falls
   short.

## Files

In scope: the files named above, `org/actions.json`,
`org/action-sites.json`, the new `org/action-steps.json`,
`org/ledger-map/4vi-launch-terms.json` (evidence of 4zn, 4zt only),
their tests. Another worker is auditing `tools/lib/social*` at the same
time: keep your changes there small and in place, rename nothing.
Out of scope: `jobs/`, `HANDOVER.md`, `LEDGER.md`, website code beyond
the step list.

## Checks

`node --import tsx --test` on every test you touch and
`tools/actions-sites.test.mjs`, `tools/actions*.test.mjs`,
`tools/social*.test.mjs`; `npm run typecheck` of the packages you
touch; `node tools/check-lines.mjs`.

## Report

What was wrong, what changed (files), test counts before and after,
the live proof's table, what each social step now receives (guides, in
characters), what is still open.
