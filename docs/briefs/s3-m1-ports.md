# Brief: stage 3, unit M1: the core's ports and an in-memory host

ROLE: WORKER

Branch: `claude/s3-m1`. Lead: the session that started you. Time
limit: 150 minutes. Open no pull request. Do the work yourself.

## Goal

A new package, `packages/marketing` (`@payroll/marketing`): the
fifteen ports through which the core reaches everything outside
itself, each as a typed interface with a test suite any
implementation must pass, and an in-memory or "off" form of each, so
that every later unit (the tool host, the flagger, the action
worker, billing, sync, the proofs) is written and tested against
them with no database, no network and no model. This unit holds no
rule of the product: it stores, seals, records and refuses what it
is not given the right to do.

Done when the checks pass, every port has its interface, its
contract suite and a form that passes it, and a test can stand up a
whole in-memory host for an invented client in one call.

## Read first

`CLAUDE.md`; `docs/superpowers/specs/2026-12-06-stage-3-core-design.md`
(all; sections 3 to 7 are this unit) and
`2026-12-06-stage-3-product-design.md` (Money, Platforms, Going
live); `docs/superpowers/plans/2026-12-06-plan-3-product.md` ("Global
constraints", "Review focus"); `LEDGER.md` 4b to 4x;
`docs/link/mubinflow.md`; every
`packages/contract/src/marketing-product-*.ts` with its fixtures in
`packages/contract/tests/fixtures/marketing-product/`;
`marketing-tools.ts`, `marketing-envelope.ts`,
`marketing-standing-release.ts`; `packages/engine/` (its
`package.json`, `tsconfig` files and how its tests are laid out: the
new package follows the same form). Start with
`pnpm install --frozen-lockfile`.

## Decisions made (do not revisit)

- **Layout.** `packages/marketing/src/marketing/` with `ports/` (one
  file per port: the interface and its types), `memory/` (the
  in-memory or off form of each), `index.ts`; tests in
  `packages/marketing/tests/marketing/`, with `contracts/` holding
  one reusable suite per port (a function that takes a factory and
  runs the port's tests), so that a later Postgres store or a real
  adapter is proved by the same suite. Dependencies: the contract and
  the engine packages, and zod at the version they use. Add no other
  dependency.
- **Records are the contract's.** Every record a port takes or
  returns is a contract type and is validated against its schema on
  the way in; what fails is refused, never stored. Where a port
  needs a record the contract lacks, list it in your report and use
  a local type marked `// contract: missing`; the one exception you
  may add yourself, tests first, is the audit entry
  (`packages/contract/src/marketing-product-audit.ts` with fixture
  and test: who (an agent id or a signer with role), client, when,
  kind (`move`, `release`, `action`, `charge`, `link`, `switch`,
  `setting`, `secret`), what it refers to by id, and the hash of the
  entry before it).
- **Answers, not exceptions.** Every port method returns
  `{ ok: true, ... }` or `{ ok: false, code, message }` with a closed
  list of codes per port; nothing throws for a refusal. All methods
  are async.
- **The ports** (core design, section 4, and section 6 for the
  connector):
  - Store: records by client. Every read and write names the client;
    no method lists across clients except through an explicit
    operator view that says so in its name. `transaction` (all or
    nothing). Compare-and-set on records that change (a version the
    caller must match). Unique keys it enforces itself: an action's
    (client, idempotency key); a media job's (piece, step, attempt);
    a standing release's id. A lease on due actions: take up to n
    actions due at or before a time, each marked leased until a
    time, atomically, never the same action to two callers; return
    or expire a lease.
  - Identity: who is signed in (user, client, role); an agent is
    never a signer.
  - Audit: append only; each entry carries the hash of the one
    before for that client; `verify` reports the first broken link;
    no method changes or removes an entry.
  - Files: store bytes for a client and purpose and return a file
    reference of the contract's shape; read; a short-lived public
    address for a media file, with its expiry; remove.
  - Secrets: `seal` a token or key for a client and purpose and
    return a secret reference of the contract's shape; `open` only
    for a caller holding the capability for that purpose (below);
    `forget`. Write-only for everyone else: no method lists or
    returns a value; no error message, log line or `JSON.stringify`
    of any object in the package ever contains a sealed value
    (property test with random values).
  - Notify: put an item in a user's inbox (a client's user or the
    operator) with its kind and what it refers to; list a user's
    items; mark read.
  - Clock: now as an instant, and the local date for the product's
    clients (Gulf time, four hours ahead of UTC, no summer time); a
    test form that is set and advanced by hand.
  - Rates: the dirhams for one US dollar on a date, with its source,
    as the contract's rate record; the in-memory form returns one
    fixed demo rate and says so in its source.
  - Payments: save a card (the provider's reference only: the
    in-memory form refuses any input that could be a card number),
    charge with an idempotency key, refund, read a charge, verify a
    signed event. The demo form is scripted (succeed, fail, time
    out) and never does one idempotency key twice.
  - Finance: record a charge or a spend in the client's books; the
    off form accepts and does nothing, and says so.
  - People: a customer's record and consent; the off form refuses
    every call with `not-connected`.
  - Runner: run one agent on one task against a tool host (define
    the small `MarketingToolHost` interface it needs: call a tool by
    name with its input, as `marketing-tools.ts` types them) and
    return the agent-run record with usage and cost. The scripted
    form plays a list of tool calls, with no model.
  - Connector: every operation of section 6, typed from the
    contract's campaign, audience, post, capability and connection
    records. The demo form is an in-memory platform for three
    platform ids (one organic, one advertising, one whose holder
    must confirm each post), driven by capability records: an
    operation a capability does not offer is refused before
    anything happens; a campaign is always created paused; a total
    is enforced where the capability says so; the same idempotency
    key returns the first answer and acts once; a read returns its
    answer as data; a call-back with a bad signature is refused;
    failures can be scripted (rate limited, token lapsed, platform
    error). It keeps a call log for tests.
  - Media and Viewer: the interfaces (analyse, render, generate with
    an estimate before and the actual cost after; watch and listen
    with the fixed questions), and an off form that refuses with
    `not-connected`. Their real forms are later units.
- **Who may act.** The plan's rule is that only the action worker
  calls a connector's writing operations and only billing calls the
  payment provider's charge. Make that a matter of types: a writing
  operation takes a capability object (`MarketingWorkerCapability`;
  `MarketingBillingCapability` for charge and refund;
  `MarketingAdapterCapability` to open a secret) that only the host
  factory can mint and that it hands only to the service named. A
  test proves a call without the capability does not compile or is
  refused, and a test scans the package for any other place that
  mints one.
- **One call for a whole host.** `marketingMemoryHost(options)`
  returns every port wired together, a set clock, and the
  capabilities (kept apart, for the services that will be given
  them); `marketingSeedClient(host, ...)` puts one invented client
  in it from the contract's fixtures (profile, switch, budgets, a
  linked connection with a sealed demo token, capabilities, the cost
  table and mix). Invented names only.
