# Brief: stage 3, units E4, E5, E6: the product's rules as code

ROLE: WORKER

Your unit and branch are named in the message that started you (one
of the three below; branch `claude/s3-<unit>`). Lead: the session
that started you. Time limit: 120 minutes. Open no pull request. Do
the work yourself.

## Goal

The product's rules as tested, pure functions in
`packages/engine/src/marketing/`: no database, no clock, no network.
The core that calls them is written next and holds no rule of its
own, so a rule that is missing or loose here is missing or loose in
the product. Money moves on the answers these functions give.

Done when the checks pass, every rule below has a passing and a
failing test, and your unit's property tests pass.

## Read first

`CLAUDE.md`; `docs/superpowers/specs/2026-12-06-stage-3-core-design.md`
(sections 1 and 2) and `2026-12-06-stage-3-product-design.md`
(Money, Platforms, Content); `LEDGER.md` sections 4 to 4w (later
sections override earlier ones); `docs/standards/hand-offs.md`;
`docs/standards/product-policy.md` and its parts; `org/product.json`,
`org/services.json`, `org/release-policy/`, `org/lifecycle/`; all of
`packages/engine/src/marketing/` and its tests; in
`packages/contract/src/`: every `marketing-product-*.ts`,
`marketing-product.ts`, `marketing-policy.ts`,
`marketing-lifecycle.ts`, `marketing-standing-release.ts`. Start
with `pnpm install --frozen-lockfile`.

## Rules for all three units

- Constants and types come from the contract package, never a copy
  and never a hard-coded id. A test that needs a row finds it by its
  properties. If the contract lacks an export, a field or a type you
  need, do not work round it and do not edit the contract: report
  it.
- Every function returns a value: `{ ok: true, ... }` or
  `{ ok: false, code, message }`, `code` from a closed list exported
  by its file, `message` one plain sentence. Nothing throws for a
  refusal. Dates and times come in as arguments.
- Money: dirhams as the contract's `Money`, computed in whole fils;
  provider cost in the contract's millionths of a US dollar,
  integers only; a conversion uses the rate record and rounds half
  up to a fil; a count of pieces always rounds down. No float ever
  holds money.
- Names start `marketing`, `Marketing`, `MARKETING_`. A one-line
  JSDoc on each export. Lines at most 80 characters, files under
  about 300 lines, functions under about 30. Tests first, in
  `packages/engine/tests/marketing/`, with fast-check for the
  properties.
- Touch only the files your unit names, `src/marketing/index.ts`
  (your export lines only) and your tests. If a rule here cannot be
  met, two conflict, or the designs say otherwise, stop and report.

## E5: outward actions (`claude/s3-e5`)

Files: `release.ts` and `status-release.ts` (change), new
`carry-out.ts`, `standing-cover.ts`, `standing-plan.ts`, `spend.ts`,
`due.ts`.

1. **Deciding an action** (`marketingDecideAction`, extended). The
   request also carries: the platform, the item (a calendar slot, a
   campaign, a reply class), the client's replies setting, usage of
   the record so far (amount spent under it, actions today), and
   platform holds (the holder must confirm each post). Rules, in
   order: owner of the class, as now; protective classes, as now; a
   flag whose never item's person is `no-one` refuses outright; any
   other flag, or a platform hold, needs a person, and the answer
   names which kind (the never item's, or the class's); a reply or
   moderation class is refused while the replies setting is
   `client` or not chosen; then the class's cell for the level.
2. **A record fits** when its kind is the class's standing release;
   its client is this client; its owner is the owner that
   `standing.json` gives that release (not the calling agent: five
   classes use a release another agent holds); it is active and in
   its dates; its level is not above the client's; the request's
   platform and item are among those the record states, where it
   states any; the amount is within the limit per action; the amount
   plus what was already spent under the record is within its
   budget limit; today's count is within its daily limit. A paid
   class whose record states no budget limit is refused.
