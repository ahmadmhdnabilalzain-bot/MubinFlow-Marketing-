# Ledger enforcement audit: 4cl to 4gs

Range: LEDGER.md entries 4cl to 4gs, plus the lead's note "4ef correction"
(113 headings). Read-only audit of what the repo enforces, run on 2026-12-16
from the integration branch. Live proof for the enforced rules:
`docs/audit/proof-4cl-4gs.md`. The same rows as data:
`org/ledger-map/4cl-4gs.json`.

## Summary counts

| Class | Count |
| --- | --- |
| rule | 100 |
| fact | 5 |
| superseded | 8 |

| Grade (rules only) | Count |
| --- | --- |
| enforced | 18 |
| partial | 31 |
| text only | 42 |
| missing | 6 |
| conflict | 3 |
| n/a (facts, superseded) | 13 |

## How to read

Grades follow docs/briefs/w-ledger-audit.md. "Enforced" means a test or check
fails when the rule is broken. Pack text pinned by a `landed-*` test counts as
text only: the test fails if the line is deleted, not if the behaviour is
wrong. Evaluation papers in `evals/` are model-sat and are not run by `npm run
check`. Where a later entry changed a rule, the row says which and quotes it.
The table is split in two blocks to keep lines within 80 characters: the grade
table, then evidence and fix per entry.

## Conflicts and missing rules

- **4dz** (conflict): Names of the three services. Owner-agreed: "Website
  Design & Build", "Logo & Brand Identity", "Company Profile & Business Kit"
  with Arabic names. Code: "Website design and build", "Logo and identity",
  "Company profile and business kit"; no Arabic names.
- **4fb** (missing): An exam for the content agent. The papers are held out in
  a private repository by design. Nothing in this repository stops an exam
  question being copied into a pack.
- **4fj** (missing): Fix, two more exams, then a go-live gate. No code refuses
  paid generation until the exams pass; the first-shot gate does not read exam
  status.
- **4ft** (conflict): Silence approves; email code only. Silence approval is
  tested (release-silence). Owner: "send a one-time code instead" of a link;
  code: "Signing in with Supabase Auth: an e-mail link, by the PKCE flow". The
  5-day, 48-hour and 24-hour windows are a client setting plus pack text.
- **4ga** (missing): UGC: a creator network in the app. No creator sign-up,
  bands, IBAN or filters in apps/web or packages/signup. The margin bands are
  replaced by 4hp ("their price x 1.2"), which the script enforces.
- **4gb** (missing): UGC: services, chat, deadlines, payouts. No in-app chat,
  clocks, refund or ban logic, and no permit gate at sign-up in code.
- **4gc** (missing): Photographers and videographers sign up. No shooter
  sign-up or short list in code. The +20 per cent price is enforced by the
  script.
- **4go** (missing): Zernio first, Meta approval in parallel. Zernio appears
  only in org/packs.json; there is no connect-zernio package. Per-platform
  connect packages exist instead.
- **4gr** (conflict): Ad spend is the client's; campaigns at x 20. costing
  pack: "campaign work is cost x 20" and a test pins "campaigns are x 20, not x
  5". 4hq: "Paid ads management is one service at AED 3,000 a month". No x 20 in
  code.

## Residues of superseded entries

- **4es, 4ew**: host-prod defaults the model name to claude-fable-5-2 while
  org/runtime.json (4hg) names Sonnet and Opus. Which one the live host uses was
  not run.

## Grade table

