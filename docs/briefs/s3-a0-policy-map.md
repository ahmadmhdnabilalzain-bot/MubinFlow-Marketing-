# Brief: stage 3, unit A0: the policy map

ROLE: WORKER

Branch: `claude/s3-a0`. Lead: the session that started you. Time
limit: 120 minutes. Open no pull request. Do the work yourself.

## Goal

The rules of stages 1 and 2 were written for an agency with human
staff between the agents and the client. The product has no such
staff: the client's own user approves and releases, and the company
that runs the product (the operator) handles what concerns the
service itself. This unit rewrites the policy data in `org/` to say
that, row by row, generates one table a reviewer can read, and keeps
every check green. It changes no rule of the engine and no pack.

Done when the checks pass, every action class, standing release,
never-automatic item and lifecycle row carries the new fields, the
table is generated from the data, and your report lists every row
you could not place by the rules below.

## Read first

`CLAUDE.md`; `docs/superpowers/specs/2026-12-06-stage-3-core-design.md`
section 1 (this unit is that section as data) and
`2026-12-06-stage-3-product-design.md`; `docs/standards/hand-offs.md`;
all of `org/release-policy/`, `org/lifecycle/`, `org/artifacts.json`,
`org/org.json`; `tools/lib/release.mjs`, `tools/gen-policy.mjs`,
`tools/gen-org.mjs`, `tools/check-org.mjs` and their tests;
`packages/contract/src/marketing-policy.ts` and
`marketing-lifecycle.ts` (generated); the engine tests that name a
kind: `packages/engine/tests/marketing/proof-release.test.ts`,
`release.test.ts`. For each class, open the pack file its `from`
names and read what the class guards before you decide its row.
Start with `pnpm install --frozen-lockfile`.

## Decisions made (do not revisit)

### New fields

- Every action class gains `person`: `"client"`, `"operator"` or
  `null`. `null` only when all three cells are `alone`. `client`:
  the client's brand, money, accounts and audience. `operator`: the
  business of running the service (terms and prices, a complaint
  about the service, a procedure that widens a release, staffing,
  tools, access).