3. **Carrying out** (`marketingMayCarryOut`): a stored action may be
   carried out now when the decision allows it today (re-decided
   with today's facts); or the decision asks for a person and a
   release exists that names this exact action (by id and by the
   hash of its payload), was made by a person of the kind asked,
   after any flag was raised, and is not withdrawn. Anything else is
   refused with the reason.
4. **Standing releases cover documents** (`marketingStandingCovers`):
   the waiver for a document whose row says `unless-standing` holds
   only when an active, in-date record at a level not above the
   client's has a kind that a class of the document's producer names
   with a `standing` cell at that level. Use it in the release move
   of `status-release.ts`, which today accepts any active record.
5. **Standing releases from a plan** (`marketingStandingFromPlan`):
   from a plan approval, the client's settings and level, the two
   budgets and the period: the records to create (each release the
   plan screen lists whose base document is in the approval and
   whose `fromLevel` is not above the level; the reply rules only
   when replies are the agents'), dated to the period, with the
   boosting budget as the budget limit of every paid one; and, for
   each release not created, why. And `marketingOnSwitch`: when the
   level changes, which records end and which are issued again at
   the new level.
6. **The spend check** (`marketingSpendCheck`): a paid action is
   allowed only when its amount plus what is committed (the enforced
   totals of campaigns created and the amounts of actions stored and
   not yet carried out) is within the period's boosting budget; and
   it reports what remains.
7. **What is due** (`marketingDue`): from stored actions, the time
   now, each platform's daily limits and the application's shared
   quotas: the actions to carry out now, in order, never more than a
   limit allows, shared fairly between clients; and those held, each
   with why.

Properties: for every class, level, flag set, setting and random
record and usage: nothing of kind public, paid, sent-to-people,
live-change or sent-to-client is allowed without a fitting record
or a matching person's release; never with a `no-one` flag; never
above a limit, however the spend is split into actions; a release
by an agent, by the wrong kind of person, for another action or
withdrawn never carries an action out.

## E6: content money and media (`claude/s3-e6`)

New files: `expectation.ts`, `plan-size.ts`, `attempts.ts`,
`right-size.ts`, `funding.ts`.

1. **The expectation** (`marketingExpectation`): from the content
   creating budget, the multiplier, the client's choice (ticked
   kinds, or the experts'), the default mix, the cost table and
   which kinds the linked platforms can carry: for each kind the
   expected count and the length of each, its estimated cost and
   its price (cost times the multiplier); the kinds left out, each
   with why; what is left over. The same inputs always give the same
   answer. A kind no linked platform can carry is left out; a kind
   whose single piece costs more than its share is offered at one
   piece only if the whole budget can pay for it, else left out.
2. **A plan fits** (`marketingPlanFits`): the pieces of a plan with
   their estimates fit the budget when the sum of their prices is
   within it; the answer gives the sum, what remains, and the pieces
   that do not fit, last first.
3. **Attempts** (`marketingMayAttempt`): for one step of one piece,
   given the steps the piece declared before its first call, the
   attempts already made on each (with how each ended), the piece's
   estimate and its cost so far, and any operator's release: allowed
   when the step was declared; this would be its first or second
   paid attempt (a call that ended refused or failed uncharged is
   not an attempt, but two of those on one step also stop it); and
   the cost so far plus this call's estimate is within twice the
   piece's estimate. A third attempt, a step not declared, or a cost
   past the ceiling is allowed only with an operator's release that
   names this piece and step. A batch larger than one is refused.
4. **Settling** (`marketingSettle`): from the cost entries of a
   piece: its actual cost, the margin against its price, and whether
   it passed its estimate.
5. **The right size** (`marketingRightSize`): from the output
   ceilings of a piece's destinations, the smallest profile that
   serves them all, dimension by dimension, and for each destination
   the profile its own file is cut to; and `marketingFitsProfile`:
   whether a job's asked profile is within the right size in every
   dimension, naming the first that is not.
6. **Top-up** (`marketingTopUpPrice`) and **funding**
   (`marketingFundingNeed`): the price of added pieces; and, for
   each provider, what its balance must hold for the pieces reserved
   (their estimates and one second attempt each), against the
   balance given: a number to show the operator, never an action.

Properties: no sequence of allowed attempts makes a piece cost more
than twice its estimate or gives a step a third paid attempt without
an operator's release; the expectation never prices above the
budget, and what is left is never negative; a job above the right
size in any dimension is refused; conversions never lose or create
a fil beyond the stated rounding.

## E4: scope, periods, level, next steps (`claude/s3-e4`, after E5)

Files: `gates.ts`, `lifecycle.ts`, `common.ts` (change), new
`scope.ts`, `level.ts`, `conditions.ts`.

1. **The level** (`marketingLevel`): 0 with no approved plan or any
   pause in force; else 1 with the switch on, 2 with it off.
2. **Scope** (`marketingScope`): from the two budgets, the platforms
   ticked and linked with what each can carry, and the content
   choice: the services in scope, and for each service out of scope
   why. `always` is always in; a service marked unavailable or
   `agency-only` is never in; a service with parts is in when any
   part is; `inScopeWhenAny` as the data says; a paid part needs a
   boosting budget above zero and a linked advertising platform of
   its kind.
3. **Conditions** (`marketingConditions`): the `whenId`s that hold,
   from scope (rows whose `holdsWhen` lists services), from the
   released plan (the ids the host derived, for `plan`) and from the
   producing agent's declaration (for `agent`).
4. **Gates** (`marketingCanStart`, extended): takes the scope, the
   period and the conditions. A document out of scope cannot start.
   A need on a document out of scope is no gate. A conditional need
   is a gate only when its `whenId` holds. A document with a
   cadence has one current version per period: a monthly document
   is met by its version for the task's period; a weekly one by any
   version inside the period; a quarterly one by its latest version
   not more than two periods old.
5. **Next steps** (`marketingNextSteps`, extended): for a client, a
   period, a scope, a level and what exists: every step open now,
   with who takes it (an agent, or a person of a kind on a named
   screen from the contract's screens). It starts only documents in
   scope; reads `clientApproval` and `unless-standing` with E5's
   `marketingStandingCovers`; a document whose row says
   `releasedBy: "show"` gets a `show` step by the agent that owns
   its shown-to-client class, and is released by it; at level 0 it
   starts nothing new.

Properties: no step is proposed for a document out of scope; no
`start` whose gate refuses; with the same input the same list; a
client with only organic social in scope can reach its monthly
report with no document of another service; at level 0 nothing new.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`pnpm -r test`, `node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-<unit>: pushed <sha>`; each check's result and test counts; the
refusal codes per file; every rule of this brief you found unclear,
or in conflict with the designs or the data, and what you did; what
the contract lacks; skipped; deviated and why; risks. End commit
messages with the trailer your session's own attribution reminder
gives.
