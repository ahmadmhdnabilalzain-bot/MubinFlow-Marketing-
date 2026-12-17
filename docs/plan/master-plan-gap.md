# Master build plan: gap map and backlog

Written 2026-12-17 by worker w-plan-gap (LEDGER 4nn, plan section
18.4). Source of truth for the rows: `org/master-plan-map.json`
(91 rows, checked by `tools/master-plan-map.test.mjs`). The plan is
`docs/direction/master-build-plan.md`. The live run behind it is in
`lab/w-plan-gap/`. Nothing here changes behaviour; it is a map.

## 1. Where we stand

| status | rows |
|---|---|
| held | 3 (11.1 system shape, 17.segment, 18.1 build discipline) |
| partial | 84 |
| missing | 4 (10.4 support, 12.1 events, 15.P8 scale, 18.2 artefacts) |
| out | 0 whole rows; two clauses out under 4fq |

Nearly everything is partial for one reason: the repository builds
deep, tested parts for each service, and the plan asks for the layer
that joins them (one business record, one policy gate, one bundle).
That layer is the gap, not the parts.

## 2. Architecture map (one page)

**Shape.** A modular monolith with durable workers, as plan 11.1
asks. `apps/web` (Next.js: public page, sign-up, checkout, client
app, operator pages) calls `packages/host-prod`, which wires the
ports: records and audit on `host-pg` (Postgres, row-level rule per
client in `queue/src/isolation.ts`), files, the secrets vault, the
queue (`queue`) and the worker (`worker-service`).

**Packages (103), by job.**

- Contract and rules: `contract` (generated types and schemas) and
  `engine` (pure rules: gates, release levels, spend, calendar,
  billing, Arabic checks). `marketing` is the service layer and
  stores.
- Agents: 31 in `agents/` with packs in `skills/`; `runner` runs
  them on the model seat table (`org/runtime.json`) under a budget;
  `pilot` is the driver that walks documents and the client's
  decisions; `eval-run` and `evals/` hold the exams.
- Make: `piece-make`, `media-gen`, `edit`, `studio`, `scene-kit`,
  `vector-kit`, `brand-kit`, `business-kit`, `captions`,
  `video-tools`, `finish`, `delivery-profiles`.
- Web: `site-runtime`, `site-workspace`, `site-deploy`,
  `site-check`, `site-audit`, `site-judge`, `site-look`,
  `domain-connect`, `connect-wordpress`, `proof-*` demonstrations.
- Connect: `connect-meta`, `-tiktok`, `-linkedin`, `-youtube`,
  `-pinterest`, `-x`, `-threads`, `-snapchat`, `-gbp`, `-google`,
  `-whatsapp`, `-email`, `-crm`, `-shopify`; payments `pay-stripe`,
  `pay-telr`.
- Read and measure: `web-read`, `web-capture`, `ig-study`,
  `public-provider`, `listening`, `ai-visibility`, `attribution`,
  `lift`, `clv`, `experiment-stats`, `mix-model`, `ad-report`.
- Operate: `signup`, `package-plan`, `spec-cost`, `watch`.

**How work flows, order to delivery (what the live run did).**

1. Sign-up turns a choice into an order with lines and a price
   (`signup`), paid through a provider port.
2. Intake reads the client's site and papers (`intake-reader`,
   `web-read`); the pilot enters the client's facts.
3. Documents are made and released in an order the lifecycle rows
   fix (`org/lifecycle`, engine gates): onboarding pack, client
   brief, access checklist, strategy, plan approval, calendar.