| ID | Title | Class | Grade |
| --- | --- | --- | --- |
| 4cl | No minimum price; a piece is a post | rule | enforced |
| 4cm | Big clients means quality of work | rule | text only |
| 4cn | First real test is on the owner's own site | rule | text only |
| 4co | Merge what is green without asking | rule | text only |
| 4cp | 25 reference accounts set the minimum standard | rule | text only |
| 4cq | Launch gate: any media in the 25 accounts | rule | text only |
| 4cr | Every piece, every aspect, nothing sampled | rule | text only |
| 4cs | Other agencies' fees are not a measure | rule | text only |
| 4ct | Benchmark results are kept for good | rule | text only |
| 4cu | Gemini prepay topped up USD 20 | fact | n/a |
| 4cv | The 25 accounts do not cover every field | rule | text only |
| 4cw | No credit pack; a local session gathers more | fact | n/a |
| 4cx | No native speaker; attested usage and blind reads | rule | enforced |
| 4cy | Proof by two or three posts | rule | text only |
| 4cz | Build what is missing before launch | rule | text only |
| 4da | Master AI film as the best do | rule | partial |
| 4db | Only the best model for each media | rule | enforced |
| 4dc | No 4K unless the client asks in writing | rule | enforced |
| 4dd | A massive upgrade from the courses | rule | text only |
| 4de | Published prices; 90% pass first time | rule | partial |
| 4df | One piece for every platform; resize only | rule | partial |
| 4dg | Build it in our code; licence no excuse | rule | text only |
| 4dh | Learn from Higgsfield; call its tools via adapter | rule | partial |
| 4di | Build and study first, proofs later | rule | text only |
| 4dj | More parallel sub-sessions (30) | superseded | n/a |
| 4dk | Prompts are a method, not a library | rule | enforced |
| 4dl | Direct to the makers; keys never in chat | rule | partial |
| 4dm | 10 out of 10 on Higgsfield mastery | rule | text only |
| 4dn | Far more parallel work now (30 slots) | superseded | n/a |
| 4do | Topaz dropped; fal.ai studied | rule | partial |
| 4dp | Study the repositories the owner sent | rule | text only |
| 4dq | Words as strong as the media | rule | text only |
| 4dr | Work as a real agency: meetings, consults | rule | partial |
| 4ds | Our own web reader, with visuals | rule | enforced |
| 4dt | Agents learn over time | rule | enforced |
| 4du | Product name and home /marketing | rule | partial |
| 4dv | Standalone services, two new agents | rule | partial |
| 4dw | Award-level sites; pay in advance | rule | enforced |
| 4dx | No GSAP; open tools instead | rule | enforced |
| 4dy | Client pays hosting; we set it up | rule | enforced |
| 4dz | Names of the three services | rule | conflict |
| 4ea | No cancellations; one free revision | rule | enforced |
| 4eb | Right first time; weak quality forbidden | rule | enforced |
| 4ec | A glance at linked social pages | rule | enforced |
| 4ed | Business card library by category | rule | text only |
| 4ee | Brochure templates as inspiration | rule | text only |
| 4ef | More inspiration sources for profiles | superseded | n/a |
| 4ef-c | 4ef correction: sites that shut out agents | rule | partial |
| 4eg | No Claude API key until build is done | rule | text only |
| 4eh | Build what we need, not pay for others | rule | text only |
| 4ei | Our own app is client zero | rule | text only |
| 4ej | The owner is the first real client | rule | partial |
| 4ek | Client zero tests design end to end | rule | text only |
| 4el | Minimum standard for websites | rule | partial |
| 4em | Client zero waits for a real web developer | rule | text only |
| 4en | Mastery matrix for web and logo agents | rule | partial |
| 4eo | Stronger than Lovable, Figma and Wix | rule | partial |
| 4ep | GSAP stays out | rule | enforced |
| 4eq | A logo test for the case-study client | fact | n/a |
| 4er | No people in the loop; machine checks | rule | enforced |
| 4es | Fable makes the client work | superseded | n/a |
| 4et | Find what is wrong; study references | rule | partial |
| 4eu | Built right first; tests only confirm | rule | text only |
| 4ev | No test until build done; open licences only | rule | partial |
| 4ew | Fable only for visual work | superseded | n/a |
| 4ex | A tough test for every agent | rule | text only |
| 4ey | Add whatever the target needs | rule | enforced |
| 4ez | Prove the social workflow in code first | rule | partial |
| 4fa | Download studied posts; a report per piece | rule | enforced |
| 4fb | An exam for the content agent | rule | missing |
| 4fc | A senior screening exam for every role | rule | text only |
| 4fd | Exams as a hiring panel; three rounds | rule | text only |
| 4fe | Fix the cause of a wrong answer | rule | text only |
| 4ff | Up to 15 sub-sessions; exams rewritten | superseded | n/a |
| 4fg | The toughest possible exam | rule | text only |
| 4fh | Exams in stages, sat on Sonnet | rule | text only |
| 4fi | Exam results saved for the owner | rule | text only |
| 4fj | Fix, two more exams, then a go-live gate | rule | missing |
| 4fk | Markers find the causes; parallel fixes | rule | text only |
| 4fl | Use installed skills and plugins unasked | rule | text only |
| 4fm | Ten sub-sessions at once | superseded | n/a |
| 4fn | Opus writes exams; up to 20 sessions | rule | text only |
| 4fo | Report only when fully done | rule | text only |
| 4fp | Exam 2 waits for every exam 1 fix | superseded | n/a |
| 4fq | UAE only | rule | partial |
| 4fr | Keep sessions; Haiku where simple | rule | text only |
| 4fs | Exam 2 elsewhere; the app's shape | rule | partial |
| 4ft | Silence approves; email code only | rule | conflict |
| 4fu | One intake; exact costing at the proposal | rule | partial |
| 4fv | Order of work: agents first, app after | rule | text only |
| 4fw | Exams move to the other account | fact | n/a |
| 4fx | Costing from the production plan | rule | partial |
| 4fy | Intake leads clients who are not marketers | rule | text only |
| 4fz | Real-world work: shoots, other services | rule | partial |
| 4ga | UGC: a creator network in the app | rule | missing |
| 4gb | UGC: services, chat, deadlines, payouts | rule | missing |
| 4gc | Photographers and videographers sign up | rule | missing |
| 4gd | Exams are a job interview; finish fast | rule | partial |
| 4ge | No Opus sub-sessions | rule | text only |
| 4gf | Every exam sits in one shot | fact | n/a |
| 4gg | Free revision on us; agency builds app pages | rule | partial |
| 4gh | Trade licence is for the invoice | rule | text only |
| 4gi | Nothing to the owner; no client turned away | rule | partial |
| 4gj | Services apart; intake by straight questions | rule | partial |
| 4gk | Service list agreed; property not served | rule | partial |
| 4gl | Content and campaigns are two packages | rule | partial |
| 4gm | Access is one click: connect, then yes | rule | partial |
| 4gn | A connect tool first, Meta approval otherwise | rule | text only |
| 4go | Zernio first, Meta approval in parallel | rule | missing |
| 4gp | Exam 1 ends with fixes checked by code | rule | enforced |
| 4gq | Scheduling as a service; two all-in-one packages | rule | partial |
| 4gr | Ad spend is the client's; campaigns at x 20 | rule | conflict |
| 4gs | Expertise in the packs; no hands-on tests | rule | partial |

## Evidence, gap and fix

### 4cl. No minimum price; a piece is a post

- Class: rule. Grade: enforced.
- Files:
  - `packages/spec-cost/tests/spec-cost.test.ts`
  - `packages/engine/tests/marketing/proposal.test.ts`
  - `packages/spec-cost/src/sheet.ts`
- Evidence: spec-cost "price > has no minimum" (priceAed(0)=0,
  priceAed(1)=10); proposal "sells at five times API cost with no minimum". Part
  superseded by 4hj ("They replace times five (4ch) for these packages"): the
  code has no fixed-price path for the two packages.
- Gap and fix: Add a test that the two packages quote the 4hj fixed prices.

### 4cm. Big clients means quality of work

- Class: rule. Grade: text only.
- Files:
  - `docs/briefs/enterprise-readiness.md`
  - `docs/briefs/production-quality.md`
- Evidence: Briefs say judges score the work only; no rubric check exists.
- Gap and fix: Lint judge rubrics for contract or insurance criteria.

### 4cn. First real test is on the owner's own site

- Class: rule. Grade: text only.
- Files:
  - `docs/assessment/production/test-plan.md`
- Evidence: The plan records the paid test as not run. Nothing in the
  first-shot gate limits paid generation to the owner's own brand.
- Gap and fix: Gate: refuse a paid call for a client id not on a test list.

### 4co. Merge what is green without asking

- Class: rule. Grade: text only.
- Files:
  - `CLAUDE.md`
- Evidence: CLAUDE.md lead step 7 states it. It is lead conduct; no check can
  fail.

### 4cp. 25 reference accounts set the minimum standard

