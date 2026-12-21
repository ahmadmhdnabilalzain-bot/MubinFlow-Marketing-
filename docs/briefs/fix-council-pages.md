ROLE: WORKER

# FIX-COUNCIL-PAGES: a seat must not page knowledge it already holds

## Goal

FIX-COUNCIL-SPEED found that the council host serves the seat's
system text and data in 20,000-character pages through `artifact_read`.
The website door prefix is 407,684 characters, so a seat makes about
25 tool calls just to read it. A brainstorm ask then stops on its
30-turn limit ("limit: 30 turns"), and each ask carries about 1.5
million input tokens. If that prefix is already in the system prompt,
the paging repeats it, and that is pure waste.

Find out exactly what a council seat receives. Then remove any
duplicate reading, so the seat gets the same knowledge once.

## Done when

1. `docs/verification/fix-council-pages.txt` says, from the code and a
   real run, which bytes are in the system prompt, which are served
   through `artifact_read`, and whether they overlap.
2. If they overlap: what is already in the system prompt is no longer
   offered for paging, and the seat's instructions stop asking it to
   read it. The knowledge stays byte-identical: the prefix sha256 per
   seat (see `tools/pool-cache.test.mjs` and the 4vc same-hash test)
   is unchanged. Maker, reviewer and judge still share one hash.
3. If they do not overlap, and the paging is the only way the seat gets
   the knowledge: do not cut it. Report that, and the turn budget that
   is needed instead. Do not raise turn limits yourself.
4. A test fails before your change and passes after it. It checks that
   nothing is offered to the seat twice, and that a brainstorm ask for
   the website service fits its turn limit.
5. A live run (session seats, no API key): one real council ask for
   the website service, before and after, with the turns, the input
   tokens, the cache read and write, and the time to the first model
   event. Spend at most USD 5.

## Files

In scope: `packages/marketing/src/marketing/services/toolhost*.ts`,
`council*.ts`, `meeting-text.ts`, `packages/eval-run/src/host.ts` and
`run.ts`, `packages/contract/src/marketing-tools.ts`, their tests,
`lab/w-council-pages/`, and the verification file.

Out of scope: pool content, `org/`, `skills/`, LEDGER, HANDOVER.

## Rules quoted for you

- 4ut / 4vb: prompt caching is always on. The cache prefix must be
  identical bytes for every call of a seat.
- 4vc: the judge and reviewer have the exact knowledge the maker has.
- 4kg: prove the change with a live run and file its output.
- 4us: no Anthropic API key. Real asks run on the session.
- Every line is at most 80 characters. Files stay under about 300
  lines. British spelling.

## Checks

`node tools/check-lines.mjs`, `node --test tools/pool-cache.test.mjs`,
the packages' vitest suites you touch, and `pnpm -r exec tsc --noEmit`
for the packages you touch.

## Branch and report

Start from `claude/magical-wright-yhgtbn` and push to
`claude/fix-council-pages`. Open no pull request. Time limit: 2 hours.
Report to the lead: the overlap finding, what changed, the before and
after numbers, the checks and their results, and the spend.
