# Brief: stage 2, unit E: workflow rules

ROLE: WORKER

Branch: `claude/s2-e`. Lead: the session that started you. Time limit:
90 minutes. Open no pull request. Do the work yourself.

## Goal

The rules of the agency as tested, pure functions: how one document
moves from draft to released, what may start given what exists, who
may take an outward action at each release level, and what comes next
for a client. Stage 3 will store what these functions decide; here
there is no database, no clock and no network.

Done when the checks pass, every rule below has a passing and a
failing test, and the three property tests under "Proof" pass.

## Read first

`CLAUDE.md`; `docs/standards/hand-offs.md` (all of it: these functions
are that standard as code); the plan,
`docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`
(decisions 3 and 7, review focus 1 and 2, unit E); in
`packages/contract/src/`: `marketing-org.ts`, `marketing-policy.ts`,
`marketing-lifecycle.ts`, `marketing-envelope.ts`,
`marketing-standing-release.ts`, `marketing-tools.ts`. Start with
`pnpm install --frozen-lockfile`.

The constants in the contract package are generated from `org/`: use
them, never a copy and never a hard-coded id, class or row. A test
that needs a particular row finds one by its properties (the first
class whose kind is `paid` and whose level 2 is `standing`).

## Package

`packages/engine`, named `@payroll/engine` (the main product's name
for it): private, version 0.0.0, type module, exports
`{ "./marketing": "./src/marketing/index.ts" }`, scripts `typecheck`
(`tsc --noEmit && tsc --noEmit -p tsconfig.node.json`) and `test`
(`vitest run --passWithNoTests`), dependencies `@payroll/contract`
(`workspace:*`) and zod 4.6.7, dev dependencies `@types/node` 22.20.7
and fast-check 4.11.0. Two tsconfig files as in `packages/contract`.
Source in `src/marketing/`, tests in `tests/marketing/`. Every
exported name starts with `marketing` (functions), `Marketing` (types)
or `MARKETING_` (constants).

Every function returns a value, never throws for a refused move:
`{ ok: true, ... }` or `{ ok: false, code, message }`, where `code` is
one of a closed list exported from the file and `message` is one plain
sentence. Dates come in as arguments (`today`).

## `status.ts`: one document