- Class: rule. Grade: text only.
- Files:
  - `docs/benchmarks/routes/README-gc1.md`
  - `docs/briefs/benchmarks.md`
  - `skills/taste/SKILL.md`
- Evidence: 238 files under docs/benchmarks hold the study. No test ties a
  piece to the study.
- Gap and fix: Test: the quality reviewer pack cites the taste library.

### 4cq. Launch gate: any media in the 25 accounts

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
  - `docs/benchmarks/routes/a1-named-real-people.md`
- Evidence: Route notes exist per media kind. No code or flag refuses launch
  until each kind is confirmed.
- Gap and fix: Config switch `launch` refused until a routes ledger is
  complete.

### 4cr. Every piece, every aspect, nothing sampled

- Class: rule. Grade: text only.
- Files:
  - `docs/briefs/benchmarks.md`
  - `docs/benchmarks/2pdesigners-pieces-1.md`
- Evidence: Pieces are reported one by one in docs/benchmarks. No check counts
  pieces against the pulled list.
- Gap and fix: Check: each account list has a report per pulled post.

### 4cs. Other agencies' fees are not a measure

- Class: rule. Grade: text only.
- Files:
  - `skills/quality-reviewer/checklists/set-consistency.md`
- Evidence: A checklist line says no comparison with other agencies' prices.
  No test pins it.
- Gap and fix: Pin the line in a landed test, or lint packs for fee
  comparisons.

### 4ct. Benchmark results are kept for good

- Class: rule. Grade: text only.
- Files:
  - `docs/benchmarks/routes/README-gc1.md`
  - `docs/briefs/benchmarks.md`
- Evidence: The results are committed (238 files). Nothing fails if one is
  deleted.
- Gap and fix: Check: each account in the cost log has a committed report.

### 4cu. Gemini prepay topped up USD 20

- Class: fact. Grade: n/a.
- Evidence: A spend approval for a finished item.

### 4cv. The 25 accounts do not cover every field

- Class: rule. Grade: text only.
- Files:
  - `docs/benchmarks/routes/README-gc2.md`
  - `docs/briefs/benchmarks.md`
- Evidence: A second reference set exists (gc2). No list ties each named field
  to an account.
- Gap and fix: Check: every field in 4cv has at least one study file.

### 4cw. No credit pack; a local session gathers more

- Class: fact. Grade: n/a.
- Evidence: A single spend refusal; closed.

### 4cx. No native speaker; attested usage and blind reads

- Class: rule. Grade: enforced.
- Files:
  - `packages/marketing/tests/marketing/services/gate.test.ts`
  - `packages/arabic-check/tests/readback.test.ts`
  - `packages/reader-panel/tests/blind.test.ts`
- Evidence: gate.test "refuses risky wording, leaves it out, tells the client"
  and "Checked by automated readers"; reader-panel "retries once, then fails
  closed". Extended by 4er. The two dated public sources per dialect word are
  pack text only.
- Gap and fix: Test: a dialect word with fewer than two dated sources is
  refused.

### 4cy. Proof by two or three posts

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
  - `docs/briefs/gap-routes.md`
- Evidence: A spend plan, closed by later gates. The first-shot gate has no
  per-programme spend cap of USD 50.
- Gap and fix: Config: a spend ceiling for the proof run in host-prod.

### 4cz. Build what is missing before launch

- Class: rule. Grade: text only.
- Files:
  - `docs/benchmarks/routes/a1-named-real-people.md`
  - `HANDOVER.md`
- Evidence: Route notes exist; the build units are in briefs. Nothing fails
  while a media kind has no route.
- Gap and fix: Same as 4cq: a launch switch tied to a routes ledger.

### 4da. Master AI film as the best do

- Class: rule. Grade: partial.
- Files:
  - `tools/landed-generation-specialist.test.mjs`
  - `tools/landed-film-producer.test.mjs`
  - `packages/media-gen/tests/first-shot.test.ts`
- Evidence: Code: first-shot "refuses a film that uses an unlocked asset"
  holds characters and products across a film. The method lines in the packs are
  pinned by landed tests but nothing runs them. Product fidelity from client
  pictures: pack text only.
- Gap and fix: Test: a film plan with a product shot needs a client picture
  ref.

### 4db. Only the best model for each media

- Class: rule. Grade: enforced.
- Files:
  - `packages/media-gen/tests/route-guard.test.ts`
  - `packages/media-gen/tests/first-shot.test.ts`
  - `packages/media-gen/tests/route-table.test.ts`
- Evidence: route-guard "refuses Flash, Lite, Mini and draft rows" and 480p;
  first-shot "refuses a route that is not the best one (4db)".

### 4dc. No 4K unless the client asks in writing

- Class: rule. Grade: enforced.
- Files:
  - `packages/spec-cost/tests/spec-cost.test.ts`
  - `packages/media-gen/tests/route-guard.test.ts`
- Evidence: spec-cost "never 4K by default, even on YouTube" and "4K only on
  YouTube with the client's flag"; route-guard "refuses 4K without the written
  ask and allows it with".

### 4dd. A massive upgrade from the courses

- Class: rule. Grade: text only.
- Files:
  - `docs/briefs/course-upgrade.md`
- Evidence: The material must stay out of the repository; no check scans for
  it.
- Gap and fix: Hash-list check of course files against pack text.

### 4de. Published prices; 90% pass first time

- Class: rule. Grade: partial.
- Files:
  - `packages/media-gen/src/takes-rate.ts`
  - `packages/marketing/tests/marketing/services/sampling.test.ts`
  - `packages/engine/tests/marketing/cost-parts.test.ts`
- Evidence: Enforced: stale or demo prices refused (cost-parts), aim 0.9
  measured (takes-rate, sampling). Not enforced: a generation line carries at
  most 1/0.9 of unit cost; spec-cost covers takes by ratio only.
- Gap and fix: Test: a sheet line never exceeds unit cost x (1 / 0.9).

### 4df. One piece for every platform; resize only

- Class: rule. Grade: partial.
- Files:
  - `packages/engine/tests/marketing/proposal.test.ts`
  - `packages/spec-cost/tests/spec-cost.test.ts`
- Evidence: proposal "costs one generation plus resizes per further platform".
  Nothing stops a second generation for another platform.
