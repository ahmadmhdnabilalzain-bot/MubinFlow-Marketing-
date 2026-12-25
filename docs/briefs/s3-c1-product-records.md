# Brief: stage 3, unit C1: the product's records

ROLE: WORKER

Branch: `claude/s3-c1`. Lead: the session that started you. Time
limit: 120 minutes. Open no pull request. Do the work yourself.

## Goal

Typed, tested schemas in `packages/contract` for every record the
product keeps: who the client is and what it asked for, its budgets
and what was charged, its connections to platforms, what the agents
may make and post, every outward action, every media job and its
cost. The engine and the core are written against these next, so a
wrong field here is paid for many times: where a rule below and the
designs disagree, or a design is silent on something that changes a
field, stop and report; do not guess.

Done when the checks pass, every record in the list below has a
schema, a fixture that is accepted, and tests that reject at least
three broken variants each (asserting the path of the first issue),
and every invariant under "Rules a schema enforces" has a failing
variant.

## Read first

`CLAUDE.md`; both design files in `docs/superpowers/specs/`
(`2026-12-06-stage-3-product-design.md`,
`2026-12-06-stage-3-core-design.md`); `LEDGER.md` sections 4 to 4o;
`docs/history/chat-owner-*` records 2 to 16; `org/product.json`,
`org/services.json`; in `packages/contract/`: `src/primitives.ts`,
`src/marketing-fields.ts`, `src/marketing-envelope.ts`,
`src/marketing-standing-release.ts`, `src/marketing-tools.ts`,
`src/marketing-policy.ts`, `src/marketing-product.ts` (generated),
one `marketing-art-*.ts` with its test and fixture for the house
style, `tests/marketing-fixture.ts`; `docs/research/s3-formats.md`,
`s3-billing.md`, `s3-media-1.md`, `s3-media-2.md`,
`skills/platform-specs/delivery-ceilings.md`,
`skills/video-editing/inputs.md` if it exists on your branch. Start
with `pnpm install --frozen-lockfile`.

## Decisions made (do not revisit)

- House style as plan 2: flat `src/`, kebab-case files named
  `marketing-product-<topic>.ts`, one name for a schema and its
  type, `z.strictObject` everywhere, a one-line JSDoc on each
  export, names starting `Marketing` or `MARKETING_`. Fixtures in
  `tests/fixtures/marketing-product/<record>.json`, an invented
  client only. `src/index.ts` is generated: run `npm run gen`.
- Money charged to a client: `Money` (AED string). A provider's
  cost: `MarketingUsdMicros`, a non-negative integer of millionths
  of a US dollar. An exchange rate: a decimal string with its date
  and source. Never a float for money.
- A time of day or an instant: the existing primitives. A period:
  `MarketingPeriod`.
- Ids. `MarketingContentKind`: `short-video`, `carousel`, `image`,
  `customer-content`, `text`, `long-video`, `infographic`,
  `interactive`, `testimonial`, `article`, `story`, `shoppable`.
  `MarketingPlatformId`: `instagram`, `facebook`, `tiktok`, `x`,
  `youtube`, `linkedin`, `snapchat`, `google-business-profile`,
  `meta-ads`, `tiktok-ads`, `google-ads`, `linkedin-ads`,
  `snapchat-ads`, `x-ads`, `google-analytics`, `search-console`,
  `tag-manager`. `MarketingWayIn`: `operator-app`,
  `scheduling-platform`, `client-key`. `MarketingRole`:
  `client-owner`, `client-member`, `operator`.
  `MarketingMediaKind`: `image`, `video`, `voice`, `sound`, `music`.
- A secret is never in a record. A record holds `secretRef` (an
  opaque id the Secrets port understands) and, for a key the client
  typed, `lastFour`, `savedAt`, `lastTest` (`passed`, `failed`,
  `not-run`) and nothing else about it.