`marketingApplyMove(envelope, move, facts)` returns the new envelope
or a refusal. `facts`: `today`; `major` (boolean); `requiredReviewers`
(agent ids, a subset of the catalogue's reviewers); `newerSignedOff`
(boolean). The catalogue row and the lifecycle row are looked up by
the envelope's artifact id. Moves and their rules:

- `submit` by an agent: the producer only; from `draft` or
  `changes-requested`; the artifact has a signer (an artifact with
  none stays `draft` and is used as it is); to `in-review`; reviews
  recorded before a return are cleared.
- `review` by an agent with a verdict, date and optional note: only
  `in-review`; a catalogue reviewer; not one who already reviewed.
- `sign-off` by an agent with a date: only `in-review`; the catalogue
  signer; every required reviewer has a review; to `signed-off`.
- `return` by an agent with a date: only `in-review`; the signer; to
  `changes-requested`.
- `approve` by an agent with a date: only `signed-off`; the catalogue
  names an approver and it is this agent; `major` is true; not twice.
- `client-approve` with the client's name, role, date and proof: only
  `signed-off`; the lifecycle row's `clientApproval` is not `none`;
  when the catalogue names an approver and `major` is true the
  approval is already there.
- `release` with the person's name, date, level and optional standing
  release name: from `signed-off`, or from `draft` for an artifact
  with no signer; the approval is there when the catalogue names an
  approver and `major` is true; the client approval is there when the
  lifecycle row says `always`, or says `unless-standing` and the move
  names no standing release; a level-0 release names no standing
  release; to `released`.
- `supersede`: from any status but `superseded`; `newerSignedOff` is
  true.

No date in a move is before the envelope's date or before an earlier
step's date. No other move exists: an agent cannot set a status.

`marketingIsMajor(facts)`: true when any holds: the client's first
strategy, a change of positioning, a change of the monthly budget by
a quarter or more (given as a share, 0.25 and above), a regulated
sector, an account among the agency's largest. A test fails when
`MARKETING_RULES.majorStrategy.any` no longer has five entries, so a
change of the data forces a change here.

## `gates.ts`: what may start

`marketingCanStart(artifact, have, options)`. `have`: for each
artifact that exists for the client, its latest version that is not
superseded: `{ artifact, version, status, clientApproved }`.
`options`: `version` (1 or 2, default 1) and `conditions` (the `when`
texts that hold for this task). Result: `ok`, the list of missing
needs (artifact, status needed, what is there), and the `needsWhen`
rows whose condition was not declared, as advice. Rules: a need for
`draft` is met by any status; a need for `signed-off` by `signed-off`
or `released`; `clientApproved: true` also needs the client approval;
a need with a version needs that version or later; version 2 of an
artifact adds its `needsV2` rows; a `needsWhen` row is a gate only
when its `when` is among the conditions.

## `release.ts`: outward actions

`marketingDecideAction(request)`. `request`: the action class id, the
calling agent, the client, the client's release level (0, 1 or 2),
`today`, optional amount, optional standing-release record, and
`flags`: a list of `MarketingNeverId` the host raised for this action
(a reply to a complaint, spend above a limit). Result: `{ ok: true,
basis }` with basis `alone`, `standing` or `protective`, or a refusal
whose code says why a person must release it. Rules, in this order:

1. The agent is the class's owner, or the class's owner is `all`. An
   agent never acts on another role's channel: not even a protective
   action.
2. A class of kind `protective` is allowed at every level, flags or
   not.
3. Any flag: a person.
4. The class's cell for the client's level: `alone` is allowed;
   `person` is a person; `standing` needs a record that fits.
5. A record fits when its kind is the class's standing release, its
   client is this client, its owner is this agent, its status is
   `active`, `today` is from its start to its end, its level is not
   above the client's level, and the amount, when given, is within
   `perActionCap` and `budgetCap` when the record has them. An amount
   above a cap is a person, with the code for spend above a limit.

## `lifecycle.ts`: what comes next

`marketingNextSteps(have, facts)`: for each document in `have` that
is not finished, the next move and who makes it (an agent id,
`person` or `client`), by the rules of `status.ts`; then every
artifact with no current version whose gate is open, as `start` by
its producer, in the order of `MARKETING_ORDER`. `facts` gives
`major` and the conditions that hold. Pure and deterministic: the
same input gives the same list in the same order.

## Proof

1. For every artifact of the catalogue and random sequences of moves
   (fast-check): no sequence reaches `released` without the sign-off
   when the catalogue names a signer, the approval when it names an
   approver and `major` is true, and the client approval when the
   lifecycle says `always`; and after every accepted move the
   envelope still parses by `marketingArtifact(id, z.unknown())` (or
   the contract's own envelope check: read how the contract tests do
   it).
2. For every class, every level, every agent and random records and
   flags: an action whose kind is `public`, `paid`, `sent-to-people`,
   `live-change` or `sent-to-client` is never allowed at level 0;
   never allowed for a non-owner; never allowed on basis `standing`
   with a record that is expired, revoked, another client's, another
   kind's or another agent's; never allowed with a flag.
3. For random `have` sets: `marketingNextSteps` never proposes a
   `start` whose gate `marketingCanStart` refuses.

## Limits

Touch only `packages/engine/`, `pnpm-lock.yaml`, and root
`package.json` only if a script must change (the root scripts already
run every package). Do not edit `packages/contract/`, `org/`,
`tools/`, `skills/`, `docs/`. If the contract lacks something you
need (an export, a field), do not work round it: report it. Lines at
most 80 characters, files under about 300 lines, functions under
about 30, a one-line JSDoc on each export, tests first. If a rule
here cannot be met, or two conflict, or the standard says otherwise,
stop and report.

## Checks

`pnpm install --frozen-lockfile` (after you commit the lockfile),
`pnpm -r typecheck`, `pnpm -r test`, `node tools/check-lines.mjs`,
`npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-e: pushed <sha>`; each check's result and test counts; the list
of refusal codes per file; rules of this brief you found unclear or
in conflict with the standard, with what you did; what the contract
package lacks; skipped; deviated and why; risks. End commit messages
with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