4. The worker makes each post from a released calendar slot
   (`worker-service` tick, `piece-make`, the designer's export).
5. A held action waits in the queue for the client's release; the
   action worker publishes through the connector for that platform
   within the limit the capability row states.
6. Reports are made from the host's publishing log; sending a
   client update is its own gated action.

The website has its own 15-step flow (`docs/flow-map`: sign-up,
intake, strategy, council, concepts, pictures, client pick, motion,
payment at step 9, details, build, hosting, adjustments, live). Its
map shows 39 of 49 requirements proven and five steps (intake,
strategy chain, details, build, live deploy) checked statically only,
not through the step loop by `tools/visual-flow.mjs`.

Gates between steps: the release level (0, 1, 2) and the never list
(`org/release-policy`), preflight (claims, offers, consent, rights),
the Arabic gates, the spend watch, the pay gate, and the held-until-
due rule. The audit trail is hash-chained and append-only.

**Live run, 2026-12-17** (`lab/w-plan-gap/e2e-agency-run.txt`, five
tests pass in 90 s, no model call, no outside host, cost 0). One
invented Dubai roaster, English and Arabic. All 13 stages reached:
site, intake, onboarding, strategy, calendar, post, post-production,
post-made, approval, publish, Arabic review, report, report-sent.
What it really does, against what the docs say:

- Both posts were released by a person through the queue
  (`allowedBy: person`), not by a standing release. The default is
  level 1. Standing release exists in code but the run does not use
  it for posts.
- Two `send-client-update` actions were refused for lack of a
  release; the run records them and goes on.
- Stand-ins E2E-06 to E2E-10 stay: demonstration platform figures,
  report actions, a named host for the site, joined trend and rival
  jobs, recorded model answers. So the model path, real platforms,
  payment and sign-up are not in this run.
- No findings were raised (zero open loose ends in the trace).

## 3. Security and permission gaps

Kept at product level, with no exploit detail.

1. **No single policy gate (4.3).** Several gates exist, but an
   outside action can be taken by a connector without passing one
   typed decision with a green, amber or red record. Biggest gap.
2. **No tool register (11.4).** No row per tool giving permission,
   consent, idempotency, rate limit, reversible flag and a
   post-action check. Idempotency keys appear in 88 source files;
   a reversible flag in none.
3. **Revocation (13.1, 11.6).** Some connectors unlink and drop
   their capability rows. No shared test that a withdrawal stops
   queued actions and revokes the token at the provider.
4. **Untrusted input (13.5).** The rule that web pages, mail and
   uploads are data lives in `CLAUDE.md` and packs. No code check
   or hard-negative test shows it holds for a model seat.
5. **Isolation beyond rows (13.5).** Database rows are isolated per
   client by a database rule. Files, blobs, retrieval, logs and
   analytics need the same proof (logs carry ids only).
6. **Privacy lifecycle (13.5).** No retention schedule, deletion or
   export workflow, and no test that client data stays out of
   shared model training.
7. **Incident and rollback (13.6).** Two attempts and held retries
   exist. No error classes, rollback step or incident record, and
   no runbook. Site rollback is not proved on a staging deploy.
8. **Paid media (13.2).** Spend ceiling and spike alarm exist. No
   tested emergency pause on a real ad account; paid writes wait
   on the owner (4lh).
9. **Phase 0 artefacts (18.2).** None of the twelve named files
   (architecture, policies, runbooks, ADRs), no threat model, no
   permission matrix.

## 4. Test coverage per package

Static count (`lab/w-plan-gap/coverage.md`, not run in this unit):
103 packages, about 3,000 source files, 1,193 test files, 10,135
test cases; `apps/web` 38 test files; `tools/` 225 test files.
Every package has a test file. Thinnest by lines per case:
`topics` and `arabic-nlp` (one case each), `piece-make`,
`e2e-agency`, `shop-read`, `proof-clinic`, `asset-pipe`, `road`,
`intake-reader`, `field-library`. Biggest weight: `contract` (150
test files), `engine` (140), `marketing` (192), `media-gen`, `studio`.

Gaps that counts do not show: no sandbox test against a real
platform (all connectors run on recorded forms; 4kg wants live proof
for each change); one end-to-end run, with five stand-ins; no
shared tenant-isolation test across storage, files and logs; agent
exams are exam-style sets, not 50 to 200 cases each with hard
negatives, shadow mode and canary (14.3).

## 5. Conflicts for the lead (not settled here)

Twelve are in `org/master-plan-map.json` with both texts. Short form:

- **C1** Plan 1.1, 3.3: no routine approval, most autonomous default.
  Ledger 3h, 4a: public, paid or sent waits for a person; level 1.
- **C2** Plan 13.3, 4.1: regulated sectors by automated review.
  Ledger 4aa: a regulated client releases every public piece.
- **C3** Plan 15, 17: bundle with social in release one.
  Ledger 4lh: website, search, kit, and social last.
- **C4** Plan 11.3: not tied to one model provider.
  Ledger 4na: every text seat is Claude, no Gemini text.
- **C5** Plan 10.2, 4.1: pricing engine, allowed discounts.
  Ledger 4io, 4ch: fixed table, no bundle discount.
- **C6** Plan 10.3, 4.1: policy refunds, clean cancellation.
  Ledger 4ea: no cancellation, no refund of work in progress.
- **C7** Plan 18.1: no human approval dependency.
  Ledger 4ld, 4fj, 4hc: the owner's go on money and our own site.
- **C8** Plan 6.2: agents generate media alone.
  Ledger 4fj, 4hc, 4li: paid generation closed until the owner opens.
- **C9** Plan 14.2: video gate with no person.
  Ledger 4na to 4nc: a person checks sound.
- **C10** Plan 10.5: automated portfolio updates.
  CLAUDE.md and 3c: public repository, no client names.
- **C11** Plan 17: other countries later. Ledger 4fq: UAE only.
  Treated as out.
- **C12** Plan 1.1: fail closed. Ledger 4be: silence is approval
  after 24 hours by default.

Known one, C1, in detail: the plan wants the client's one-time
settings to be the release. Ledger 4a already says review off is
level 2, a standing release the client signs once, so the two meet
there. The open questions are the default (plan: most autonomous
legal; ledger and code: level 1) and C12, because silence turning
into approval is a release by default.

One more, for the lead: this file and the map describe our own weak
points and `CLAUDE.md` keeps "review notes that describe weaknesses"
out of pushed files while the repository is public. The brief asked
for them here. They are kept at product level; the lead may move
section 3 out before any merge to `main`.

## 6. Ranked backlog

Order: the policy gate first (4.3), then what the plan's first bundle
(17) needs, then the rest. Sizes: S about one day, M two to four, L a
week or more of worker time. No unit starts a paid call; each ends
with a live run (4kg) and a ledger-map row (4mx).

1. **U1 Policy gate v1** (4.3, 13). Goal: one typed decision between
   every proposal and every outside action. Done when: an
   `ActionProposal` (action, tenant, impact, cost, evidence,
   reversible) yields a `PolicyDecision` (green, amber, red, rules,
   reason) from the release level, never list, preflight, spend and
   consent rules; amber holds, red blocks; a test fails if a
   connector call skips it; decision is audited. Files:
   `packages/contract` (shapes), `packages/engine/src/marketing`
   (new `policy-gate*.ts`), `packages/host-prod/src/gate.ts`,
   `org/release-policy`. Size L. Depends: none.
2. **U2 Tool register and connector conformance** (11.4, 11.6).
   Goal: a data row per tool and connector, and a test that every
   connector call has one. Done when: each `connect-*` has a row
   (permission, consent, idempotency, rate limit, reversible,
   verification, revocation path, API version date) and a revoke
   test. Files: `org/tool-register.json`, `packages/host-prod/src/
   capabilities.ts`, each `connect-*/tests`. Size M to L. Depends: U1.
3. **U3 Client Business Graph** (5.1; bundle 1). Goal: one versioned
   record of facts with source, time, confidence, owner and origin.
   Done when: inferred facts cannot become a claim without client
   confirmation (test), the brief and checklist write into it, and
   preflight claims read from it. Files: `packages/contract`,
   `packages/engine/src/marketing` (graph rules), `packages/host-pg`
   (records). Size L. Depends: none.
4. **U4 Brand Brain versions and impact** (5.2, 7.4; bundle 1, 2).
   Goal: the approved identity is a versioned record; a change lists
   the affected site pages, templates, signatures and cards. Done
   when: a colour or logo change yields a migration list and the site
   and kit tokens read the same version. Files: `packages/brand-kit`,
   `packages/business-kit`, `packages/contract`. Size L. Depends: U3.
5. **U5 Autonomy panel and defaults** (3.3, 1.1). Goal: the client
   sees and sets everything the company may do alone. Done when: the
   panel lists accounts, spend ceilings, domains and DNS, deploy,
   replies, creators, languages and claims, refunds; each switch
   maps to a release class and revocation stops queued work. Files:
   `apps/web/src/app/client/setup`, `org/release-policy`, engine
   level rules. Size M. Depends: U1; the lead's answer on C1, C12.
6. **U6 Bundle order "Business Launch + Always-On Growth"** (17;
   bundle 1 to 8). Goal: one order that runs discovery, brand kit,
   site, search base, 30-day calendar, posts, publish and the
   monthly report through the coded flow. Done when: one invented
   UAE client reaches the report through `e2e-agency` with no side
   door (4lc). Files: `org/services.json`, `org/lifecycle`,
   `packages/package-plan`, `packages/e2e-agency`. Size L.
   Depends: U1, U3, U4; the lead's answer on C3.
7. **U7 Site bundle slice** (8.5, 15.P4; bundle 3, 4). Goal: a five
   to eight page site that inherits the brand record and search
   base, with a tested rollback on staging. Done when: WCAG 2.2 AA
   scan, Playwright journeys and rollback pass on one invented
   client. Files: `packages/site-check`, `site-deploy`,
   `site-audit`. Size M to L. Depends: U4.
8. **U8 Publishing proof on first channels** (6.2, 15.P5; bundle 5
   to 7). Goal: duplicate-safe publish with post-action check on the
   first approved channels. Done when: a replay creates no second
   post and the stored post id and URL are verified against the
   platform's sandbox. Files: `connect-meta`, `connect-gbp`,
   `worker-service`. Size M. Depends: U2.
9. **U9 Phase 0 artefacts** (15.P0, 18.2, 13.5). Goal: threat model,
   permission matrix, ADRs and the named policy and runbook files.
   Done when: the twelve files exist and a test lists them. Files:
   `docs/architecture`, `docs/policies`, `docs/runbooks`,
   `docs/adr`. Size M. Depends: none (U1 informs it).
10. **U10 Events and audit catalogue** (12.1). Goal: typed event
    names over the audit trail, replay-safe. Done when: the plan's
    16 example events have a shape and an emitter test. Files:
    `packages/contract`, `packages/host-pg/src/audit.ts`. Size M.
    Depends: U1.
11. **U11 Support case and retention** (10.4, 4.1). Goal: a case per
    issue, answers grounded in account facts, recovery flow. Done
    when: every answer cites a record or says it does not know.
    Refund and credit paths wait for the owner (C6). Files:
    `apps/web`, `packages/engine`, a support pack. Size M.
    Depends: U1, U3.
12. **U12 Agent evals with hard negatives** (14.3). Goal: 50 to 200
    cases per role in bundle scope, with injection and bad-data
    cases. Done when: a prompt or pack change runs them. Files:
    `evals/`, `packages/eval-run`. Size L. Depends: none.
13. **U13 Isolation proof beyond rows** (13.5). Goal: test that no
    file, blob, retrieval, log or analytic crosses clients. Files:
    `packages/queue`, `host-file`, `watch`. Size M. Depends: none.
14. **U14 Untrusted-input guard** (13.5). Goal: web, mail and upload
    text marked as data at model seats, with a failing test.
    Files: `packages/runner`, `web-read`. Size S to M. Depends: none.
15. **U15 Paid media pause proof** (13.2, 15.P7). Goal: ceiling and
    emergency pause tested on a sandbox ad account. Waits on the
    owner order (4lh). Files: `connect-meta/src/ads*`, engine spend.
    Size M. Depends: U1, U2.
16. **U16 Own-company funnel** (10.1, 10.5). Lead record,
    qualification, decline rule. Size M. Depends: U3.
17. **U17 Prompt and model register** (11.3). Goal: versioned
    prompts, per-tenant usage line, a provider seam while 4na holds.
    Files: `tools/lib`, `packages/runner`. Size M. Depends: none.
18. **U18 Creator studio and later phases** (6.1, 15.P7 to P8).
    After the first release. Size L each. Depends: U1 to U6.

Decisions for the lead before U5, U6, U11: C1, C3, C6, C12. Anything
in the plan that spends money, shows brand output or contacts people
(ad budgets, creator outreach and payment, digital PR pitches,
replies and DMs, support mail, own lead campaigns, refunds) is the
owner's under `CLAUDE.md`; each backlog unit above that touches one
stops at the gate and waits.
