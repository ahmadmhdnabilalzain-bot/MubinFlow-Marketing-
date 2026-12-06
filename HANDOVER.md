# Handover

## START HERE

- This repository holds an AI marketing agency for UAE businesses: 17
  agents, each with a senior-level knowledge pack, working through a
  client lifecycle from onboarding to reporting. It will link into the
  MubinFlow platform as the "Social media and digital marketing" module
  group.
- Read in this order: this file; `LEDGER.md` (owner decisions and the
  lead's calls); `docs/standards/knowledge-pack.md`;
  `docs/superpowers/specs/2026-12-06-marketing-agency-module-design.md`;
  `docs/superpowers/plans/2026-12-06-plan-1-knowledge-packs.md`.
- The integration branch is `claude/zen-fermi-i987q2`. `main` holds
  only the first commit. No pull request is opened unless the owner
  says "open the pull request".
- The way of working is in `CLAUDE.md`: a lead session plans, briefs,
  monitors, reviews and merges; Sonnet 5.5 sub-sessions build.

## What this project is

The owner's direction of 2026-12-06 is kept word for word in
`docs/direction/2026-12-06-owner-direction.md`. In short: ten service
areas to master, 17 roles at senior level, a pipeline of 13 agents, and
an org chart that says who signs off what. The machine-readable form is
in `org/org.json` and `org/artifacts.json`.

## Current state (2026-12-06)

Stages 1 and 2 of four are built and accepted: the knowledge, and
the agents and workflow on paper. Stage 3 (the runtime) is next.

- All 25 knowledge packs are merged: 17 role packs and 8 shared packs,
  about 900 files. Each was examined by an independent reviewer (an
  exam taken by a fresh agent holding only the pack, a sample of
  sources opened, coverage against the brief), fixed by the session
  that built it, re-checked by the lead and merged. One pack
  (`industry-playbooks`) was rewritten after its first review and
  reviewed again.
- The packs were then aligned to `docs/standards/hand-offs.md`: one
  meaning for sign-off, review, client approval, release and standing
  release; one header for every hand-off document; one home for each
  kind of fact; break-even on contribution. Every check passes:
  `node tools/validate-pack.mjs --all`, `node tools/check-org.mjs`,
  `node tools/check-lines.mjs`, 209 tool tests.
- A final cross-pack check of the finished tree found a last set of
  small disagreements and one larger gap: worked examples that did not
  follow their own templates. The standard (now version 6) makes a
  template and its examples one contract, and the checker enforces
  the structure. Every pack's writer made its pack pass: all 25 packs
  are merged and `npm run check` passes.
- Stage 2 (agents and workflow) is complete; its unit list and
  status are in
  `docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`.
  Merged and passing `npm run check`: a schema for each of the 53
  hand-off documents (`packages/contract/`), tested on the pack's own
  worked example; the release policy and the order of work as data
  (`org/lifecycle/`, `org/release-policy/`) and as generated
  constants; the inputs of the seven tools an agent may call; the
  workflow rules as pure, property-tested functions
  (`packages/engine/src/marketing/`), reviewed independently; one
  operating protocol (`protocol/`) and 17 generated agent files
  (`agents/<id>/agent.md`), with a model per agent in
  `org/runtime.json`.
- The schemas exposed 881 places where a worked example left out
  something its own template asks for. Each went back to the pack
  that owns the example; none is left, and
  `packages/contract/tests/fixtures/marketing/<id>.patches.json` is
  an empty list for every document.
- The proof: `packages/engine/tests/marketing/walkthrough.test.ts`
  takes an invented client through all 53 documents in the order of
  work, at release level 1 (regulated sector) and level 2, 129 moves
  each, parsing the document after every move, and shows that a
  skipped signer, a skipped client approval, a missing prerequisite
  and an outside reviewer are each refused. `node tools/check-org.mjs`
  fails when a document lacks its template, example, schema or
  fixture, when an agent lacks its pack, definition or model, or when
  a fixture is patched. `docs/link/mubinflow.md` says where each file
  goes in the main product and what stage 3 must build.
- Each unit that decides something for a client was read by an
  independent session: the workflow rules once, the protocol and
  agent files twice. Their findings and the fixes are in
  `docs/briefs/s2-e2-review-fixes.md`, `s2-f2-review-fixes.md` and
  `s2-f3-second-review.md`.
- Not started: the runtime and its link to MubinFlow (stage 3),
  evaluation runs and an end-to-end dry run (stage 4).

Pack status is in the unit list of plan 1; stage 2 units are in
plan 2.

## Run it

```
node tools/check-lines.mjs
node tools/validate-pack.mjs skills/<pack-id>
node tools/validate-pack.mjs --all
node --test tools/*.test.mjs
npm run check
```

Node 22 or later and pnpm 10.28.0; `pnpm install --frozen-lockfile`
before the TypeScript checks. `npm run gen` rebuilds the generated
files of `packages/contract/src/` from `org/`.

## Where things are

- `skills/<pack-id>/`: a knowledge pack. `SKILL.md` is its router.
- `evals/<pack-id>/`: the tests an agent takes on that pack.
- `org/org.json`: roster, reporting lines, pipeline order, stages.
- `org/artifacts.json`: every hand-off document, its maker and signer.
- `org/packs.json`: what each pack must contain; the checker reads it.
- `docs/standards/`: the pack standard, the hand-off and release
  rules, and the fixture clients.
- `docs/briefs/`: one brief per pack, and how to start a sub-session.
- `docs/verification/`: one note per finished pack.
- `org/lifecycle/`, `org/release-policy/`: the order of work and who
  may do what at each release level.
- `packages/contract/`: a schema for each hand-off document, the
  shared frame, the tool inputs; generated constants from `org/`.
- `packages/engine/`: the workflow rules.
- `protocol/`, `agents/`: the operating protocol and the generated
  agent files.
- `tools/`: the checkers, the generators and their tests.

## How to start or resume a sub-session

See `docs/briefs/README.md` for the exact call and the kickoff message.

## Known limits and open questions

- Islamic calendar dates for 2027 in the packs are estimates until
  announced.
- Legal content is guidance for marketers; nothing here is legal
  advice, and no file claims compliance.
- No agent yet runs for a real client: connections to social, ad and
  messaging accounts are stage 3 and need the owner's accounts.
- The exam each reviewer runs uses scenarios written by the pack's own
  author, so a high score shows a pack answers its own tests. Later
  reviewers add questions of their own; stage 4 needs scenarios written
  independently of every pack.
- Arabic wording in the packs has had no native review.
- Some official pages refuse automated reading; facts that rest on
  them are tagged `[unverified]` in the packs and need a person with a
  browser.

- Nothing here has run against a model or the hosted agent platform:
  the agent files follow its documented format, but its deploy tool
  has not been run on them.
- The rules assume things only a runtime can do (store whether a
  strategy is major, keep a person's release queue, deliver an
  escalation as a task): `docs/link/mubinflow.md` lists them.
- The shape files tell an agent the fields of a document but not the
  rules across fields (rows that must add up); the host's refusal
  names those.
- Every agent may search and read the web. The protocol forbids
  putting a client's facts in a query; stage 3 should decide whether
  to limit the sites.

## Next step

Stage 3 is designed and planned; part 3A has begun.

- Owner's words: `docs/direction/` files 2 to 27; rulings and the
  lead's reading: `LEDGER.md` sections 4 to 4aa.
- Design: `docs/superpowers/specs/2026-12-06-stage-3-product-design.md`
  and `2026-12-06-stage-3-core-design.md`. Plan:
  `docs/superpowers/plans/2026-12-06-plan-3-product.md`. Facts:
  `docs/research/` (the benchmark study has three parts).
- Merged since stage 2: delivery ceilings in `platform-specs`; the
  `video-editing` and `media-generation` packs (27 packs validate);
  the upgrade of `video-production` (cinematography, storyboards,
  frameworks, plan scoring, finding the idea); unit A0, the policy
  map (`docs/standards/product-policy.md` and its parts are generated
  from `org/`); unit A2, the monthly competitor watch (54 documents
  in the catalogue; the stage 2 figures above say 53).
- Merged since: unit A1, the words (the standard at version 8, the
  protocol, the eighth tool `platform_read`, the packs' statements,
  the generated role text, the link document); `video-editing`
  rounds 4 and 5; A3 (the `library` screen, the `arabicCheck`
  setting, the project plan out of the product: fifteen screens).
- Counts today: 18 agents (the Arabic language editor was added in
  stage 3), 28 packs, 55 documents in the catalogue, fifteen client
  screens, eight tools. The stage 1 and 2 figures above are as they
  were when those stages closed.
- Merged in stage 3 so far: A0 to A5 (policy map, words, competitor
  watch, data rows, the Arabic language editor, onboarding as the
  product does it); C1 to C2 (the product's records); Q1
  (`docs/standards/quality-bar.md`); G1 to G4 (strategy, creative and
  copy, design, privacy and rights against the owner's blueprint);
  rounds on `video-editing` (to round 6), `video-production` (round
  3), `media-generation` (round 4), `platform-specs` (encoding
  settings).
- Merged since: E6, content money and media in the engine (after an
  independent review and a fix round); C3 (platform, item and amount
  on an action; the campaign as created; one client-id type); the
  shared pack `motion-design` (29 packs now).
- Merged since: D1, the media documents and the learning log (the
  catalogue holds 58 documents: `production-plan`,
  `video-deliverable` and `learning-log` are new, and the review
  decision carries the release scorecard); `waivedBy` on the
  lifecycle rows (`LEDGER.md` 4y; a video deliverable needs the
  client's approval always, until the owner rules otherwise); the
  Arabic editor's second and third rounds; the join step.
- Merged since: E5, outward actions in the engine, after three fix
  rounds, two independent reviews and the lead's own attacks (the
  last hole, two platform words satisfied by one, was found by the
  property written from the rule's own sentence once the data
  changed under it); A6 (the budget standing releases state their
  platforms and campaigns); C4 (records the ports needed; a machine
  form for digits in the Arabic brand sheet); M1, the core's ports
  and an in-memory host (`packages/marketing`, the third package).
- Merged since: M1's fix rounds (to round 4: one card-number rule,
  the contract's) and M5, the meter and billing, rounds 1 and 2
  (`LEDGER.md` 4z). Lead head after them: check exit 0; tools 381
  tests, contract 1949, engine 692, marketing 265.
- Merged since: M5 rounds 3 and 4 (one plan charge a period
  whatever the card; a card-number rule built for an accidental
  paste in any form; two kinds of string, a contract shape or free
  text; a cost and a settlement in one write; billing rules in the
  engine), each after a second independent read; C6 with round 4 (a
  plan approval that charges nothing, the invoice number record,
  trigger event kinds); M1 round 5 (a keyed inbox put and audit
  append, a run lease per client, invoice numbers issued by the
  store, create-only collections); A1 round 3 (the words for level
  0, triggers, regulated clients and held actions); `motion-design`
  round 3 and `video-editing` round 7. Lead head after them: check
  exit 0; contract 2237, engine 714, marketing 344.
- Merged since: E4, scope, periods, level, triggers and next steps
  (after a second independent read; a short fix round follows on
  `claude/s3-e4`); E5 round 4 (the spend rule counts each dirham
  once); M3, the flagger (round 4; its second read is in hand).
  Lead head after them: check exit 0; contract 2237, engine 1012,
  marketing 481.
- Running: M2a, the tool host and the orchestrator
  (`claude/s3-m2a`), and M2b, the release queue, the plan approval
  and the switches (`claude/s3-m2b`), both from
  `docs/briefs/s3-m2-run-and-release.md`.
- Merged since: E7, the Arabic comparison, the ready gate and the
  regulated flag (round 3, after two independent reads and the
  lead's own spot check: a transcript passes only when it is the
  script word for word, and an unsure one needs the client's own
  confirmation of that file); M4, the action worker (round 4; its
  second read is in hand); E4 round 4; M5 round 5 (a pending charge
  settled by asking the provider); M1 round 6. Lead head: check exit
  0; contract 2237, engine 1319, marketing 575 and one waiting test
  (an activation inside its campaign's total, for E5 round 5).
- Running: M2a and M2b (above); M6, sync (`claude/s3-m6`), M7,
  intake (`claude/s3-m7`) and M8, the Arabic check as a service
  (`claude/s3-m8`), all three from `docs/briefs/s3-m6-m7-m8.md`.
- In fix rounds: M3 round 5 (`claude/s3-m3`: an action due in a
  later period is judged for that period; ids in one letter case);
  E5 round 5 (`claude/s3-e5`: the judged action counted as the spend
  rule counts the others); C7 on `claude/s3-c1` (every marketing id
  a lower-case UUID; the classification, stored payload, piece
  texts and Arabic confirmation records; the asset's hash).
- When C7 is merged: M3, M4 and M8 swap their stand-in records
  (each marked `// contract: missing`) for the contract's.
- Each unit is merged only after the lead has re-run its checks on
  a merge trial; the money and consent rules are also attacked by a
  second reader, and what that reader finds becomes the next round.
- Merged since: C5, items 1 to 12 (the flag record, the payload
  hash and the remaining payload types, the conversation record, the
  `awaiting-holder` state, operator settings fields, a withdrawn
  operator release, the dropped-piece decision, the Arabic review
  and the regulated-sector table as records, a client's users, a
  platform's kind and which paid service an ad platform serves).
  Items 13 and 14 followed: which payloads an action class may
  carry (`MARKETING_CLASS_PAYLOADS`) and an action's latest time
  (`notAfter`). The four workers above were told. Contract tests:
  2140.
- V1, the second finished piece (`claude/s3-v1`), is reported and
  stays on its branch, as V0 does. The lead looked at its frames: a
  clear step up (the product from the first frame, depth, readable
  type, an Arabic file of its own). It is in a second round for what
  the frames showed. Two areas of its scorecard cannot be scored
  without ears and a client photograph, so it is not a pass. What
  it taught went to `motion-design` (round 3) and `video-editing`
  (round 7).
- Then: M2 (tool host, orchestrator, release queue, plan approval,
  batches) after E4; it derives each document's trigger from the
  released plan and creates a standing record's usage row with the
  record; M6 (sync);
  M7 (intake) and M8 (the Arabic check), which need a
  small engine unit first (Arabic detection and the comparison of a
  transcript with its script; the regulated flag from a licence's
  activity); the Arabic editor's examples to use the new machine
  form for digits; a native Gulf Arabic reader's pass over the
  `arabic-editor` pack before a real client (the owner's to
  arrange).
- Waiting for the owner (the cautious form stands meanwhile): a video
  is always shown to the client before it goes public (`LEDGER.md`
  4y); a piece dropped after the client has paid is treated as owed
  to the client, not as spent, until the owner says whether it is
  replaced or refunded.
- The applied sample V0 (`claude/s3-v0`) is finished and NOT
  accepted: correct in measurement and in its Arabic lettering, weak
  in picture (composition, depth, type scale, no product shown). It
  stays on its branch. Its lessons went into the packs; the second
  piece (V1) is being made from them, and then the six tests of the
  quality bar.
- When merging units: each regenerates `agents/` and
  `skills/document-shapes/`; on a conflict there, take either side
  and run `npm run gen`. A router (`SKILL.md`) can conflict or pass
  its length limit when two units' lines meet: `npm run check` shows
  it.
- The owner's blueprint for a media creator
  (`docs/direction/2026-12-06-owner-direction-27-blueprint.md`,
  `LEDGER.md` 4x) is the acceptance list for the media work: each
  requirement is being checked against the packs, and each gap
  becomes a unit. The check is done (585 requirements read) and the
  units above close what it found thin or absent.
- Owner's part: accounts in the company's name (payment provider,
  ElevenLabs, Higgsfield, a developer account per platform), the
  words of the client's terms, the product's name and domain. On the
  Higgsfield account, switch on "Exclude data from training" before
  any client material is sent.
  The renderer chosen for motion pieces (Remotion) needs a paid
  company licence above a small team size: check its terms before
  the first paying client.
