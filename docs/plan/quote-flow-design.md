# Quote flow: design map for the lead

Worker report, 14 December 2026. Read-only study; nothing else changed.
Sources: `org/lifecycle/*.json`, `org/artifacts.json`,
`org/services.json`, `org/product.json`, `org/runtime.json`, LEDGER
4ci, 4fu, 4gj, 4hd to 4hg, and the code named in C. Short names: AM
account-manager, CD creative-director, MD managing-director, SMM
social-media-manager, GS generation-specialist, QR quality-reviewer,
AE arabic-editor, GR gulf-reader, PL performance-lead, GD
graphic-designer, CA client approval (`clientApproved`).

## A. Today: from client-brief to the proposal

Facts that shape the rest:
- `proposal` is agency-only (`inProduct: false`), made by the MD, no
  needs, no signer. The client sees `agency-recommendation` and
  chooses a tier on it (`product.json` screen `recommendation`;
  `signup/src/tiers.ts` reads tiers from its rows). In practice the
  recommendation is the quote.
- Acceptance is a gate, not a step: `marketing-strategy`,
  `measurement-plan` and what follows need `agency-recommendation:
  signed-off + CA`.
- A social client has four of nine assessments sold (social, copy,
  design, arabic); the rest are waived (`orchestrator-order.ts`).

Before the quote (artifact: maker; reviewers; signer; needs):
1. client-brief: client-onboarding; none; AM; none. Client confirms.
2. research-dossier: strategist; none; AM; brief.
3. assessment-social: SMM; none; AM; brief.
4. assessment-copy, -design, -arabic: copywriter, GD, AE; none; CD;
   brief.
5. win-plan: strategist; CD, SMM, PL, trend-analyst; MD; brief and
   all assessments.
6. agency-recommendation: AM; strategist, analyst, PM, CD, PL,
   ops-manager; MD; brief, assessments, win-plan. Client chooses.