- **No rule here.** No threshold, no decision about what is allowed,
  no price arithmetic: where you find yourself writing one, call the
  engine, or stop and report that the engine lacks it.
- No network in any test. No secret in a fixture: demo tokens are
  generated in the test.

## Review focus (write these tests whatever else you write)

1. Two workers ask for due actions at once: no action is leased to
   both, and a lease that expires can be taken again.
2. A write of one client's record under another client's id, and a
   read across clients, are refused.
3. A transaction that fails half-way leaves nothing behind.
4. The same idempotency key, twice, at the store, the connector and
   payments: one effect.
5. A sealed value never appears in any output of the package.
6. The audit chain detects an entry changed or removed in the
   in-memory form's own storage.

## Limits

`packages/marketing/` (new); the one new contract file with its test
and fixture and the generated contract index; `pnpm-lock.yaml` and
the workspace or root configuration only as far as adding the
package requires. Do not touch `packages/engine/`, `org/`, `skills/`,
`docs/`, `tools/`. Names start `marketing`, `Marketing` or
`MARKETING_`. A one-line JSDoc on each export. Lines at most 80
characters; files under about 300 lines; functions under about 30.
British spelling. If a rule here cannot be met, two conflict, or the
designs say otherwise, stop and report.

## Checks

`pnpm install` (the lockfile changes once, for the new package),
then `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`pnpm -r test`, `npm run gen:check`, `node tools/check-lines.mjs`,
`npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-m1: pushed <sha>`; each check's result and test counts; the
ports with their methods in a line each; the refusal codes per port;
what the contract lacks; every place the designs were silent and
what you did; skipped; deviated and why; risks. End commit messages
with the trailer your session's own attribution reminder gives.