- Gap and fix: first-shot: refuse a second spec for one piece id.

### 4dg. Build it in our code; licence no excuse

- Class: rule. Grade: text only.
- Files:
  - `docs/briefs/build-in-code.md`
- Evidence: The packages hold most capabilities, but no check flags a
  pack-only capability.
- Gap and fix: Check: each pack tool name resolves to a package export.

### 4dh. Learn from Higgsfield; call its tools via adapter

- Class: rule. Grade: partial.
- Files:
  - `packages/media-gen/tests/hf-tool.test.ts`
  - `packages/media-gen/src/hf-tool-index.ts`
- Evidence: An adapter and index exist (hf-tool.test). Nothing requires each
  studied tool to have a route or a reason.
- Gap and fix: Test: each indexed tool has a route or a recorded reason.

### 4di. Build and study first, proofs later

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: A sequencing instruction; no gate.
- Gap and fix: See 4cq.

### 4dj. More parallel sub-sessions (30)

- Class: superseded. Grade: n/a.
- Files:
  - `CLAUDE.md`
- Evidence: Replaced by 4fn: "Up to 20 sub-sessions run at once (replaces the
  10 of 4fm)".

### 4dk. Prompts are a method, not a library

- Class: rule. Grade: enforced.
- Files:
  - `packages/media-gen/tests/prompt-grammar.test.ts`
  - `packages/media-gen/tests/prompt-reverse.test.ts`
  - `packages/media-gen/tests/prompt-dialect.test.ts`
- Evidence: One grammar with a thin dialect per model; prompt-reverse takes a
  reference apart into the same spec.

### 4dl. Direct to the makers; keys never in chat

- Class: rule. Grade: partial.
- Files:
  - `packages/media-gen/tests/route-guard.test.ts`
  - `apps/web/tests/auth.test.ts`
- Evidence: Runtime: keys open through the Secrets port; auth "keeps the token
  out of what it says". No secret scan in `npm run check`.
- Gap and fix: Add a secret-pattern scan to tools/lead-checks.sh.

### 4dm. 10 out of 10 on Higgsfield mastery

- Class: rule. Grade: text only.
- Files:
  - `skills/higgsfield/mcp-and-console.md`
  - `tools/landed-g1.test.mjs`
- Evidence: Pack coverage is pinned by landed tests; a score of 10 is not
  measured by code.

### 4dn. Far more parallel work now (30 slots)

- Class: superseded. Grade: n/a.
- Files:
  - `CLAUDE.md`
- Evidence: Replaced by 4fn: "Up to 20 sub-sessions run at once".

### 4do. Topaz dropped; fal.ai studied

- Class: rule. Grade: partial.
- Files:
  - `packages/media-gen/src/hf-tool-index.ts`
  - `packages/media-gen/tests/hf-tool.test.ts`
  - `skills/generation-specialist/library/m9/tools-outside-the-route.md`
- Evidence: No Topaz adapter or key. But hf-tool-index lists topaz tools
  (test: isConnectorOnly), and a pack holds Topaz prices. Rule said "no Topaz
  adapter, key or study".
- Gap and fix: Remove the study file; mark index rows as not routed.

### 4dp. Study the repositories the owner sent

- Class: rule. Grade: text only.
- Files:
  - `docs/briefs/round-12.md`
- Evidence: Verdicts are in docs; nothing checks that no code was copied.

### 4dq. Words as strong as the media

- Class: rule. Grade: text only.
- Files:
  - `docs/briefs/round-16.md`
  - `tools/landed-copywriter.test.mjs`
  - `tools/landed-creative-director.test.mjs`
- Evidence: Pack content is pinned by landed tests; strength is exam-scored,
  not code-checked.

### 4dr. Work as a real agency: meetings, consults

- Class: rule. Grade: partial.
- Files:
  - `packages/marketing/tests/marketing/services/mt1-meeting.test.ts`
  - `packages/marketing/tests/marketing/services/p19-consult.test.ts`
  - `packages/marketing/tests/marketing/services/rounds-meter.test.ts`
- Evidence: Meetings, consults and the rounds meter have tests. No test found
  for a standing rhythm per client.
- Gap and fix: Test: a client with no meeting in the week raises a flag.

### 4ds. Our own web reader, with visuals

- Class: rule. Grade: enforced.
- Files:
  - `packages/web-read/tests/read.test.ts`
  - `packages/web-read/tests/site.test.ts`
  - `packages/web-capture/tests/capture.test.ts`
- Evidence: read, map, crawl, PDF and robots handling have tests; capture
  covers phone and desktop widths (widths.test).

### 4dt. Agents learn over time

- Class: rule. Grade: enforced.
- Files:
  - `packages/marketing/tests/marketing/services/lesson-loop.test.ts`
  - `packages/marketing/tests/marketing/services/lesson-return.test.ts`
- Evidence: lesson-loop "shows an approved lesson to a matching task, not
  another client's", "refuses approving your own lesson"; lesson-return
  "escalates on the second repeat by the same role".

### 4du. Product name and home /marketing

- Class: rule. Grade: partial.
- Files:
  - `apps/web/tests/base-path.test.ts`
  - `apps/web/src/messages/en.json`
- Evidence: base-path "defaults to /marketing". The name with its capitals
  appears once in en.json and no test pins it.
- Gap and fix: Test: en.json brand string equals the owner-set name.

### 4dv. Standalone services, two new agents

- Class: rule. Grade: partial.
- Files:
  - `tools/landed-web-w1.test.mjs`
  - `packages/site-deploy/tests/credential.test.ts`
  - `org/services.json`
- Evidence: Agents and services exist; the secure form for host access is
  tested (credential.test). Separate reporting routes per service are not
  tested.
- Gap and fix: Test: each standalone service has its own approval route.

### 4dw. Award-level sites; pay in advance

- Class: rule. Grade: enforced.
- Files:
  - `packages/marketing/tests/marketing/services/billing-order.test.ts`
  - `packages/engine/tests/marketing/service-rules.test.ts`
- Evidence: billing-order "is cost x multiplier", "work moves only after
  payment", "a change order is a second charge"; service-rules "an order is in
  force only after a charge that succeeded". Integration lists (Shopify and
  others) are pack text.