7. cost-model: costing-analyst; ops-manager; MD; needs nothing, so it
   waits for no plan (its playbook: "the client's plan of post types if
   one exists"). Listed first in the onboarding order, feeds `proposal`.

After acceptance (all behind the strategy, so none can start sooner):
8. access-checklist, onboarding-pack: client-onboarding; none; AM.
9. measurement-plan: analyst; none; AM; rec+CA, access.
10. marketing-strategy: strategist; CD, PL; AM, MD if major, CA;
    needs brief, dossier, measurement-plan, rec+CA.
11. brand-guidelines, content-pillars, roadmap-90d: CD or strategist;
    AE, GR for guidelines; AM; strategy+CA.
12. creative-brief, creative-direction: CD; none; none or AM.
13. copy-deliverable: copywriter; SEO, PPC, CRM, SMM, AE, GR; CD.
14. content-calendar: SMM; CD, AE, GR, trend-analyst; AM, CA.
15. video-brief: SMM; AE; CD; calendar, pillars, copy.
16. production-plan: film-producer; SMM, GD, GS, film-editor; CD.
17. generation-plan: GS; QR, sound-designer; CD; production-plan.
18. design-deliverable, rough-cut, passes, video-deliverable: GD,
    film-editor, colourist, sound-designer, compositor; QR; CD, CA.

So `content-calendar`, `production-plan` and `generation-plan` sit
after acceptance. `cost-model` sits before it but is tied to no plan.

Conflicts with the owner's flow:
1. Nine assessments, `win-plan` and six reviewers run before the quote;
   all the planning runs after it.
2. Rivals are searched per client (`rival-find`, `social-study.md`),
   not read from a standing list.
3. Review is wide: six on the recommendation and copy, four on the
   production plan, against "one reviewer plus signer".
4. `runtime.json` gives Fable 5.2 to all 31 ("Highest model for every
   role (LEDGER 4be)"), against 4hg.

## B. Proposed: the chain for a social-media client

Rule: reuse existing artifacts; move planning before the proposal; keep
CA as the acceptance step; add one data file, no new artifact.

### B1. Phases and parallel groups

Agents start as their needs are met; code only starts them, fetches,
stores and does the margin arithmetic (4hf, 4ml).
- P0 Intake: client-brief (client-onboarding) from the straight
  questions, site and profile.
- P1 Study, all in parallel, each needs only the brief: assessment-
  social (SMM, last 30 posts), assessment-copy, -design, -arabic,
  research-dossier (strategist: every page and link, what it sells,
  past strategy), competitor-watch (strategist, from the stored list),
  and the package shape (AM: three packages; animation, real footage,
  client photos).
- P2 Strategy: marketing-strategy and content-pillars (strategist),
  brand-guidelines (CD). Needs P1 signed.
- P3 Plan the 22-piece package once: creative-direction,
  creative-brief (CD), content-calendar (SMM); then per piece in
  parallel copy-deliverable (copywriter), video-brief (SMM),
  production-plan (film-producer, sound lines from sound-designer),
  generation-plan (GS: the final prompts, Opus).
- P4 Costing: cost-model (costing-analyst) from the generation-plans;
  the calculator shows the margin against the fixed prices and the 13 and 9
  subsets.
- P5 Quote: agency-recommendation (AM): three packages, price, what
  the client gets. Needs cost-model signed.
- P6 Acceptance: the client chooses a tier and approves strategy,
  guidelines and calendar in one go (screens `recommendation`,
  `strategy`, `plan`).
- P7 After: access-checklist, measurement-plan, roadmap, then
  generate only: design-deliverable, rough-cut, passes,
  video-deliverable, scheduling. Nothing is generated before P6.

Moves before the proposal: research-dossier, competitor-watch,
marketing-strategy, content-pillars, brand-guidelines,
creative-direction, creative-brief, content-calendar, copy-deliverable,
video-brief, production-plan, generation-plan, cost-model. Stay after:
access-checklist, onboarding-pack, resource-confirmation,
measurement-plan, roadmap-90d, budget-allocation, project-plan and
every generating step. `win-plan` leaves the social path (see E4).

### B2. Reviewers: at most one, plus the signer

- brief, assessments, dossier: none; AM (CD for copy, design, arabic).
- competitor-watch: none (the list is already signed); AM. Drops the
  analyst.
- marketing-strategy: CD; AM, and MD (first strategy is major). Drops PL.
- brand-guidelines: AE; AM. Drops GR (kept at release, below).
- content-calendar: CD; AM. Drops AE, GR, trend-analyst.
- copy-deliverable: AE; CD. Drops SEO, PPC, CRM, SMM, GR.
- video-brief: AE; CD. As today.
- production-plan: none; CD. Drops SMM, GD, GS, film-editor.
- generation-plan: QR; CD. Drops sound-designer.
- cost-model: ops-manager; MD. As today.
- agency-recommendation: ops-manager; MD. Drops five.

No document before the quote needs two reviewers. The Gulf reader's
check stays on the existing Arabic check shown to the client before
release (`product.json`, `arabicCheck`); see E3.

Agents that take part (16 of 31): client-onboarding, SMM, copywriter,
GD, AE, strategist, trend-analyst (list refresh), CD, film-producer,
sound-designer, GS, QR, costing-analyst, ops-manager, AM, MD. Not
needed for a social quote: analyst, SEO, PPC, CRO, CRM, web, logo, kit,
PL, PM, colourist, compositor, film-editor, community-manager, GR.

### B3. Largest package once; the others are subsets

The 22-piece month (11 carousels, 11 films) is planned fully, piece by
piece, once. The 13 and 9 packages are lists of piece ids the AM picks
from the same calendar rows (same half-and-half mix), so nothing is
re-planned and each gets its cost-model lines from the same sheets.
Each piece plan holds copy, script, shots, voice and music lines and
the final generation prompt, so after acceptance the agency presses
generate.

### B4. The stored top five per category

- Where: a new org data file, `org/category-rivals.json`. No existing
  artifact fits: `competitor-watch` and `trend-watch` are per client.
  Entry: `category`, `asOf`, five `accounts` (handle, site, why it
  works, studied post ids), `source`. Dubai is the bar for every client
  (4he); UAE only (4fq).
- Fresh: the trend-analyst refreshes each category monthly with the
  same 30-post reading as the client study; the strategist signs; a
  quote that meets an entry older than 45 days refreshes it first. A
  new category is built once, on first use.
- Per client, `competitor-watch` cites the entry and adds only the
  client's gap. `rival-find` becomes the refresher's tool.

## C. Changes needed, file by file

### C1. org JSON (then regenerate, see C3)

- `org/lifecycle/onboarding.json`: `cost-model` needs
  `generation-plan` and `production-plan` signed (today `needs: []`);
  `agency-recommendation` needs `cost-model`, `content-calendar` and
  `marketing-strategy` signed and drops `win-plan` and the five unsold
  assessments; the order puts it last.
- `org/lifecycle/strategy.json`: `marketing-strategy` and
  `content-pillars` need brief and dossier only (drop
  `agency-recommendation:signed-off+CA`, `measurement-plan`);
  `measurement-plan` and `roadmap-90d` keep the CA need and move
  after; `competitor-watch` needs the brief, not the dossier.
- `org/lifecycle/production.json`: the planning documents run before
  acceptance, their upstream no longer needing CA;
  `design-deliverable` and `rough-cut` gain `agency-recommendation:
  signed-off + CA` (the press-generate gate).
- `org/artifacts.json`: shorten `reviewers` as in B2. Stage tags may
  stay; order comes from `needs` (C3).
- `org/product.json`: the `recommendation` screen shows the plan
  documents and the three packages; `strategy` and `plan` approvals
  ride on the same acceptance.
- `org/runtime.json`: MD and generation-specialist on Opus, all others
  Sonnet (4hg), replacing "Highest model for every role".
- New `org/category-rivals.json`, checked in `tools/check-org.mjs`.

### C2. Packs that say the wrong order today

- `skills/account-manager/playbooks/recommend-after-assessment.md:5`
  "**Trigger**: the `research-dossier` and all the assessments chosen
  for the client are signed", and :17-18 "the strategy comes after the
  client chooses".
- `skills/social-media-manager/playbooks/monthly-calendar.md:5,10`
  "Twenty working days before the month starts" and inputs "signed
  `brand-guidelines`, `content-pillars`, `creative-direction`": the
  calendar must also run once before the quote.
- `skills/social-media-manager/playbooks/social-study.md:5-7` "Before
  any plan, the study reads the client's own account and the accounts
  of five rivals in full": rivals now come from the stored list.
- `skills/generation-specialist/playbooks/shot-plan-from-reports.md:
  11-14` inputs `social-report`, `competitor-watch`, `trend-watch`;
  `social-report` is made after posting.
- `skills/costing-analyst/playbooks/estimate-a-package.md` (Inputs)
  "the client's plan of post types if one exists"; the plan now always
  exists. `skills/costing-analyst/SKILL.md:25` "The Managing Director
  quotes your the owner's fixed price".
- `skills/costing-analyst/frameworks/token-budgets.md` "Model: ...
  Fable 5.2, USD 8 in and 40 out" and "none is chosen to save money on
  a line": both conflict with 4hg.
- `skills/marketing-strategist/playbooks/win-plan.md:3-6` "never shown
  to a client"; retire from the social path.
- Every pack that lists the six-reviewer recommendation (CD, PL,
  analyst, PM, ops-manager). `agents/*/agent.md` is generated by
  `tools/build-agents.mjs`.

### C3. Engine and contract code that encodes the order

- Generated: `packages/contract/src/marketing-lifecycle.ts`
  (`MARKETING_LIFECYCLE`, `MARKETING_ORDER`) and `marketing-org.ts`,
  by `tools/gen-policy.mjs` and `tools/gen-org.mjs`.
- `packages/engine/src/marketing/gates.ts` `marketingCanStart`, `met`:
  judge only by `needs` and `clientApproved`; no change. In
  `engine/src/marketing/lifecycle.ts:139` `ORDER` only breaks ties
  (stage keys sort alphabetically); it is not a gate.
- `packages/marketing/src/marketing/services/orchestrator-order.ts`
  (`SOLD_BY`, `marketingAssessmentSold`, `marketingWaiveUnsold`,
  `marketingByDependency`): right for scope; check the new depths.
- `packages/contract/src/marketing-art-agency-recommendation.ts`
  (`MARKETING_ASSESSMENT_MAKERS`, nine disciplines in the shape): the
  recommendation must carry piece counts, plan links, cost per package.
- `packages/signup/src/progress.ts` (`progressOf`, `DISCIPLINES`):
  shows "the brief, the nine assessments and the recommendation";
  show the real phases. `signup/src/tiers.ts` works if rows add counts.
- `packages/marketing/src/marketing/services/toolhost-recommend.ts`
  (`marketingRecommendCheck`) and `toolhost-coverage.ts`: check an
  assessment is signed before a recommendation.
- `packages/package-plan/src/plan.ts`, `mix.ts` (`planMix`, `dress`,
  `FILM_SECONDS`, `SLIDES`): mix and language rotation are fixed in
  code; 4hf says the agents decide. Keep only arithmetic.
- `packages/spec-cost/src/sheet.ts` (`MARKUP`, `priceAed`): stays as
  plumbing; add the two-part sheet of 4hg.
- Scripted walks: `packages/pilot/src/driver.ts:158`, `enter.ts:189`,
  `packages/road/src/steps-study.ts:89-108`,
  `packages/e2e-agency/src/answers.ts`.

### C4. Tests that will need updating

- `packages/contract/tests/`: `marketing-assessments.test.ts`,
  `marketing-assessment-glance.test.ts`,
  `marketing-assessment-unread.test.ts`, `marketing-targets.test.ts`,
  fixture `fixtures/marketing/agency-recommendation.json`.
- `packages/marketing/tests/marketing/services/`: `lo1-order`,
  `as1-recommendation`, `as1-host`, `as2-glance`, `survey`,
  `coverage`, `p1-speed`.
- `packages/engine/tests/marketing/`: `lifecycle`, `chain`,
  `walkthrough*`, `gates`, `proof-gates`, `assumed-path`,
  `arabic-first`.
- `tools/gen-org.test.mjs`, `gen-policy.test.mjs`, `check-org.test.mjs`,
  `build-agents.test.mjs`, and the `landed-*` tests that pin the pack
  text named in C2.
- Walk tests in `packages/road`, `pilot`, `e2e-agency`, `signup`; the
  exam 3 loop cases (4hd already asks for a re-run).

## D. Estimate per step

Method (`token-budgets.md`): each playbook step is one model turn; a
run's input is the counted run (pack, playbook, brief, work so far); no
cache or batch credit. Counted Fable runs (USD 8/40) are re-priced to
Sonnet (USD 2/10, a quarter) and Opus (USD 4/20, a half). The 667-token
brief becomes a 5,000-token client digest on every turn; the site read
(30,000 tokens), the 30 posts (15,000) and the stored list (10,000) are
re-read in every later turn. No counted run exists for the producer
plan, sound lines, brief and package shape: the nearest run is used. A
review or sign-off is the counted review decision (9 turns). Fetching,
storing and the margin arithmetic are plumbing: no model call.

One-off per client (agents, model calls, USD):
- P0 brief: 1, 8, 0.60.
- P1 study (4 assessments, dossier, rivals): 5, 54, 2.32.
- P1 seven sign-offs: 2, 63, 1.56. P1 package shape: 1, 8, 0.32.
- P2 strategy, pillars, guidelines: 2, 26, 0.90.
- P3 direction, brief, calendar: 2, 30, 1.12.
- P2/P3 reviews and signs (8, one is the MD): 4, 72, 2.01.
- P4 cost-model, review, MD sign: 3, 25, 0.89.
- P5 recommendation, review, MD sign: 3, 26, 1.26. Subsets: 1, 8, 0.32.
- Total: 36 runs, 320 calls, USD 11.29. Opus: the MD's three signs
  (strategy, cost-model, recommendation), 27 calls, USD 1.34.

Per piece, planned once (calls, USD, of which Opus):
- Carousel: copywriter, AE review, GD plan, GS, QR review, CD sign:
  54 calls, 1.64 (0.45 Opus).
- Film: copywriter, AE voice, SMM video-brief, producer plan, sound
  lines, GS, QR review, CD sign: 73 calls, 2.18 (0.59 Opus).

Per package, pieces' own planning, then text-agent work after
acceptance (finishing, passes, QC, scheduling):
- 9 (5 carousels, 4 films): 562 calls, USD 16.88; after: 349, 8.80.
- 13 (7, 6): 816 calls, USD 24.50; after: 511, 12.91.
- 22 (11, 11): 1,397 calls, USD 41.92; after: 891, 22.60.
- After acceptance per piece: carousel 25 calls, 0.59; film 56, 1.47.

Quote work once per client: 320 + 1,397 = 1,717 calls, USD 53.21 (about
AED 195 at 3.6725), of which Opus 225 calls, USD 12.71. Against the owner's
fixed prices that cost is a small share of one month. The 13 and 9 packages add
no planning; how that cost is spread over the three prices is the lead's rule
(4hg: a fixed average per package). Generation spend (footage, GPU, voice) is
separate and priced from the plans.

Caveats: counted runs are per post and re-read the whole pack each
turn; one run for several pieces would cut this. Opus has no counted
run; the Fable run is re-priced. Refreshing one category list (five
accounts, 30 posts each, monthly) is about USD 1.6 on Sonnet, shared by
every client of that category.

## E. Open questions for the lead

1. Package sizes. The brief says 9, 13 and 22; LEDGER 4ci says 9, 17
   and 30. Recommend 9, 13, 22 for the design, then confirm with the
   owner, since it changes price and planning.
2. `proposal` against `agency-recommendation`. Recommend: the
   recommendation is the quote; retire `proposal` from the social path.
3. Review width. Recommend one reviewer plus signer everywhere before
   the quote and the GR at the release check; revisit after exam 3.
4. `win-plan`. Recommend dropping it from the social path (the strategy
   covers it) and keeping it for other services.
5. Who writes "the final prompt" on Opus. Recommend GS only; the
   sound-designer's music and voice lines go through its plan.
6. Where the acceptance gate sits. Recommend CA on
   `agency-recommendation` as the one gate, added to
   `design-deliverable` and `rough-cut`; strategy and calendar
   approvals ride on the same click.
7. Stored list. Recommend monthly refresh, stale after 45 days, Dubai
   the bar for clients in other emirates (4he).
8. Stage tags. Recommend keeping them and changing `needs` only;
   renaming stages touches every test.
