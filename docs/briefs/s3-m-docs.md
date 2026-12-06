# Brief: stage 3, unit D1: the media documents and the learning log

ROLE: WORKER

Branch: `claude/s3-d1`. Lead: the session that started you. Time
limit: 150 minutes. Open no pull request. Do the work yourself.

## Goal

The catalogue of documents (`org/artifacts.json`) stops at the brief
for a video. What is made after it, the plan before money is spent,
the finished piece with its checks, and what the agency learned, is
described in the packs but is no document an agent hands off, a
reviewer signs or the product can gate on. The owner's specification
of a media creator asks for exactly these records
(`docs/direction/2026-12-06-owner-direction-27-blueprint.md`,
sections 16.5, 19.4, 20, 22.5, 24 and 27; the lead's reading is
`LEDGER.md` 4x), and the engine's attempt rule needs the steps of a
piece declared before its first paid call
(`docs/briefs/s3-e-engine.md`, E6 rule 3). Add the documents, wired
end to end exactly as an existing document is wired.

Done when the checks pass, the catalogue holds three more documents,
each with its schema, test, fixture, template, example, lifecycle
row and generated shape, and the leftovers in "Also" are gone.

## Read first

`CLAUDE.md`; `docs/standards/hand-offs.md`,
`docs/standards/knowledge-pack.md`, `docs/standards/quality-bar.md`,
`docs/standards/fixture-clients.md`; `LEDGER.md` 4k, 4s to 4x; how
one document is wired end to end: `design-deliverable` in
`org/artifacts.json`, `org/lifecycle/`, `org/services.json`,
`org/product.json`, `packages/contract/src/` (its schema, test,
fixture, stage entry, patches file), its template and examples in
`skills/graphic-designer/`, and `docs/briefs/s2-b-artifact-schemas.md`
(the rules for a schema, fixture and test apply unchanged); how a
recent document was added: `arabic-brand-sheet` (the commit "Merge
unit A4"); the packs these documents come from:
`skills/video-editing/` (artifacts-picture.md,
artifacts-sound-and-delivery.md, final-check.md, scoring-sheet.md,
media-management.md, inputs.md), `skills/media-generation/`
(request-sheet.md, attempt-budget.md), `skills/video-production/`
(storyboards-and-shot-lists.md), `skills/marketing-analyst/` and
`skills/marketing-strategist/frameworks/creative-testing.md`; the
records the product keeps for a piece:
`packages/contract/src/marketing-product-piece.ts`, `-media.ts`,
`-asset.ts`. Start with `pnpm install --frozen-lockfile`.

## Decisions made (do not revisit)

1. **`production-plan`**, "Production plan": written before any paid
   call or render for a media piece (a video, a motion piece, a
   generated picture, a voice or sound track). Producer
   `graphic-designer`; sign-off `creative-director`; reviewer
   `social-media-manager`; stage `production`; inside the agency (no
   client approval, no release); cadence per piece. Needs: the
   `creative-brief`; the `video-brief` signed off when the piece is
   a video (a conditional need, `whenId` `piece-is-video`,
   `holdsWhen: "agent"`); the `arabic-brand-sheet` when the piece
   carries Arabic (the conditional need the other documents already
   use). Holds: the piece and its destinations; the route chosen for
   each part (drawn in code, filmed by a person, generated, supplied
   by the client) with the reason; the edit list or motion
   specification by reference to its rows; the title sheet; the mix
   sheet; the declared steps (step id, kind, provider, estimate, the
   request sheet's reference) with the piece's estimate; the right
   size asked for each destination by pointer to the delivery
   ceilings; rights needed and how each is met; who does what
   (Agent or Person); the plan score of the pack.
2. **`video-deliverable`**, "Video deliverable": the finished video
   or audio piece with its evidence. Producer `graphic-designer`;
   sign-off `creative-director`; reviewers `social-media-manager`
   and `arabic-editor`; stage `production`; client approval, release
   and conditional needs exactly as `design-deliverable` has them;
   needs `production-plan` signed off. Holds: the files per
   destination (the delivery sheet: file name by the pack's pattern,
   destination, placement, right size, measured values); the check
   report (each item of the final check with its status from the
   closed list in `video-editing/inputs.md`, and its evidence); the
   maker's scores on the pack's sheet; the rights and asset manifest
   (each licence, consent and release by id, the AI-use list with
   provider and model, the disclosure each destination needs); the
   cost against the estimate, by pointer to the piece's record; what
   a person still has to confirm; version and what changed.
   Add it wherever `design-deliverable` appears on a client screen
   or in a service.
3. **`learning-log`**, "Learning log": what the agency learned for a
   client in a period. Producer `marketing-analyst`; sign-off
   `performance-lead`; stage `optimisation`; cadence monthly; inside
   the agency. Needs the period's reports as the analyst's other
   monthly documents do. Consumers: `marketing-strategist`,
   `creative-director`, `copywriter`, `graphic-designer`,
   `social-media-manager`, `ppc-specialist`, `account-manager`.
   Holds: tests (hypothesis, variable, variants, audience, dates,
   result with its sample, limits, the decision); what worked and
   what did not, each with its evidence and how sure; recurring
   corrections (the fault, how often and where it came back from a
   reviewer or the client, the fix adopted, the template or pack
   line to change); what changes next period; what was learned
   earlier and is now withdrawn. Evidence apart from assumption; no
   winner from a small sample.
4. **`review-decision`** gains, as optional fields: the release
   scorecard of `docs/standards/quality-bar.md` (ten areas with
   points, the feeders not scored, the total), the critical failures
   checked (each: checked, found or not, evidence), and the ten
   questions of the final watch with who answered each (the viewer's
   report, or a person). The creative director's pack gets the
   template lines and one filled example.
5. A field added to an existing schema is optional (tests first:
   accepted with and without); the three new documents follow the
   house rules for a new schema.
6. Templates, examples and a playbook for each new document live in
   the producer's pack: `skills/graphic-designer/` (a playbook "plan
   a media piece before money is spent" and one "deliver and check a
   video", the two templates, an example of each for one fixture
   client: the same piece, planned then delivered) and
   `skills/marketing-analyst/` (a playbook, the template, an
   example). The playbooks point to the craft packs and restate
   none of it. `motion-design` is a pack being written: name it, link
   nothing.

## Also (small leftovers in files you are already in)

- `client-brief`: add `arabic-editor` to its consumers, with the
  hand-off row its template needs; then the `arabic-brand-sheet`
  (template, the two examples in `skills/arabic-editor/examples/`,
  fixture) says "Built from: client-brief" in the usual form. Change
  nothing else in the Arabic editor's pack: another worker is in it.
- The product has no kick-off meeting and no proposal document
  inside the product. Rename what still says so: the name line of
  the onboarding document in `org/artifacts.json` if it says
  "kickoff agenda"; `skills/client-onboarding/playbooks/`
  `welcome-and-kickoff.md` becomes `welcome-and-setup.md` with every
  link to it; mentions in that pack's `SKILL.md` and `tools.md`; the
  project plan fixture's task "Kickoff and input list"; "Built from:
  proposal" in the client brief's and the access checklist's
  templates becomes the intake, in the form the frame check accepts
  (if the check requires a document id there, stop and report what
  it requires).
- Example release lines that name "Agency account lead" or agency
  staff as the person who released: in the packs you touch only,
  make them the client.

## Limits

`org/artifacts.json`, `org/lifecycle/`, `org/services.json`,
`org/product.json` (only where `design-deliverable` is listed);
`packages/contract/src/` for the three new schemas, the
`review-decision` schema and their stage entries, tests, fixtures
and patches files; the packs `graphic-designer`, `marketing-analyst`,
`creative-director` (the review decision's template and example
only), `client-onboarding` (the leftovers only), and the two lines
in the Arabic editor's files named above; tools and tests that count
documents; generated files after `npm run gen`. Do not touch
`packages/engine/`, the protocol, the standards, or any other pack.
No real company or person; fixture clients only. Lines at most 80
characters; files under about 300 lines; British spelling; no claim
of compliance. If a check needs something this brief did not
foresee, or a rule here cannot be met, stop and report.

## Checks

`pnpm install --frozen-lockfile`, `node tools/check-org.mjs`,
`node --test tools/*.test.mjs`,
`node tools/validate-pack.mjs skills/<each pack you edited>`,
`npm run gen`, `npm run gen:check`, `pnpm -r typecheck`,
`pnpm -r test`, `node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-d1: pushed <sha>`; each check's result and counts; the data rows
added and changed; the schema fields of each new document in a line
each; files touched outside the list with the reason; what you could
not decide; skipped; deviated and why; risks. End commit messages
with the trailer your session's own attribution reminder gives.