### 4dx. No GSAP; open tools instead

- Class: rule. Grade: enforced.
- Files:
  - `packages/site-workspace/tests/allowlist.test.ts`
  - `packages/site-workspace/src/allowlist.ts`
- Evidence: allowlist "never holds GSAP, and refuses it by name". See proof:
  the ban holds through the allowlist; the test also pins the wording.

### 4dy. Client pays hosting; we set it up

- Class: rule. Grade: enforced.
- Files:
  - `packages/site-deploy/tests/golive.test.ts`
  - `packages/site-deploy/tests/dns.test.ts`
  - `packages/engine/tests/marketing/service-rules.test.ts`
- Evidence: golive "name every pre-launch check that is missing"; dns never
  touches ownership or the authorisation code; fees to providers are not
  multiplied.

### 4dz. Names of the three services

- Class: rule. Grade: conflict.
- Files:
  - `packages/contract/src/marketing-product.ts`
  - `org/services.json`
  - `apps/web/src/messages/en.json`
- Evidence: Owner-agreed: "Website Design & Build", "Logo & Brand Identity",
  "Company Profile & Business Kit" with Arabic names. Code: "Website design and
  build", "Logo and identity", "Company profile and business kit"; no Arabic
  names.
- Gap and fix: Rename in marketing-product.ts and add Arabic names to ar.json.

### 4ea. No cancellations; one free revision

- Class: rule. Grade: enforced.
- Files:
  - `packages/marketing/tests/marketing/services/billing-order.test.ts`
  - `packages/marketing/tests/marketing/services/pay-and-revisions.test.ts`
  - `packages/contract/src/marketing-product.ts`
- Evidence: billing-order "one revision: vague asks again, clear starts, a
  second is refused", "terms are accepted ... before payment", "a change order
  is a second charge". No undeliverable close state exists in billing-order.ts.

### 4eb. Right first time; weak quality forbidden

- Class: rule. Grade: enforced.
- Files:
  - `packages/media-gen/tests/first-shot.test.ts`
  - `packages/host-file/tests/first-shot-restart.test.ts`
  - `packages/marketing/tests/marketing/services/mk-first-shot.test.ts`
- Evidence: first-shot "refuses a generate with no ticket and sends nothing",
  unconfirmed need, cheap rows, unlocked asset, non-best route; waste log has a
  restart test.

### 4ec. A glance at linked social pages

- Class: rule. Grade: enforced.
- Files:
  - `packages/web-capture/tests/glance.test.ts`
  - `packages/marketing/tests/marketing/services/as2-glance.test.ts`
  - `packages/marketing/tests/marketing/services/web-tools.test.ts`
- Evidence: web-tools "web_capture glance"; as2-glance "not assessed" comes
  last; glance refuses pages the business does not link. Partly superseded by
  4fa for the study of posts.

### 4ed. Business card library by category

- Class: rule. Grade: text only.
- Files:
  - `skills/business-kit-designer/library`
  - `skills/business-kit-designer/sources.md`
- Evidence: Library entries record technique and links. The rule "keeps no
  downloaded images" is not checked. DesignRush is closed to agents (4ef
  correction).
- Gap and fix: Check: no image files under skills/business-kit-designer.

### 4ee. Brochure templates as inspiration

- Class: rule. Grade: text only.
- Files:
  - `skills/business-kit-designer/library`
  - `skills/business-kit-designer/sources.md`
- Evidence: As 4ed. Envato is closed to agents (4ef correction) and its
  subscription is refused by 4eh.
- Gap and fix: Same check as 4ed.

### 4ef. More inspiration sources for profiles

- Class: superseded. Grade: n/a.
- Evidence: Replaced by the entry "4ef correction": "Agents do not read
  Behance."

### 4ef-c. 4ef correction: sites that shut out agents

- Class: rule. Grade: partial.
- Files:
  - `packages/web-read/tests/read.test.ts`
  - `org/external-deny.json`