- Text that came from outside (a comment, a message, a file's text,
  a platform's answer) is held in a field whose name ends `Data`,
  so no reader mistakes it for instruction.

## Records (one schema each; group into files by topic)

Client: profile (names in English and Arabic, sector, the regulated
flag and where it came from, languages, links); intake (file
references by purpose: logo, profile, licence, catalogue, other;
website and social links; the notes box as `notesData`); the switch
(`on` or `off`), pauses (by whom, when, why) and the level derived;
scope (services in scope with the reason for each one out); content
choice (`boxes` with the ticked kinds, or `experts`).

Money: budgets for a period (content creating, boosting and others);
the cost table (per content kind and per unit of length: typical
cost in `MarketingUsdMicros`, the date and the source of the
figure); the default mix (weights per kind); an expectation (per
kind: count, length each, estimated cost and price; what is left);
plan approval (who, when, the documents and their versions, the
standing releases created, the charge); a piece's reservation; a
cost entry (client, period, provider, job or run, actual cost, the
rate used); a charge and its invoice (provider reference, amount,
state, tax line absent or present with number and rate); a top-up;
what each provider's balance must hold.

Connections: a connection (platform, way in, the account linked,
state: `not-linked`, `linked`, `lapsed`, `revoked`, `restricted`;
`secretRef`; lapse date; consents given with their wording and
date); a capability (platform, operation or content kind, `offered`,
the page and the date that say so, limits, quota, minimum budget,
whether a total is enforced, the output ceiling, whether the holder
must confirm each post, how long data may be kept); account state
(payment method present, restricted).

Campaigns: a campaign specification with a common part (objective,
budget and total, schedule, audiences, placements, bidding,
creative references, tracking) and a platform part
(`platform: MarketingPlatformId` and `settings`, an object each
adapter validates with its own schema later: here it is a record of
JSON values, and the test shows that a common part without a total
is refused); an audience specification.

Posting and actions: a post (platform, kind, the documents it comes
from, media references, words, the time it is due, state, the
platform's id once public, platform fields such as a privacy choice
or a generated-content label); an action (client, class id, agent,
what it would do as a typed payload reference, when due, an
idempotency key, what allowed it: `alone`, `standing` with the
record, `protective`, or `person` with the release; state; attempts;
the answer stored); a release-queue item (for `client` or
`operator`, what was prepared, the flags raised, the batch it
belongs to); a release (who, role, when, the exact action or
actions by id and by a hash of the payload); a batch.

Media: an output profile (pixels, frame rate, bit rate, length,
format, sound); an analysis of a file (the twelve inputs: timed
transcript, sampled frame references, shot boundaries, loudness per
clip, clipping and silence, technical data, scopes or pixel
statistics, mono-sum loudness, sound-to-picture offset, cut
difference scores, speech rate and pauses, level per stem), each
part optional and marked present or missing; a media job (client,
piece, component id, kind, provider, model, the request sheet
reference, the profile asked, attempt number, estimate, actual cost,
state, result reference); customer material and its permission (who
gave it, how, when, for which uses).

Agents: an agent run (task, agent, model, state, usage, actual
cost); a task (client, artifact, what to do, the versions it is
built from, period, state).

## Rules a schema enforces (each with a failing variant in a test)

1. A budget is never negative; a period's two budgets are separate
   fields, with no total.
2. A media job's attempt number is 1 or 2; 3 or more is accepted
   only with an operator's release reference.
3. A media job's asked profile never exceeds the right-size profile
   recorded with it, in any dimension.
4. An action always has an idempotency key; an action allowed by
   `standing` names the record; one allowed by `person` names the
   release; a release names the role, and the role is never an
   agent id.
5. A capability with no page and date has `offered: false`.
6. A connection by `client-key` has `lastFour` of exactly four
   characters and no field that could hold the key.
7. A campaign specification has a total, and its status at creation
   is paused.
8. Customer material without a permission record cannot be marked
   usable.
9. A charge's amount equals the content creating budget of its plan
   approval, or the amount of its top-up; an invoice with a tax line
   has both the number and the rate.
10. A plan approval names at least the budget allocation and its
    version.

## Rulings made after this brief was first written (include them)

Read `LEDGER.md` sections 4k and 4p to 4u, and directions 12 and 17
to 22.

- **Piece and step.** A piece is one deliverable slot of the plan; a
  step is one kind of paid call inside it. A media job belongs to a
  step of a piece. Rule 2 below reads: a step's attempt number is 1
  or 2, and 3 or more only with an operator's release reference; a
  piece records its estimate and its actual cost, and a piece whose
  actual cost passes twice its estimate is refused without that
  reference. Every paid call that produces or changes media is a
  job: generate, edit, extend, upscale, repair, a paid test line,
  training a reference set.
- **Client settings**: `replies` (`client`, `agents`, or not yet
  chosen), `arabicCheck` (on by default), beside the review switch.
- **The brand sheet**: how the brand and its products are written in
  Arabic and English and how each is said, confirmed by the client,
  with who confirmed and when.
- **Analysis** has fourteen parts: the twelve listed, a per-frame
  luminance series with flashes a second and the share of the frame
  that changes, and the viewer's report.
- **The viewer's report**: for one file, a fixed list of questions,
  each with an answer, how sure the viewer is (a number from 0 to
  1), and the time range it refers to; the model that gave it; its
  cost.
- **An Arabic check record**: what was checked (words or speech), by
  which check, the result (`passed`, `failed`, `unsure`), the
  evidence.
- **Screens and persons** come from the generated
  `marketing-product.ts`; a release names a person kind (`client` or
  `operator`), never `no-one`.

## Limits

Touch only `packages/contract/src/marketing-product-*.ts` (not the
generated `marketing-product.ts`), `packages/contract/tests/` for
your tests and fixtures, and the generated `src/index.ts`. Do not
edit `marketing-tools.ts`, the envelope, the policy or lifecycle
files, `packages/engine`, `org/`, `tools/`, `docs/`. Add no
dependency. Lines at most 80 characters; files under about 300
lines; functions under about 30. If a rule here cannot be met, or
two conflict, stop and report.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`pnpm -r test`, `npm run gen:check`, `node tools/check-lines.mjs`,
`npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-c1: pushed <sha>`; each check's result and test counts; the
files with their records; for each record the fields you added that
this brief did not name, with the design line that calls for them;
every place the designs were silent or disagreed and what you did;
skipped; deviated and why; risks. End commit messages with the
trailer your session's own attribution reminder gives.
