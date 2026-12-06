# Brief: stage 2, unit C: policy constants, tool inputs, standing releases

ROLE: WORKER

Branch: `claude/s2-c`. Lead: the session that started you. Time limit:
75 minutes. Open no pull request. Do the work yourself.

## Goal

Three things the workflow rules and the agent files of later units are
written against:

1. the release policy and the order of work as generated typed
   constants, like `marketing-org.ts`;
2. the input schema of each of the seven tools an agent may call;
3. the record of a standing release.

Done when the checks pass and every rule below has a passing and a
failing test.

## Read first

`CLAUDE.md`; `docs/standards/hand-offs.md` sections 1, 2 and 4;
`docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`
(decisions 3, 5 and 7, review focus 2, unit C); `org/lifecycle/*.json`,
`org/release-policy/*.json`; `tools/gen-org.mjs` and its test (the
style to copy); in `packages/contract/`: `src/marketing-org.ts`,
`src/marketing-fields.ts`, `src/marketing-envelope.ts`,
`src/marketing-registry.ts`, `tests/marketing-envelope.test.ts`.
Start with `pnpm install --frozen-lockfile`.

## 1. Generated constants

`tools/gen-policy.mjs` with `--check`, and `tools/gen-policy.test.mjs`
(tests first, against small fixture trees, not the real data). It
reads every file of `org/lifecycle/` and `org/release-policy/` and
writes two files, each with a header saying it is generated and from
what, every line within 80 characters:

- `packages/contract/src/marketing-policy.ts`:
  `MarketingActionClassId` (enum of every class id),
  `MarketingActionKind` (enum of the kinds in use),
  `MARKETING_ACTION_CLASSES` (id, what, owner as an agent id or the
  string `"all"`, kind, level0, level1, level2, standing or null),
  `MarketingStandingReleaseId`, `MARKETING_STANDING_RELEASES` (id,
  name, owner, basedOn or null, mustState, fromLevel),
  `MarketingNeverId`, `MARKETING_NEVER` (id, what). The `from` lists
  are left out.
- `packages/contract/src/marketing-lifecycle.ts`:
  `MARKETING_LIFECYCLE`: for each artifact id, its stage file's stage,
  `needs`, `needsV2` and `needsWhen` where present (carry every key of
  a row: artifact, status, version, clientApproved, when), cadence,
  clientApproval, feeds; and `MARKETING_ORDER`: stage to ordered ids.
  `needsWhen` may not exist in the data yet: generate it when it does.

The generator refuses, naming the problem and writing nothing: a
duplicate class, standing-release or never id; an owner that is not an
agent of `org/org.json` or `"all"`; an artifact id not in
`org/artifacts.json`; an output line over 80 characters. Root
`package.json`: `gen` and `gen:check` run both generators.

## 2. Tool inputs: `src/marketing-tools.ts`

An agent's only ways to act. The host knows which agent is calling and
when, so no input carries the caller or a timestamp. Each is a strict
object with a one-line JSDoc that says what the host does with it.

- `MarketingArtifactReadInput`: client, artifact id, optional version
  (latest when absent).
- `MarketingArtifactSubmitInput`: `document` (envelope and body) and
  `as`: `draft` or `for-review`. Rules: the envelope's artifact has a
  schema in the registry, else an issue at `document.envelope.artifact`
  saying no schema exists yet; the document parses by that schema, its
  issues carried with their paths under `document`; the status is
  `draft` when `as` is `draft` and `in-review` when `for-review`: an
  agent never submits a signed-off or released document.
- `MarketingReviewRecordInput`: client, ref (artifact and version),
  verdict (`agree`, `change`, `object`), note: required for `change`
  and `object`.
- `MarketingSignoffDecideInput`: client, ref, kind (`sign-off` or
  `approval`), decision (`pass` or `return`), openItems (the
  envelope's open-item shape): at least one when the decision is
  `return`.
- `MarketingReleaseRequestInput`: client, action (a
  `MarketingActionClassId`), summary, optional ref, optional
  standingRelease (the id of a standing-release record), optional
  amount (`Money`), optional audience, optional scheduledFor
  (`Timestamp`). Rule: `amount` is required when the class's kind is
  `paid`. This is the one door for every outward action, protective
  ones included; the workflow rules of a later unit decide what
  happens.
- `MarketingTaskUpdateInput`: client, task (text id), status
  (`started`, `blocked`, `done`), note: required for `blocked`,
  optional ref.
- `MarketingEscalateInput`: client, to (an agent id or the string
  `person`), reason (enum: `stop-rule`, `complaint`,
  `regulated-question`, `outside-policy`, `conflict`, `missing-input`,
  `instruction-in-data`, `other`), summary, optional ref, urgent
  (boolean).
- `MARKETING_TOOLS`: tool name (`artifact_read`, `artifact_submit`,
  `review_record`, `signoff_decide`, `release_request`, `task_update`,
  `escalate`) to `{ input, description }`, and `MarketingToolName`.

## 3. Standing release: `src/marketing-standing-release.ts`

`MarketingStandingRelease`: id (kebab-case), kind (a
`MarketingStandingReleaseId`), client, owner (agent id), basedOn
(`MarketingRef`, optional), states (a record from each word of the
kind's `mustState`, except `owner` and `end date`, to the text that
states it), limits (optional: `budgetCap`, `perActionCap` as `Money`,
`perDay` as an integer), level (1 or 2), start and end (`IsoDate`),
releasedBy (name and role of a person), releasedOn, status (`active`,
`ended`, `revoked`). Rules, each an issue with a path: the owner is
the kind's owner in the policy; `basedOn` is present and names the
kind's artifact when the policy gives one; every `mustState` word
(except `owner` and `end date`) has a non-empty entry and no other key
appears; level is at least the kind's `fromLevel`; end is after start
and at most 366 days after it; releasedOn is not after start.

## Limits

Touch only `tools/gen-policy.mjs`, `tools/gen-policy.test.mjs`, root
`package.json` (the two scripts), and in `packages/contract/`:
`src/marketing-policy.ts`, `src/marketing-lifecycle.ts`,
`src/marketing-tools.ts`, `src/marketing-standing-release.ts` and
their tests. Do not edit `index.ts` (the lead regenerates it),
`tools/gen-org.mjs`, the envelope, the fields file, the registry,
`org/`, `skills/`, `docs/`. House style as in the existing files: one
name for a schema and its type, extensionless imports, double quotes,
`Marketing`/`MARKETING_` prefixes, tests in `tests/`, files under
about 300 lines (a generated file may pass it and says so). The data
under `org/` is being corrected by another unit while you work: write
nothing that depends on one class id or row being there. If a rule
here cannot be met, or two conflict, stop and report.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r test`,
`node --test tools/*.test.mjs`, `node tools/gen-org.mjs --check`,
`node tools/gen-policy.mjs --check`, `node tools/check-lines.mjs`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-c: pushed <sha>`; each check's result and test counts; what you
generated (counts of classes by kind, standing releases, never rules,
lifecycle rows); data you found inconsistent under `org/` (file, row);
decisions this brief did not settle; skipped; deviated and why; risks.
End commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