- Evidence: robots rules are enforced for every read (read.test "marks a
  single read that robots disallows"). Hosts that block agents without robots
  (Envato, Magnific, DesignRush) are not on any deny list.
- Gap and fix: Add a host deny list in web-read with a test.

### 4eg. No Claude API key until build is done

- Class: rule. Grade: text only.
- Files:
  - `packages/package-plan/tests/live.test.ts`
  - `HANDOVER.md`
- Evidence: Live paths are off unless switched on (live.test), but the rule is
  lead conduct about requesting a key.

### 4eh. Build what we need, not pay for others

- Class: rule. Grade: text only.
- Files:
  - `docs/briefs/build-in-code.md`
- Evidence: No subscription check; process rule.

### 4ei. Our own app is client zero

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
  - `docs/link/mubinflow.md`
- Evidence: A plan for a later job; no gate on shipping a new look without
  owner approval.
- Gap and fix: Release policy: a brand-surface change needs a signed approval.

### 4ej. The owner is the first real client

- Class: rule. Grade: partial.
- Files:
  - `packages/vector-kit/tests/wordmark.test.ts`
- Evidence: Parent wordmark rules are tested (wordmark.test). Nothing checks
  the app uses that wordmark.
- Gap and fix: Test: the app header uses the vector-kit wordmark.

### 4ek. Client zero tests design end to end

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: A hand-over instruction; no check that the brief holds no design
  direction.

### 4el. Minimum standard for websites

- Class: rule. Grade: partial.
- Files:
  - `tools/site-bar-check.test.mjs`
  - `packages/site-check/src/bar/index.mjs`
  - `tools/site-bar-check-page.test.mjs`
- Evidence: Mechanical bar (speed, accessibility) is a tool with tests. Design
  level against the six galleries is a reviewer judgement; no gate blocks
  release.
- Gap and fix: Release policy: site release needs a passing site_check record.

### 4em. Client zero waits for a real web developer

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: Sequencing; no gate.

### 4en. Mastery matrix for web and logo agents

- Class: rule. Grade: partial.
- Files:
  - `tools/skill-matrix.test.mjs`
  - `docs/standards/skill-matrix-web.md`
- Evidence: Matrix shape and counts are tested (rows, proof, pass line). The
  web matrix says 2 built, 24 partly, 8 not; nothing blocks use of an unbuilt
  agent.
- Gap and fix: Gate: a service sells only when its matrix has no not-built
  rows.

### 4eo. Stronger than Lovable, Figma and Wix

- Class: rule. Grade: partial.
- Files:
  - `docs/standards/skill-matrix-web.md`
  - `tools/skill-matrix.test.mjs`
- Evidence: Rows W24 onward carry the three products' parts; "websites only"
  is a matrix scope line. No side-by-side proof is run by code.

### 4ep. GSAP stays out

- Class: rule. Grade: enforced.
- Files:
  - `packages/site-workspace/tests/allowlist.test.ts`
  - `tools/landed-web-w2.test.mjs`
- Evidence: Same as 4dx; the list holds Motion and Lenis exactly.

### 4eq. A logo test for the case-study client

- Class: fact. Grade: n/a.
- Evidence: A one-off request, done or dropped.

### 4er. No people in the loop; machine checks

- Class: rule. Grade: enforced.
- Files:
  - `packages/marketing/tests/marketing/services/gate.test.ts`
  - `packages/arabic-check/tests/readback.test.ts`
  - `packages/stranger-test/tests/run.test.ts`
- Evidence: gate "passes Arabic text that all readers pass", "refuses risky
  wording", "fails a logo the strangers cannot read", "holds ... with no model".
  Live reader calls are held behind the model session.

### 4es. Fable makes the client work

- Class: superseded. Grade: n/a.
- Files:
  - `org/runtime.json`
  - `packages/host-prod/src/config.ts`
- Evidence: Replaced by 4hg: "every agent runs Sonnet; only the agents that
  write the final prompt ... run Opus". Residue: host-prod config still defaults
  the model name to claude-fable-5-2 while runtime.json names Sonnet and Opus.
- Gap and fix: Make the host read org/runtime.json; test the default.

### 4et. Find what is wrong; study references

- Class: rule. Grade: partial.
- Files:
  - `packages/web-capture/tests/capture.test.ts`
  - `packages/web-read/tests/read.test.ts`
  - `skills/taste/SKILL.md`
- Evidence: Capture and robots are tested. Studies on Fable are lead choice
  (see 4es). Closed hosts are not on a deny list (see 4ef-c).
- Gap and fix: See 4ef-c.

### 4eu. Built right first; tests only confirm

- Class: rule. Grade: text only.
- Files:
  - `packages/media-gen/tests/first-shot.test.ts`
- Evidence: First-shot needs a confirmed spec, but no check that the build is
  complete.
- Gap and fix: See 4cq.

### 4ev. No test until build done; open licences only

- Class: rule. Grade: partial.
- Files:
  - `tools/check-external-skills.test.mjs`
  - `org/external-deny.json`
- Evidence: Imported skills are vetted for install lines and licence notes by
  the external-skills check. The no-live-run part is lead conduct.

### 4ew. Fable only for visual work

- Class: superseded. Grade: n/a.
- Files:
  - `org/runtime.json`
- Evidence: Replaced by 4hg: "every agent runs Sonnet", with Opus for the
  managing director and prompt writers.
- Gap and fix: See 4es.

### 4ex. A tough test for every agent

- Class: rule. Grade: text only.
- Files:
  - `evals/film-editor/questions-bar.md`
  - `evals/gulf-reader/scenarios-stretch.md`
- Evidence: 30 of 31 agents have a file named stretch; film-producer has p1 to
  p4 papers instead. Exams are model-sat, so nothing in CI fails.
- Gap and fix: Test: each agent has a stretch or bar paper in evals.

### 4ey. Add whatever the target needs

- Class: rule. Grade: enforced.
- Files:
  - `tools/check-org.test.mjs`
  - `org/artifacts.json`
- Evidence: production-plan names film-producer as producer; check-org
  validates producers and roles exist.

### 4ez. Prove the social workflow in code first

- Class: rule. Grade: partial.
- Files:
  - `packages/social-chain/tests/chain.test.ts`
  - `packages/social-chain/tests/stops.test.ts`
  - `packages/e2e-agency/tests/agency.test.ts`
- Evidence: The 12 steps are in social-chain and tested (30 posts, five
  rivals, bar, cost, price). No package imports social-chain, piece-make or
  piece-post; host-prod and apps/web do not depend on them.
- Gap and fix: Wire the three into host-prod; test the live path.

### 4fa. Download studied posts; a report per piece

- Class: rule. Grade: enforced.
- Files:
  - `packages/ig-fetch/tests/source.test.ts`
  - `packages/ig-study/tests/list.test.ts`
  - `packages/social-chain/tests/chain.test.ts`
- Evidence: source.test: "returns a wall as a typed result and never retries
  it", back-off, 3 s pacing, "is off unless switched on"; list.test "keeps the
  30 newest"; chain "paid once per file".

### 4fb. An exam for the content agent

- Class: rule. Grade: missing.
- Evidence: The papers are held out in a private repository by design. Nothing
  in this repository stops an exam question being copied into a pack.
- Gap and fix: Hash-list check of pack lines against held-out items.

### 4fc. A senior screening exam for every role

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: Papers are private; the pass line is applied by markers, not code.

### 4fd. Exams as a hiring panel; three rounds

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: Private. The practical round is replaced by 4gs ("no practical
  test is set just to prove a skill").

### 4fe. Fix the cause of a wrong answer

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
  - `tools/landed-fix-0.test.mjs`
- Evidence: Cause analysis is private; landed tests pin that fixes landed, not
  that the cause was right.

### 4ff. Up to 15 sub-sessions; exams rewritten

- Class: superseded. Grade: n/a.
- Files:
  - `CLAUDE.md`
- Evidence: Count replaced by 4fm then 4fn: "Up to 20 sub-sessions run at
  once".

### 4fg. The toughest possible exam

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: Private papers.

### 4fh. Exams in stages, sat on Sonnet

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: Private papers.

### 4fi. Exam results saved for the owner

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: Index is kept in HANDOVER; results are private. Last sentence
  replaced by 4fk.

### 4fj. Fix, two more exams, then a go-live gate

- Class: rule. Grade: missing.
- Files:
  - `HANDOVER.md`
- Evidence: No code refuses paid generation until the exams pass; the
  first-shot gate does not read exam status.
- Gap and fix: A host-prod switch `exams_passed` read by first-shot.

### 4fk. Markers find the causes; parallel fixes

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: Process; marks are private.

### 4fl. Use installed skills and plugins unasked

- Class: rule. Grade: text only.
- Files:
  - `CLAUDE.md`
- Evidence: CLAUDE.md lead step 2 only.

### 4fm. Ten sub-sessions at once

- Class: superseded. Grade: n/a.
- Files:
  - `CLAUDE.md`
- Evidence: Replaced by 4fn: "(replaces the 10 of 4fm)".

### 4fn. Opus writes exams; up to 20 sessions

- Class: rule. Grade: text only.
- Files:
  - `CLAUDE.md`
- Evidence: The cap of 20 and no fast mode are in CLAUDE.md only. The
  Opus-writer clause is replaced by 4ge.

### 4fo. Report only when fully done

- Class: rule. Grade: text only.
- Files:
  - `CLAUDE.md`
- Evidence: Lead conduct.

### 4fp. Exam 2 waits for every exam 1 fix

- Class: superseded. Grade: n/a.
- Files:
  - `HANDOVER.md`
- Evidence: Replaced by 4gp: "No further exam 1 sitting: when the fixes are
  done, the lead checks by code ... then moves to exam 2."

### 4fq. UAE only

- Class: rule. Grade: partial.
- Files:
  - `tools/landed-g4.test.mjs`
  - `tools/landed-h5.test.mjs`
  - `tools/landed-blender-b3.test.mjs`
- Evidence: Three tests ban other countries in named packs; 14 pack files
  outside skills/external still name them (taste logo studies, source titles).
  No repo-wide check.
- Gap and fix: One check over skills and agents with a short allow list.

### 4fr. Keep sessions; Haiku where simple

- Class: rule. Grade: text only.
- Files:
  - `CLAUDE.md`
- Evidence: CLAUDE.md says Sonnet or Haiku. The Opus-for-exam-writers clause
  is replaced by 4ge.

### 4fs. Exam 2 elsewhere; the app's shape

- Class: rule. Grade: partial.
- Files:
  - `apps/web/src/app/client`
  - `apps/web/src/app/operator`
  - `apps/web/src/app/sign-up`
- Evidence: Operator and client areas and Stripe payment exist. The prospect
  chat, 48-hour preview and sign-in by code are not all built (see 4ft).
- Gap and fix: Track per item; see 4ft and 4fu.

### 4ft. Silence approves; email code only

- Class: rule. Grade: conflict.
- Files:
  - `packages/marketing/tests/marketing/services/release-silence.test.ts`
  - `apps/web/src/server/supabase.ts`
- Evidence: Silence approval is tested (release-silence). Owner: "send a
  one-time code instead" of a link; code: "Signing in with Supabase Auth: an
  e-mail link, by the PKCE flow". The 5-day, 48-hour and 24-hour windows are a
  client setting plus pack text.
- Gap and fix: Switch sign-in to a code; test fixed windows.

### 4fu. One intake; exact costing at the proposal

- Class: rule. Grade: partial.
- Files:
  - `packages/engine/tests/marketing/cost-parts.test.ts`
  - `packages/marketing/tests/marketing/services/billing-order.test.ts`
  - `packages/marketing/tests/marketing/services/intake-guard.test.ts`
- Evidence: cost-parts "refuses a stale part", "never prices a real client
  from a demonstration figure". Intake completeness is pack and eval text.
- Gap and fix: Test: intake cannot close with a required item missing.

### 4fv. Order of work: agents first, app after

- Class: rule. Grade: text only.
- Files:
  - `HANDOVER.md`
- Evidence: Sequencing; the app was built alongside.

### 4fw. Exams move to the other account

- Class: fact. Grade: n/a.
- Files:
  - `HANDOVER.md`
- Evidence: Hand-over record; closed by 4gz.

### 4fx. Costing from the production plan

- Class: rule. Grade: partial.
- Files:
  - `packages/spec-cost/tests/spec-cost.test.ts`
  - `packages/engine/tests/marketing/cost-parts.test.ts`
- Evidence: spec-cost prices call by call ("a 30 s reel generates more than 30
  s, not six 5 s clips"). No host package imports spec-cost.
- Gap and fix: Wire spec-cost into the proposal path; test it.

### 4fy. Intake leads clients who are not marketers

- Class: rule. Grade: text only.
- Files:
  - `evals/client-onboarding/rubric-4fy.md`
  - `evals/account-manager/rubric-4fy.md`
- Evidence: Rubrics and scenarios exist; they are model-sat, not run in CI.
- Gap and fix: Recorded-answer eval run in tools tests.

### 4fz. Real-world work: shoots, other services

- Class: rule. Grade: partial.
- Files:
  - `skills/quality-reviewer/scripts/creator-price.test.mjs`
  - `evals/client-onboarding/rubric-4fy.md`
- Evidence: The shoot price is lines + 20 per cent, never x 5 (creator-price
  test). Owner AED 2,000 and 4,000 figures replaced by 4gc. Media-source choice
  at intake is pack text.
- Gap and fix: Test: intake record holds a media source per piece.

### 4ga. UGC: a creator network in the app

- Class: rule. Grade: missing.
- Files:
  - `skills/quality-reviewer/scripts/creator-price.mjs`
- Evidence: No creator sign-up, bands, IBAN or filters in apps/web or
  packages/signup. The margin bands are replaced by 4hp ("their price x 1.2"),
  which the script enforces.
- Gap and fix: Build creator sign-up per the 4ga reading.

### 4gb. UGC: services, chat, deadlines, payouts

- Class: rule. Grade: missing.
- Evidence: No in-app chat, clocks, refund or ban logic, and no permit gate at
  sign-up in code.
- Gap and fix: Build chat, clocks and payout hold.

### 4gc. Photographers and videographers sign up

- Class: rule. Grade: missing.
- Files:
  - `skills/quality-reviewer/scripts/creator-price.mjs`
- Evidence: No shooter sign-up or short list in code. The +20 per cent price
  is enforced by the script.
- Gap and fix: Build shooter sign-up on the UGC base.

### 4gd. Exams are a job interview; finish fast

- Class: rule. Grade: partial.
- Files:
  - `packages/e2e-agency/tests/agency.test.ts`
  - `HANDOVER.md`
- Evidence: Exam 3 as a whole-agency run exists as e2e-agency ("runs to its
  furthest reachable step"). Approvals never timing out is covered only by
  silence release.
- Gap and fix: Test: every approval request resolves in the e2e run.

### 4ge. No Opus sub-sessions

- Class: rule. Grade: text only.
- Files:
  - `CLAUDE.md`
- Evidence: CLAUDE.md lead step 3. Nothing checks the model of a started
  session.
- Gap and fix: Brief linter: reject a model other than Sonnet or Haiku.

### 4gf. Every exam sits in one shot

- Class: fact. Grade: n/a.
- Files:
  - `HANDOVER.md`
- Evidence: A one-off run order for exam 2 and 3.

### 4gg. Free revision on us; agency builds app pages

- Class: rule. Grade: partial.
- Files:
  - `packages/marketing/tests/marketing/services/billing-order.test.ts`
  - `tools/landed-quality-reviewer.test.mjs`
  - `tools/landed-film-producer.test.mjs`
- Evidence: billing-order enforces one revision; landed tests pin "no revision
  line" in packs. No test that the cost sheet lacks a revision line. The app
  pages are not built.
- Gap and fix: Test: spec-cost sheet has no revision line.

### 4gh. Trade licence is for the invoice

- Class: rule. Grade: text only.
- Files:
  - `tools/build-agents.test.mjs`
  - `packages/marketing/tests/marketing/services/intake-licence.test.ts`
- Evidence: build-agents pins the rule text. The licence also sets a
  "regulated" verdict used by silence release; no test covers a decline caused
  by licence scope.
- Gap and fix: Test: no refusal code reads licence activity.

### 4gi. Nothing to the owner; no client turned away

- Class: rule. Grade: partial.
- Files:
  - `tools/build-agents.test.mjs`
  - `tools/landed-quality-reviewer.test.mjs`
- Evidence: build-agents rejects "escalate to the owner" in agent.md. Pack
  lines still wait on "the owner" (skills/blender/repos-and-add-ons.md "until
  the owner decides").
- Gap and fix: Extend the stale-phrase test to skills.

### 4gj. Services apart; intake by straight questions

- Class: rule. Grade: partial.
- Files:
  - `org/services.json`
  - `evals/ppc-specialist/questions-t3-a.md`
- Evidence: Services are listed apart. UGC is not a service in the product
  list. Reply scope is changed by 4hr.
- Gap and fix: Add UGC to the product list after 4ga.

### 4gk. Service list agreed; property not served

- Class: rule. Grade: partial.
- Files:
  - `tools/build-agents.test.mjs`
  - `org/services.json`
- Evidence: The property clause is replaced by 4hb ("This replaces the
  property is not served part of 4gk"). The sector-document rule stands in
  packs; UGC is missing from the list.
- Gap and fix: See 4gj.

### 4gl. Content and campaigns are two packages

- Class: rule. Grade: partial.
- Files:
  - `tools/build-agents.test.mjs`
  - `apps/web/tests/connect.test.ts`
- Evidence: Connect to platforms is tested. The content zip download
  "organised for any scheduling tool" has no code.
- Gap and fix: Add a zip export to the client area; test it.

### 4gm. Access is one click: connect, then yes

- Class: rule. Grade: partial.
- Files:
  - `apps/web/tests/connect.test.ts`
  - `tools/build-agents.test.mjs`
- Evidence: connect.test "sends the client to the platform, then links on
  return". Packs keep "Add the agency as a partner only if the client insists"
  (setup-meta.md).
- Gap and fix: Remove the partner route from setup-meta.md; pin it.

### 4gn. A connect tool first, Meta approval otherwise

- Class: rule. Grade: text only.
- Files:
  - `docs/plan/app-connect.md`
- Evidence: Plan only.
- Gap and fix: See 4go.

### 4go. Zernio first, Meta approval in parallel

- Class: rule. Grade: missing.
- Files:
  - `docs/plan/app-connect.md`
  - `tools/landed-t1.test.mjs`
- Evidence: Zernio appears only in org/packs.json; there is no connect-zernio
  package. Per-platform connect packages exist instead.
- Gap and fix: Build connect-zernio per docs/plan/app-connect.md.

### 4gp. Exam 1 ends with fixes checked by code

- Class: rule. Grade: enforced.
- Files:
  - `tools/landed-fix-0.test.mjs`
  - `tools/landed-g1.test.mjs`
  - `tools/landed-m1.test.mjs`
- Evidence: 115 tools/landed-*.test.mjs files fail when a landed fix is
  removed from a pack, as `node --test tools/*.test.mjs` runs them. They pin
  text, not model behaviour.

### 4gq. Scheduling as a service; two all-in-one packages

- Class: rule. Grade: partial.
- Files:
  - `tools/landed-scheduling-bundles.test.mjs`
  - `tools/landed-t1.test.mjs`
  - `packages/piece-post/tests/post.test.ts`
- Evidence: Pack text pinned (posting only, UAE peak hours, bundle sum).
  piece-post is tested but unwired; nothing enforces posting-only scopes.
- Gap and fix: Test: connector scopes for scheduling exclude ads and settings.

### 4gr. Ad spend is the client's; campaigns at x 20

- Class: rule. Grade: conflict.
- Files:
  - `skills/costing-analyst/SKILL.md`
  - `tools/landed-scheduling-bundles.test.mjs`
- Evidence: costing pack: "campaign work is cost x 20" and a test pins
  "campaigns are x 20, not x 5". 4hq: "Paid ads management is one service at AED
  3,000 a month". No x 20 in code.
- Gap and fix: Update the pack and pin to 4hq; keep ad-spend rule.

### 4gs. Expertise in the packs; no hands-on tests

- Class: rule. Grade: partial.
- Files:
  - `tools/landed-web-w4.test.mjs`
  - `tools/landed-web-w5.test.mjs`
  - `evals/blender/questions-4.md`
- Evidence: Two landed tests assert "no hands-on task" in web packs; Blender
  papers say so. No repo-wide check; 4fd practicals replaced by this.
- Gap and fix: Check evals for a practical or render task line.

