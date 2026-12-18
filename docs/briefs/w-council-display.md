ROLE: WORKER

# w-council-display: the council is told the display rules (4px)

Branch: claude/keen-hawking-l3f8cw (working tree only; the lead
commits). Report to the lead in this session.

## Goal

Owner rule 4px: everyone working on an order shares the same
knowledge; only the creative director's seat differs (Opus). The
concept maker is told, and the gate checks, two display rules the
council's seats are never told:

- 4is: a coming-soon product shows its name and a "Coming soon" mark
  only: no description, button, link, action or hover.
- 4qa: a product whose status in the order is live shows a visible
  "Live" mark, stated in `suite.how`; a product not live never shows
  it.

Tell the council the same rules, from one source, so a draft does not
have to be corrected later.

## Done when

1. The rule text lives in one place both sides read. The maker's
   wording is in `KEEP_NOTE` (`tools/lib/make-concept.mjs`); the
   council's facts are written in `packages/marketing/src/services/`
   (`COUNCIL_SYSTEM` and `suiteAsk` in `council-prompts.ts`, and the
   facts fill in `council-facts.ts`). Put the two rule sentences in a
   small exported constant in `packages/contract` (a new file, e.g.
   `marketing-suite-display.ts`, exported from the index via `pnpm
   gen`) and use it in the council prompt where the suite is stated.
   Do not edit `KEEP_NOTE` or anything in `tools/lib`: another worker
   owns those files now.
2. The council prompt stays within its 2000-character task limit:
   there is a test of that limit already (grep "2000" in
   `packages/marketing/tests/marketing/`); it must still pass. Trim
   other prose if needed without dropping any rule.
3. Tests, names starting "4px:", each planted (break, see fail,
   restore): the council system or suite ask carries both rule
   sentences.
4. Checks: in `packages/contract`: `npx tsc --noEmit -p .` and `npx
   vitest run`; in `packages/marketing`: `npx tsc --noEmit -p .`,
   `npx tsc --noEmit -p tsconfig.node.json`, `npx vitest run
   tests/marketing/council`; at the root: `node --test
   tools/*.test.mjs`, `node tools/check-lines.mjs`, `npm run -s
   gen:check`.

## Out of scope

Anything under lab/ or jobs/, LEDGER.md, org/, tools/ (another
worker is changing tools/lib now). No paid calls, no
commits. Lines at most 80 characters, functions about 30 lines, files
about 300. British spelling. Time limit 30 minutes.

## Report

Files changed, the plants, check output, anything you could not do.
