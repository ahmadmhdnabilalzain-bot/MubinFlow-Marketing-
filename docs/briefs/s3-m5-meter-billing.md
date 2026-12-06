# Brief: stage 3, unit M5: the meter and billing

ROLE: WORKER

Branch: `claude/s3-m5`. Lead: the session that started you. Time
limit: 150 minutes. Open no pull request. Do the work yourself.

## Goal

Two services in `packages/marketing` that handle the client's
content money: the meter, which records what every paid call
actually cost and settles each piece against its price; and billing,
the only code that charges or refunds a card. They hold no rule of
their own: every sum and every decision is the engine's
(`packages/engine/src/marketing/`: expectation, plan-size, attempts,
settle, funding). They reach the outside only through the ports
(`packages/marketing/src/marketing/ports/`), and are proved on the
in-memory host with no network.

Done when the checks pass, every behaviour below has a passing and a
failing test on `marketingMemoryHost`, and the review-focus tests
pass.

## Read first

`CLAUDE.md`; `docs/superpowers/specs/2026-12-06-stage-3-product-design.md`
(Money) and `2026-12-06-stage-3-core-design.md` (sections 2, 4, 5);
`docs/superpowers/plans/2026-12-06-plan-3-product.md` (Global
constraints, Review focus); `LEDGER.md` 4d to 4k (two budgets, the
multiplier, the expectation, charging, no VAT yet, two attempts);
all of `packages/marketing/` (M1: ports, the in-memory host, the
capabilities, the seed); the engine files named above with their
tests; the contract's `marketing-product-billing.ts`, `-cost.ts`,
`-piece.ts`, `-money.ts`, `-operator.ts`, `-media.ts`,
`-audit.ts`. Start with `pnpm install --frozen-lockfile`.

## Decisions made (do not revisit)

- **Files.** `packages/marketing/src/marketing/services/meter.ts`,
  `billing.ts`, and helpers beside them; tests in
  `packages/marketing/tests/marketing/services/`. Each service is
  made by a factory that takes the ports it needs; billing's factory
  alone takes the billing capability.
- **The meter.**
  1. Records a cost: for a media job, an agent run, the viewer, a
     platform fee or a scheduling fee, given the provider's actual
     cost in millionths of a US dollar: reads the day's rate from
     the Rates port, converts with the engine, stores one cost entry
     (the contract's record) for the client, and an audit entry. The
     same source recorded twice stores once. A cost for a client
     that does not own the piece or the job is refused.
  2. Keeps a piece's ledger: from the stored jobs of a piece it
     builds the attempt history the engine's `marketingMayAttempt`
     takes (piece, step, state, cost, via) and answers "may this
     step be attempted" by calling the engine with the operator's
     settings; it stores nothing itself for a refusal except the
     audit entry. It never calls a media provider.
  3. Settles a piece when its last job is accepted or it is
     dropped: the engine's `marketingSettle`, stored as the piece
     settlement record; the piece moves to `settled`.
  4. The month's position for a client: budget charged, spent so
     far, reserved, left: from the engine's functions and the stored
     records, for the screens.
  5. Funding advice: from the pieces reserved and the balances the
     operator has entered, the engine's `marketingFundingNeed`,
     put in the operator's inbox as advice. It buys nothing.
- **Billing.**
  1. At a plan approval by the client owner: one charge of the
     period's content creating budget, in full, through the Payments
     port with an idempotency key made from the plan approval's id;
     the charge and its invoice stored (net, tax and gross from the
     operator's tax setting: not registered means no tax line);
     the Finance port told; an audit entry; the client notified.
     A charge that fails or times out leaves the plan approval not
     in force (the caller is told so in the answer) and puts a
     notice in the client's inbox; a retry with the same approval
     never charges twice.
  2. A top-up asked by the client owner: the engine's
     `marketingTopUpPrice`, then the same path with its own key.
  3. A refund: only when the signer's role is operator, never above
     the charge, with the reason and a credit note reference; stored
     on the charge; Finance told; audit entry.
  4. A signed event from the provider (succeeded, failed, refunded,
     disputed) is verified through the port, applied once (the
     event's own id), and never trusted for an amount: the stored
     charge is the truth and a mismatch raises a notice to the
     operator.
  5. Renewal: at a stated number of days before a period ends, a
     notice to the client that the next plan awaits approval. There
     is no automatic charge: money moves only on the client owner's
     plan approval or top-up.
- No card number, expiry or security code is ever accepted, stored
  or logged: billing takes the provider's saved-card reference only.
- Nothing here reads the boosting budget: that money is the
  client's own, on the platforms.
- Where the engine or the contract lacks what a behaviour needs,
  mark it `// engine: missing` or `// contract: missing`, do the
  least that is safe (refuse), and report it.

## Review focus (write these tests whatever else you write)

1. The same plan approval submitted twice, and a time-out followed
   by a retry: one charge, one invoice, one Finance record.
2. A charge by a client member or by an operator is refused; a
   refund by anyone but an operator is refused.
3. A failed charge leaves no plan in force and no standing release
   created by this unit.
4. A cost recorded twice counts once; a cost for another client's
   piece is refused; the sum of a piece's cost entries equals what
   the settlement says, to the fil.
5. A third attempt on a step is refused through the meter without
   an operator's release, and allowed exactly once with one.
6. A provider event with a wrong signature, a repeated event, and an
   event whose amount differs from the stored charge.
7. No float holds money anywhere in the unit (a test scans the
   source for arithmetic on money strings).

## Limits

`packages/marketing/src/marketing/services/` and its tests, and the
package's `index.ts` (your export lines). Do not touch the ports,
the in-memory forms, `packages/engine/`, `packages/contract/`,
`org/`, `skills/`, `docs/`, `tools/`. If a port lacks a method you
need, stop and report it. Names start `marketing`, `Marketing` or
`MARKETING_`. A one-line JSDoc on each export. Lines at most 80
characters; files under about 300 lines; functions under about 30.
British spelling. Answers, not exceptions: every method returns
`{ ok: true, ... }` or `{ ok: false, code, message }` with a closed
list of codes.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`pnpm -r test`, `node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-m5: pushed <sha>`; each check's result and test counts; each
behaviour as done or not done; the refusal codes; what the engine,
the contract or a port lacks; every place the designs were silent
and what you did; skipped; deviated and why; risks. End commit
messages with the trailer your session's own attribution reminder
gives.