- Every action class, standing release and artifact gains
  `inProduct`: `true` or `false`. `false` for the agency's own sales,
  staffing, tooling and billing, which the product does not do (for
  example hiring, buying a tool, freelancers, overtime, a proposal's
  price, a contract for signature, chasing an invoice, the agency's
  own press statement, the owner's scorecard).
- Every never-automatic item gains `person` (`client` or `operator`)
  by the same rule.

### Kinds

- Add the kind `shown-to-client`: the host puts an item in the inbox
  of the client's own users. Its three cells are always `alone` and
  its `person` is `null`. The checker enforces exactly that, and it
  is not an outward kind.
- A `sent-to-client` class becomes `shown-to-client` when it
  presents work, a report, a question, a reminder, an onboarding
  message or a request for approval to the client's own users.
- A class stays `sent-to-client`, cells `person` at every level,
  when what it sends can reach someone outside the client's users
  (a compliance owner, a shared folder), changes terms, price, date
  or scope by itself, or answers a complaint about the service.
  Named: `move-client-date-or-scope` (client),
  `send-claims-register-to-compliance-owner` (client),
  `share-folder-with-client` (client), `send-escalation-reply`
  (operator), `send-proposal-price-or-contract-term` (operator, not
  in product), `send-contract-for-e-signature` (operator, not in
  product), `send-invoice-reminder` (operator, not in product).
- A standing release that only covered classes now `alone`
  (`routine-client-updates`, `client-reminder-templates`,
  `onboarding-message-flow`) is kept with `inProduct: false` and no
  class points to it. If a check forbids an unreferenced standing
  release, relax the check for `inProduct: false` only.

### Level 2: inside the plan

A public, paid or live-change class may be `standing` at level 2
only when a document the client released names the thing or bounds
it. Nothing public, paid, live-change or sent-to-people becomes
`alone` at any level. Three new standing releases, each
`fromLevel: 2`, `basedOn: "paid-media-plan"`, `inProduct: true`,
`mustState`: platforms, campaigns, limits, owner, end date:

- `released-paid-plan`, owner `ppc-specialist`: covers
  `launch-or-unpause-campaign` at level 2 (levels 0 and 1 stay
  `person`).
- `released-paid-creative`, owner `creative-director`: covers
  `run-creative-in-paid` at level 2.
- `released-boost-plan`, owner `social-media-manager`: covers
  `send-boost-brief` at level 2.

Every other class whose three cells are `person` keeps them; set
only its `person` and `inProduct`. The level 0 and level 1 cells of
every class stay as they are.

### Screens

A new file `org/product.json` names the client's screens and what
one gesture on each performs, so that the host and the reviewer read
the same list:

- `plan`: once a period. Client approval and release, by that user,
  of each document listed, and creation of each standing release
  listed. Propose the lists from the lifecycle (documents whose
  `clientApproval` is not `none` or whose `release` is true, and
  that are produced once or once a period before work starts) and
  from `standing.json` (`basedOn` one of those documents). The
  strategy is on the list only when it is new or major.
- `batch`: review on. Release, by that user, of the listed document
  kinds for the posts in the batch (the written and the designed
  deliverable of each post) and of the publish action of each post.
- `flagged`: one item that a never-automatic rule or a platform rule
  holds, released or refused by the named person.
- `link`: linking a platform; stores the consents the platform asks.
- `switch`: `on` is level 1, `off` is level 2; `default: "on"`.
  Level 0: no approved plan, or paused by the client or operator.

### Services and scope

A new file `org/services.json`: the services (`always`,
`organic-social`, `paid-social`, `paid-search`, `local-profile`,
`search-optimisation`, `email-and-messaging`, `conversion`,
`website`, and `agency-only`), each with `available` (true for the
first five; false for the next four, whose connections come later;
`agency-only` is never in a client's scope) and the artifact ids
that belong to it. Every artifact belongs to exactly one service.
Propose the assignment from the artifact's producer, stage and
consumers, and give your reason per artifact in the report. A
document needed by work in several services belongs to `always`.

Each `needsWhen` row gains a stable `whenId` (kebab-case, unique
across `org/lifecycle/`) and `holdsWhen`: either a list of service
ids (the condition holds when any is in scope) or the word `agent`
(only the producing agent can tell), with nothing else allowed.

`cadence` values stay. Add nothing about periods here: the engine
unit reads `cadence`.

## What to build

1. The data above, in `org/`.
2. `tools/lib/` checks, tests first, for: `person` and `inProduct`
   present and consistent with the rules above; `shown-to-client`
   always `alone` with `person` null; no public, paid, live-change,
   sent-to-people or sent-to-client class `alone` at any level;
   every standing id a class names exists, has that class's owner
   and is `inProduct` when the class is; `org/services.json` covers
   every artifact exactly once; every `whenId` unique and every
   `holdsWhen` valid; `org/product.json` names only known artifacts,
   standing releases and classes. `node tools/check-org.mjs` runs
   them.
3. The generators (`tools/gen-policy.mjs`, `tools/gen-org.mjs`) emit
   the new fields, the new kind, the services, the screens and the
   `whenId` rows into the generated contract files, with types.
   Names start with `MARKETING_`/`Marketing`.
4. A generated table, `docs/standards/product-policy.md` (and
   `product-policy-2.md` onwards if over about 300 lines), written
   by a generator with `--check`, joined to `npm run gen` and
   `npm run gen:check`: for every class its agent, id, what, kind,
   three cells, standing release, person, in product; then the
   standing releases; the never-automatic items with their person;
   the screens; the services with their artifacts; the conditional
   needs with `whenId` and `holdsWhen`. Lines at most 80 characters.
5. Update the tests that name kinds or the hard list so they state
   the new truth: `shown-to-client` is not a hard kind; every other
   property stays as strict as it is. Change no file under
   `packages/engine/src/` unless a generated type forces a
   one-line change; list each such line in your report.
6. `npm run gen`, and commit every generated file, the agent files
   included.

## Limits

Touch only: `org/`, `tools/`, `docs/standards/product-policy*.md`,
the generated files under `packages/contract/src/`, tests under
`packages/contract/tests/` and `packages/engine/tests/` that name a
kind or a class, generated `agents/` and `skills/document-shapes/`.
Do not edit `docs/standards/hand-offs.md`, `protocol/`, any pack
under `skills/` other than the generated one, or `docs/` elsewhere:
the next unit rewrites the words. Lines at most 80 characters; files
under about 300 lines; functions under about 30. If a row fits none
of the rules above, do not guess: leave its cells as they are, set
`person` by the nearest rule, and list it in the report with the
question it raises. If a rule here cannot be met, or two conflict,
stop and report.

## Checks

`pnpm install --frozen-lockfile`, `node --test tools/*.test.mjs`,
`node tools/check-org.mjs`, `npm run gen:check`, `pnpm -r typecheck`,
`pnpm -r test`, `node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-a0: pushed <sha>`; each check's result and test counts; counts:
classes by kind before and after, by `person`, by `inProduct`; every
class whose kind or cell changed, as `id: before -> after`; every
row you could not place, with the question; the service of every
artifact with a one-line reason; the lists you proposed for the
`plan` and `batch` screens; engine source lines changed, if any;
skipped; deviated and why; risks. End commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
