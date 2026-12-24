# Logo order: paid test plan and cost (24 December 2026)

Nothing here has been run or paid. It waits for the lead's word.

## What the figures rest on

- Calls as wired: `tools/lib/logo-symbol-road.mjs`, `logo-routes.mjs`,
  `lettering-pick.mjs`, `logo-run.mjs`, `gen-loop.mjs`.
- Each call's size is the count the gateway writes before a call
  (`estimateSeatUsd`, `tools/lib/seat-cost.mjs`), measured by running
  `gatedCommand` for each call type with a stub in place of the model.
- Every call carries about 150,000 to 175,000 tokens of packed
  knowledge. That is what drives the cost.
- Pictures: Nano Banana 3 at USD 0.0573 each (the request builder's own
  price).

| call | model | cold USD | warm USD |
|---|---|---|---|
| route set draft / adjust | Sonnet | 0.64 | 0.06 |
| route set review | Opus | 1.28 | 0.14 |
| symbol idea judge | Opus | 1.26 | 0.11 |
| picture prompt draft / adjust | Sonnet | 0.62 | 0.04 |
| picture prompt review | Opus | 1.26 | 0.11 |
| letter reader | Sonnet | 0.62 | 0.05 |
| lettering pick draft / adjust | Sonnet | 0.62 | 0.04 |
| lettering pick review | Opus | 1.23 | 0.09 |
| drawn lettering judge | Opus | 1.25 | 0.10 |
| name read back | Sonnet | 0.62 | 0.05 |
| kit approval | Opus | 1.41 | 0.26 |

## One whole order, both languages

| case | calls | warm cache | all cold | of it pictures |
|---|---|---|---|---|
| expected | 75 | USD 16.02 | USD 67.64 | USD 0.86 |
| most | 368 | USD 39.51 | USD 332.62 | USD 2.06 |

Pictures are money paid to the picture vendor. The rest is the counted
worth of the Claude seat: the gateway's estimate at list price, not an
invoice.

- The most is held by code (`tools/lib/logo-rounds.mjs`): 368 calls and
  36 pictures, written to the order's `rounds.json` before its first
  call; the next one is refused, whatever retried it.
- Expected: one set of five concepts, three pictures each, one try,
  half the drafts adjusted, one approval.
- Most: two sets; three tries at a set's words; every draft adjusted;
  two lettering tries; two paid changes, each with a new symbol.
- "Warm cache": the first call of each kind cold, the rest read the
  cache, as a single run within the hour would. This is the figure to
  plan with.
- Not counted in the dollars: replies longer than the 600 tokens the
  estimate assumes. Repairs of an unreadable answer count as calls.

## Proposed first paid test: one symbol only

One invented cafe, one written idea, three pictures, no order around
it: the idea judge, then for each candidate the prompt through the loop,
the prompt through the loop once, then each
candidate's picture and letter reader. About 7 calls.

- expected about USD 4.05 (warm cache), USD 0.17 of it pictures
- most about USD 5.80 (every call cold), USD 0.17 of it pictures

Pass: at least one candidate becomes a clean master that passes every
code check, with each call's logged cost set beside this table.
