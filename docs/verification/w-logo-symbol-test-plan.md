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

| case | calls | warm cache | all cold |
|---|---|---|---|
| expected | 100 | USD 17.77 | USD 89.76 |
| most | 1,216 | USD 103.67 | USD 1,091.98 |

- Expected: one set of five concepts, three pictures each, one try,
  half the drafts adjusted, one approval.
- Most: two sets; three writer tries each with every symbol made again;
  every draft adjusted; three lettering tries; two revision rounds with
  a new symbol; approval passed up four seats.
- "Warm cache": the first call of each kind cold, the rest read the
  cache, as a single run within the hour would. This is the figure to
  plan with.
- Not counted: repairs of an unreadable answer, and replies longer than
  the 600 tokens the estimate assumes (a route set is longer).

The earlier figure of USD 0.83 was wrong: it priced one symbol, not
five concepts in up to two sets, and not the knowledge each call
carries.

## Proposed first paid test: one symbol only

One invented cafe, one written idea, three pictures, no order around
it: the idea judge, then for each candidate the prompt through the loop,
the picture, and the letter reader. 10 to 13 calls.

- expected about USD 4.35 (warm cache)
- most about USD 8.90 (every call cold)

Pass: at least one candidate becomes a clean master that passes every
code check, with each call's logged cost set beside this table.
