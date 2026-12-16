# Ledger enforcement audit: 4gt to 4lb

Audited on branch `claude/w-ledger-audit-c` (16 Dec 2026). Read only.
Each rule was traced to a test, check or code path in the repository.
Evidence is a path and, where useful, the test name in quotes.

## Summary

- Entries audited: 113.
- Rules: 77; facts: 16; superseded: 20.
- Grades of the rules:
  - enforced: 7
  - partial: 38
  - text only: 22
  - missing: 5
  - conflict: 5

Conventions:
- A rule that is coded but has no test is graded partial and said so.
- A pack line with an exam rubric counts as text only: exams are not
  part of `npm run check`.
- Tests run with `node --test`; the TypeScript suites need `pnpm`
  packages and could not be run here, so they were read, not run.
- Baseline: 1,826 of 1,833 tool tests pass; 7 fail from missing
  `tsx` packages, not from a ledger rule.

## Rules that need action

### conflict

- 4hf Agents reason; no fixed script, no timers: 4hf: "nothing in the agents'
  work is fixed in code". 4ke: "a website order is a defined flow in org/ with a
  producer, reviewers and sign-off per step"; 4kx: "The fix goes into the code".
- 4hj Fixed prices for the two packages: 4hj: fixed prices "replace times five
  (4ch) for these packages". proposal-price.ts: "the selling price is the
  estimated API cost times five"; no fixed-price path.
- 4ho Selling prices for the services: 4ho: "These fixed prices replace times
  five for these services". Code prices only cost times five (see 4hj).
- 4jw Concept art from a picture model first: 4jw: "website pictures use Nano
  Banana 3, not GPT Image 2.6". Route: site-imagery is "gpt-image-2.6-sunburst"
  and a test pins it.
- 4kl Contact form, own legal pages, "smart": 4kl: "Site copy avoids the word AI
  and its Arabic" and "Every link on the page leads to a built page". site-v2
  en.js:84 reads "Does the AI publish my marketing without me?"; footer links
  /contact/ and no such page is built.

### missing

- 4ku Five concepts, five pictures, then the set: No artifact, tool or test for
  five concepts, pictures, ranking and later set (w-visual-flow is unmerged).
- 4kv Client concept pictures carry watermark: No visible mark, invisible mark,
  tile viewer or expiring link in the tree; media-gen hits are vendor marks.
- 4kx No more pictures until fault is fixed: No fit gate, three product-led
  concepts for software, binding creative-director feedback or distinctness
  check in code.
- 4kz Concepts approved before any generation: No refusal of a generation step
  with fewer than five approved concepts (w-visual-flow unmerged).
- 4la Every paid call is recorded: tools/lib/usage.mjs does not exist; spend is
  logged by hand in SPEND.md files.

## Table

| ID | Title | Class | Grade |
|---|---|---|---|
| 4gt | Mastery means no human does it better | rule | partial |
| 4gu | Blender at the top, open repositories | rule | enforced |
| 4gv | Web developer at the top of creative web | rule | partial |
| 4gw | Knowledge lives in the repository | rule | partial |
| 4gx | References are ideas; choice follows brief | rule | partial |
| 4gy | Overnight: carry on to perfection | fact | n/a |
| 4gz | Hand over to the other account | fact | n/a |
| 4ha | Exam 3 starts on the other account | fact | n/a |
| 4hb | Property served again, with its permits | rule | partial |
| 4hc | Finish everything, then one confirmation | fact | n/a |
| 4hd | Quotation within minutes, in parallel | superseded | n/a |
| 4he | The flow to a quotation, restated | rule | text only |
| 4hf | Agents reason; no fixed script, no timers | rule | conflict |
| 4hg | Costing in two parts; Sonnet, Opus prompts | rule | partial |
| 4hh | Three weekly packages for social media | superseded | n/a |
| 4hi | Two packages; cost on the dearest model | rule | partial |
| 4hj | Fixed prices for the two packages | rule | conflict |
| 4hk | Quote on worst case; test cheaper footage | superseded | n/a |
| 4hl | Stored rivals study for every sector | rule | partial |
| 4hm | Top standard; services costed at full scope | rule | text only |
| 4hn | Ad spend is the client budget; Connect | rule | partial |
| 4ho | Selling prices for the services | rule | conflict |
| 4hp | Outside talent: their price plus 20% | rule | partial |
| 4hq | Paid ads with replies at AED 3,000 | rule | text only |
| 4hr | Comment and DM replies on arrival | rule | partial |
| 4hs | Hosting at AED 500 a year | rule | text only |
| 4ht | Business cards inside the logo package | rule | text only |
| 4hu | Company stamp inside the logo package | rule | text only |
| 4hv | Card details asked; stamp blue and black | rule | text only |
| 4hw | Fill in obvious details; stamp needs licence | rule | text only |
| 4hx | Three names on the cards | superseded | n/a |
| 4hy | Editable card template for more names | superseded | n/a |
| 4hz | Extra card name AED 10; Arabic check | rule | partial |
| 4ia | Meta data through the company accounts | superseded | n/a |
| 4ib | Website is the web-developer agent's test | rule | text only |
| 4ic | TikTok data and Meta set-up on hold | rule | text only |
| 4id | The designer's three jobs | fact | n/a |
| 4ie | MubinFlow becomes a brand of sector products | superseded | n/a |
| 4if | Logo and colour palette stay the same | rule | text only |
| 4ig | Where mubinflow.ae lives | superseded | n/a |
| 4ih | mubinflow.ae full rework: product family | rule | partial |
| 4ii | One trade licence; base, claims and VAT | rule | partial |
| 4ij | Tagline instead of "smartest"; descriptions | superseded | n/a |
| 4ik | Agents decide copy and design | rule | text only |
| 4il | Where each product card leads | rule | partial |
| 4im | Trials skip the customer gates | rule | partial |
| 4in | Premium, 3D and advanced motion required | rule | partial |
| 4io | No VAT on the agency's prices | rule | enforced |
| 4ip | The search service is called SEO and GEO | rule | partial |
| 4iq | Minimum bar: best of two showcases | rule | partial |
| 4ir | Eight products in the MubinFlow family | rule | partial |
| 4is | Coming-soon products: name only | rule | partial |
| 4it | Train the agent, do not patch the page | rule | text only |
| 4iu | Keep training until the agent masters | superseded | n/a |
| 4iv | Mastery is capability, not exams | rule | text only |
| 4iw | Design every shared showcase, then beyond | rule | text only |
| 4ix | Strict avoid list: no template patterns | rule | partial |
| 4iy | Lab visuals scored 1 out of 10 | rule | text only |
| 4iz | Layout lab rebuilt; avoid GSAP | rule | enforced |
| 4ja | Every owner rule is the agent's rule | rule | partial |
| 4jb | No 2D SaaS widgets; 3D scene leads | rule | text only |
| 4jc | Do whatever is needed to upgrade the agent | fact | n/a |
| 4jd | The agent brings its own tools | rule | partial |
| 4je | Everything is for the agent, in the repo | rule | partial |
| 4jf | Permanent GPU storage approved | fact | n/a |
| 4jg | The master web guide binds the agent | rule | partial |
| 4jh | Copy, light, wayfinding, media join guide | rule | partial |
| 4ji | Four fixes to the web agent | rule | partial |
| 4jj | Always the latest models | rule | enforced |
| 4jk | Website pictures on best current models | superseded | n/a |
| 4jl | Hand-over to other account; site first | fact | n/a |
| 4jm | Picture budget for site-v3: 25 | superseded | n/a |
| 4jn | Website designer manual joins web packs | rule | text only |
| 4jo | Owner approves site-v3 picture plan | superseded | n/a |
| 4jp | Owner approves site-v3 concept first | superseded | n/a |
| 4jq | The client's website journey | rule | partial |
| 4jr | Website options as AI picture mockups | rule | text only |
| 4js | site-v3 concept approved, with 3D now | superseded | n/a |
| 4jt | Add the missing video tools | fact | n/a |
| 4ju | Build three ideas, second repo vetting | fact | n/a |
| 4jv | Build three sound ideas, third vetting | fact | n/a |
| 4jw | Concept art from a picture model first | rule | conflict |
| 4jx | Blender builds scene, picture model renders | superseded | n/a |
| 4jy | Four concepts approved; plans checked | rule | partial |
| 4jz | Know the business before any work | rule | partial |
| 4ka | Agents give the creative view, not lead | rule | text only |
| 4kb | Route pictures after the review | fact | n/a |
| 4kc | Creative director judges with Gemini top | rule | partial |
| 4kd | R1 goes to the Blender build | superseded | n/a |
| 4ke | Website orders use the whole team | rule | partial |
| 4kf | Work moves in loops until all agree | rule | enforced |
| 4kg | Everything built is tested live | rule | text only |
| 4kh | One shared order file every agent reads | rule | partial |
| 4ki | Every client and job has its own folder | rule | enforced |
| 4kj | Site-v3 copy changes approved | fact | n/a |
| 4kk | Hero pictures for R1 approved | fact | n/a |
| 4kl | Contact form, own legal pages, "smart" | rule | conflict |
| 4km | Redo hero pictures with product screens | rule | enforced |
| 4kn | The owner's own Gemini heroes are the bar | superseded | n/a |
| 4ko | The owner's R1 picture is the base | superseded | n/a |
| 4kp | Concept, prompt, picture, then design | rule | text only |
| 4kq | The creative director approves; animation | rule | partial |
| 4kr | Google prepay 10 USD; ElevenLabs Starter | fact | n/a |
| 4ks | The current site-v3 design is retired | fact | n/a |
| 4kt | As many pictures as the site needs | superseded | n/a |
| 4ku | Five concepts, five pictures, then the set | rule | missing |
| 4kv | Client concept pictures carry watermark | rule | missing |
| 4kw | Search work adds AEO, AIO and SXO | rule | partial |
| 4kx | No more pictures until fault is fixed | rule | missing |
| 4ky | Our own site goes through our chain | rule | partial |
| 4kz | Concepts approved before any generation | rule | missing |
| 4la | Every paid call is recorded | rule | missing |
| 4lb | Rejected concepts feed the learning loop | rule | partial |

## Evidence, gap and fix

### 4gt Mastery means no human does it better (rule, partial)

- Evidence: tools/skill-matrix.test.mjs (every row has proof, pass line,
  existing backing files)
- Evidence: tools/landed-blender-mastery.test.mjs (structure only)
- Gap: Depth against "no human does better" is judged by exams, not by a check.
- Fix: Gate "built" rows on a dated run file in Backed by

### 4gu Blender at the top, open repositories (rule, enforced)

- Evidence: tools/landed-blender-mastery.test.mjs ("every city file says which
  approach fits"; "register gives licence, activity and a verdict")
- Evidence: tools/landed-blender-b3.test.mjs (choosing sections)
- Gap: Structure and licence register fail the build; render quality is only
  examined by exams.
- Fix: None needed beyond exams

### 4gv Web developer at the top of creative web (rule, partial)

- Evidence: tools/landed-web-w1.test.mjs (pack structure)
- Evidence: packages/site-check/src/bar/checks.mjs (LCP over 2500 ms flagged)
- Gap: Only structure and LCP are checked; 3D, configurator and fallback depth
  is not measured, and our own home was scored 3 of 10.
- Fix: Add a reduced-motion/static-fallback check to site_check

### 4gw Knowledge lives in the repository (rule, partial)

- Evidence: tools/check-external-skills.mjs (copied skills hashed, deny list)
- Evidence: org/external-deny.json (no install or fetch lines)
- Evidence: tools/skill-matrix.test.mjs (craft map per agent)
- Gap: Nothing fails when a pack leans on a session skill or plugin.
- Fix: validate-pack: fail a pack line naming a session skill

### 4gx References are ideas; choice follows brief (rule, partial)

- Evidence: tools/landed-f3.test.mjs ("why the .* fits and why the nearest")
- Evidence: tools/landed-f1.test.mjs (says what does not fit)
- Evidence: tools/landed-blender-mastery.test.mjs ("which approach fits")
- Gap: Checked unit by unit in landing tests; no check across all packs.
- Fix: validate-pack: techniques need fits and misfit lines

### 4gy Overnight: carry on to perfection (fact, n/a)

- Evidence: CLAUDE.md (carries the sub-session limits (20, Sonnet or Haiku))
- Gap: One-off night instruction; the standing limits are text only.
- Fix: None

### 4gz Hand over to the other account (fact, n/a)

- Evidence: none
- Gap: One-off hand-over instruction.
- Fix: None

### 4ha Exam 3 starts on the other account (fact, n/a)

- Evidence: none
- Gap: One-off notice.
- Fix: None

### 4hb Property served again, with its permits (rule, partial)

- Evidence: skills/ppc-specialist/scripts/platform-flag.mjs (permitFlags)
- Evidence: skills/ppc-specialist/scripts/check-meta-build.test.mjs ("property
  build without permit and housing category")
- Evidence: org/release-policy/never.json (property-ad-without-permit)
- Evidence: packages/engine/src/marketing/flags-routes.ts (routes the item)
- Gap: Held in paid builds and as a never item; organic posts and copy are not
  checked. Deleting the permit-number check passed every meta-build test: none
  has a QR code but no number (proof file).
- Fix: Add a QR-without-number test; check organic posts too

### 4hc Finish everything, then one confirmation (fact, n/a)

- Evidence: none
- Gap: Process direction; design work did start later (4id).
- Fix: None

### 4hd Quotation within minutes, in parallel (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4hf: "No time limit either: the question is why the work
  would need that time at all."
- Fix: None

### 4he The flow to a quotation, restated (rule, text only)

- Evidence: docs/plan/quote-flow-design.md (design map only)
- Evidence: tools/rivals.test.mjs (standing list format (see 4hl))
- Gap: No flow, loading screen or plan-before-proposal step exists in code; the
  lead reading was replaced by 4hf.
- Fix: Add proposal prerequisites to org/lifecycle and test them

### 4hf Agents reason; no fixed script, no timers (rule, conflict)

- Evidence: org/lifecycle/production.json (website-concept needs chain)
- Evidence: packages/engine/src/marketing/points.ts (returns constants)
- Gap: 4hf: "nothing in the agents' work is fixed in code". 4ke: "a website
  order is a defined flow in org/ with a producer, reviewers and sign-off per
  step"; 4kx: "The fix goes into the code".
- Fix: Owner to confirm whether 4hf still stands; record it

### 4hg Costing in two parts; Sonnet, Opus prompts (rule, partial)

- Evidence: org/runtime.json (Opus: six agents, rest Sonnet; 4lf)
- Evidence: tools/lib/completeness.mjs (every agent has a model)
- Evidence: packages/spec-cost/tests/spec-cost.test.ts (generated not delivered)
- Gap: Nothing fails if another agent is set to Opus.
- Fix: check-org: Opus set = six agents (tools/runtime-models.test.mjs)

### 4hh Three weekly packages for social media (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4hi: "this replaces 4hh".
- Fix: None

### 4hi Two packages; cost on the dearest model (rule, partial)

- Evidence: packages/spec-cost/src/shots.ts (Seedance 2.5 rows)
- Evidence: packages/spec-cost/tests/spec-cost.test.ts (cost sheet)
- Gap: The two package shapes and the USD 1 a second worst case are not in any
  table or test.
- Fix: Hold package 1 and 2 as org data; test the cost basis

### 4hj Fixed prices for the two packages (rule, conflict)

- Evidence: packages/engine/src/marketing/proposal-price.ts (cost times five)
- Evidence: packages/spec-cost/src/sheet.ts (MARKUP = 5)
- Evidence: tools/lib/build-role.mjs (fixed prices in the prompt only)
- Evidence: tools/build-agents.test.mjs (asserts prompt text)
- Gap: 4hj: fixed prices "replace times five (4ch) for these packages".
  proposal-price.ts: "the selling price is the estimated API cost times five";
  no fixed-price path.
- Fix: org/prices.json; quote check refuses any other amount

### 4hk Quote on worst case; test cheaper footage (superseded, n/a)

- Evidence: none
- Gap: Test superseded by 4hz: "no paid footage test (the USD 120 test is off)".
  The worst-case costing basis is carried by 4hi.
- Fix: None

### 4hl Stored rivals study for every sector (rule, partial)

- Evidence: tools/rivals.test.mjs ("the market must be Dubai", fresh, five)
- Evidence: tools/lib/rivals.mjs (checker)
- Evidence: org/category-rivals.json (all ten categories pending)
- Gap: The study is not made: every category has no accounts. The per-emirate
  exception for legal is not in the schema.
- Fix: Build the ten studies; allow per-emirate rows for legal

### 4hm Top standard; services costed at full scope (rule, text only)

- Evidence: skills/costing-analyst/frameworks/service-costs.md (full scope)
- Evidence: packages/engine/src/marketing/spend-watch.ts (daily paid watch)
- Gap: Nothing fails if a service is simplified or costed below full scope.
- Fix: Service scope list in org/ and a costing completeness check

### 4hn Ad spend is the client budget; Connect (rule, partial)

- Evidence: packages/contract/src/marketing-art-service-plan.ts ("Paid by the
  client" apart lines)
- Evidence: packages/engine/src/marketing/spend-watch.ts (daily, lifetime caps)
- Evidence: org/release-policy/never.json (spend-above-a-limit)
- Gap: Caps are daily and lifetime, not the client's monthly intake figure; the
  one-button Connect rule is not tested.
- Fix: Store the monthly figure at intake; refuse spend above it

### 4ho Selling prices for the services (rule, conflict)

- Evidence: packages/engine/src/marketing/proposal-price.ts (cost times five)
- Evidence: tools/lib/build-role.mjs (prices in the prompt only)
- Gap: 4ho: "These fixed prices replace times five for these services". Code
  prices only cost times five (see 4hj).
- Fix: Same fix as 4hj

### 4hp Outside talent: their price plus 20% (rule, partial)

- Evidence: skills/quality-reviewer/scripts/creator-price.mjs (price x 1.2)
- Evidence: skills/quality-reviewer/scripts/creator-price.test.mjs (margin and
  client price)
- Gap: A helper script only; proposal-price.ts has no talent line kind.
- Fix: Add a talent line (x 1.2) to proposal-price.ts with a test

### 4hq Paid ads with replies at AED 3,000 (rule, text only)

- Evidence: tools/lib/build-role.mjs (prompt text)
- Evidence: tools/build-agents.test.mjs ("paid ads management 3,000")
- Gap: The test checks the prompt text; a quote of another amount fails nothing.
- Fix: Same fix as 4hj

### 4hr Comment and DM replies on arrival (rule, partial)

- Evidence: packages/connect-meta/src/dm-ops.ts (replyDm, privateReply)
- Evidence: org/release-policy/never.json (complaint item)
- Gap: No webhook trigger, own-reply loop guard or 15-minute target found.
- Fix: Add the webhook handler, loop guard and a timing test

### 4hs Hosting at AED 500 a year (rule, text only)

- Evidence: tools/lib/build-role.mjs (prompt text)
- Gap: Not a priced line; the Pro-plan own line is text only.
- Fix: Same fix as 4hj

### 4ht Business cards inside the logo package (rule, text only)

- Evidence: skills/logo-designer/playbooks/hand-over.md (asks card details)
- Evidence: tools/lib/build-role.mjs (prompt text)
- Gap: Order, three drafts and print-ready files are text only.
- Fix: Logo package steps as artifacts in org/ with a test

### 4hu Company stamp inside the logo package (rule, text only)

- Evidence: skills/logo-designer/playbooks/hand-over.md (asks the licence)
- Gap: No check; partly replaced by 4hv (two versions).
- Fix: Same fix as 4ht

### 4hv Card details asked; stamp blue and black (rule, text only)

- Evidence: skills/logo-designer/playbooks/hand-over.md (line 50)
- Gap: No check that the questions are asked or two files delivered.
- Fix: Same fix as 4ht

### 4hw Fill in obvious details; stamp needs licence (rule, text only)

- Evidence: skills/logo-designer/playbooks/hand-over.md (licence copy asked)
- Evidence: tools/lib/build-role.mjs (4hw line)
- Gap: No "no licence, no stamp" gate and no check for a client-must-give list
  per playbook.
- Fix: validate-pack: need a client-must-give list

### 4hx Three names on the cards (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4hy: "replaces 4hx's quote for extra names".
- Fix: None

### 4hy Editable card template for more names (superseded, n/a)

- Evidence: none
- Gap: Price part superseded by 4hz: "an extra name on the business cards is AED
  10".
- Fix: None

### 4hz Extra card name AED 10; Arabic check (rule, partial)

- Evidence: packages/arabic-check/src/index.ts (automated Gulf check)
- Evidence: packages/engine/tests/marketing/arabic-review.test.ts (Arabic review
  rules)
- Evidence: tools/lib/build-role.mjs (AED 10 in the prompt)
- Gap: Arabic check is coded and tested; AED 10 is text only. The TikTok, Meta
  and footage items are replaced by 4ic.
- Fix: Price table (see 4hj)

### 4ia Meta data through the company accounts (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4ic: "supersedes the next steps in 4hz and 4ia".
- Fix: None

### 4ib Website is the web-developer agent's test (rule, text only)

- Evidence: none
- Gap: Nothing stops the lead designing or deploying without the owner.
- Fix: Gate our launch on website-launch approval

### 4ic TikTok data and Meta set-up on hold (rule, text only)

- Evidence: none
- Gap: A hold on spend and accounts; no check, and none could exist.
- Fix: None

### 4id The designer's three jobs (fact, n/a)

- Evidence: none
- Gap: Task plan; site/ and site-mubinflow-ae/ were never created.
- Fix: None

### 4ie MubinFlow becomes a brand of sector products (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4ii: "HR and payroll are not shown as a product".
- Fix: None

### 4if Logo and colour palette stay the same (rule, text only)

- Evidence: docs/briefs/site-v3-client/palette.css (reference tokens)
- Gap: No check compares a page's colours with the palette tokens.
- Fix: site_check: compare used colours with palette.css

### 4ig Where mubinflow.ae lives (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4ih: "replaces 4ig's upgrade in place with a full rework".
- Fix: None

### 4ih mubinflow.ae full rework: product family (rule, partial)

- Evidence: site-v2/src/content/products.js (eight products)
- Gap: Implemented in code; no test of the product list.
- Fix: Test PRODUCTS: ids, live flags, no HR product

### 4ii One trade licence; base, claims and VAT (rule, partial)

- Evidence: site-v2/src/render/footer.js (f.licence line)
- Gap: Footer licence is rendered; no test. VAT part replaced by 4io; "smartest"
  line replaced by 4ij.
- Fix: Test the footer carries the licence on both languages

### 4ij Tagline instead of "smartest"; descriptions (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4is: "replaces ... the coming-soon descriptions of 4ij and
  4ir".
- Fix: None

### 4ik Agents decide copy and design (rule, text only)

- Evidence: tools/lib/build-role.mjs ("Decide copy, taglines and design")
- Evidence: tools/build-agents.test.mjs (prompt content)
- Gap: Prompt text; nothing fails if an agent asks the owner to pick.
- Fix: Flag an owner-choice question in a step record

### 4il Where each product card leads (rule, partial)

- Evidence: site-v2/src/content/products.js (hrefFor)
- Gap: hrefFor implements it; the /marketing/ and /contact/ pages are not built
  in site-v2 (render.mjs writes only en/ and ar/ home).
- Fix: Build both pages and add a link-target test

### 4im Trials skip the customer gates (rule, partial)

- Evidence: packages/signup/src/gate.ts (maySpend: unpaid, payment-failed)
- Gap: Gate exists; it allows an "operator has marked it so" bypass, and no test
  says no other switch exists.
- Fix: Test that only the operator mark opens the gate

### 4in Premium, 3D and advanced motion required (rule, partial)

- Evidence: packages/site-check/src/bar/checks.mjs (timing: LCP, CLS)
- Evidence: tools/site-bar-check.test.mjs (bar checks)
- Gap: A WebGL scene and scroll motion are not required by any check; speed
  gates are.
- Fix: site_check: fail a brand page with no canvas

### 4io No VAT on the agency's prices (rule, enforced)

- Evidence: packages/signup/src/money.ts (AGENCY_VAT_BP = 0)
- Evidence: apps/web/tests/priced-no-vat.test.tsx ("renders no VAT line and a
  total equal to the price")
- Gap: App covered; site-v2 and agent quotes carry no VAT text today.
- Fix: None

### 4ip The search service is called SEO and GEO (rule, partial)

- Evidence: apps/web/src/components/client/seo-geo-note.tsx (first mention)
- Evidence: apps/web/tests/plain-words.test.ts ("SEO and GEO" kind)
- Gap: Client app only; offers and quotes by agents are not checked.
- Fix: copy-lint rule: "AI search" in client words fails

### 4iq Minimum bar: best of two showcases (rule, partial)

- Evidence: skills/web-developer/library/bar/showcase-study.md (study)
- Evidence: skills/web-developer/checklists/minimum-bar.md (21 items)
- Evidence: tools/site-bar-check.test.mjs (mechanical items)
- Gap: "Does not beat the showcases, does not ship" is a reviewer judgement;
  nothing blocks launch on it.
- Fix: Make the cold-review score a gate on website-build

### 4ir Eight products in the MubinFlow family (rule, partial)

- Evidence: site-v2/src/content/products.js (PRODUCTS: eight entries)
- Gap: Eight products are coded; no test of the list or of the links.
- Fix: Test PRODUCTS ids, live flags and hrefFor

### 4is Coming-soon products: name only (rule, partial)

- Evidence: site-v2/src/content/products.js (hrefFor returns null if not live)
- Gap: Coded, untested: nothing fails if a coming-soon card gains a link.
- Fix: Render test: a not-live card has no a, button or text

### 4it Train the agent, do not patch the page (rule, text only)

- Evidence: none
- Gap: A process rule for the lead; nothing counts patch rounds.
- Fix: Log patch rounds in the step record; flag past two

### 4iu Keep training until the agent masters (superseded, n/a)

- Evidence: none
- Gap: Amended by 4iv: "Exams stay as a periodic check, not the goal."
- Fix: None

### 4iv Mastery is capability, not exams (rule, text only)

- Evidence: lab/cap-shaders/README.md (capability demo, one of 15)
- Gap: A capability "counts only when its demo stands next to the reference": no
  check.
- Fix: Index lab/cap-* with a reference-pair file; test it exists

### 4iw Design every shared showcase, then beyond (rule, text only)

- Evidence: lab/premium-bar (parity builds)
- Gap: Technique parity is judged by eye; spend per machine is by hand.
- Fix: None beyond 4iv

### 4ix Strict avoid list: no template patterns (rule, partial)

- Evidence: skills/web-developer/checklists/anti-patterns.md (items)
- Evidence: packages/site-check/src/never.ts (BAR_NEVER, A11Y_NEVER)
- Evidence: packages/site-check/tests/never.test.ts (ids must exist)
- Gap: About ten of 46 items are mechanical (L7, L8, T5, M6, M2, T2, S5, I4, C6,
  M5); the rest are by eye.
- Fix: Add checks for L1-L3 grids and I-series imagery

### 4iy Lab visuals scored 1 out of 10 (rule, text only)

- Evidence: skills/web-developer/checklists/anti-patterns.md (imagery items)
- Gap: No check finds hand-drawn CSS or SVG placeholder art.
- Fix: site_check: flag SVG-shape-only imagery

### 4iz Layout lab rebuilt; avoid GSAP (rule, enforced)

- Evidence: packages/site-workspace/tests/allowlist.test.ts ("never holds GSAP,
  and refuses it by name")
- Evidence: tools/validate-pack.test.mjs ("starters: gsap in dependencies
  fails")
- Gap: The GSAP ban fails the build; the other hero rules were task items.
- Fix: None

### 4ja Every owner rule is the agent's rule (rule, partial)

- Evidence: skills/web-developer/SKILL.md (Step one: the never list)
- Evidence: agents/web-developer/agent.md (carries an item title)
- Evidence: org/role-notes.json (never items in role notes)
- Gap: No check that every never item title reaches the generated prompt.
- Fix: build-agents test: every item id appears in the agent file

### 4jb No 2D SaaS widgets; 3D scene leads (rule, text only)

- Evidence: skills/web-developer/checklists/anti-patterns.md (never items)
- Gap: By-eye review only; no check finds a mock dashboard or pill buttons.
- Fix: site_check: flag mock-browser and card-grid patterns

### 4jc Do whatever is needed to upgrade the agent (fact, n/a)

- Evidence: none
- Gap: Spend permission (8 USD cap); no check exists for the cap.
- Fix: None

### 4jd The agent brings its own tools (rule, partial)

- Evidence: engines/gpu-studio/test_handler.py (studio job server tests)
- Evidence: engines/gpu-studio/test_studio_jobs.py (jobs)
- Gap: The kit exists and is tested; "judged only on the agent's own output" is
  a process rule.
- Fix: None

### 4je Everything is for the agent, in the repo (rule, partial)

- Evidence: tools/build-agents.test.mjs (agent files list their tools)
- Evidence: packages/runner/tests/runner.test.ts (runner path)
- Gap: No check ties a pack tool mention to a tool in the agent file.
- Fix: check-org: tools named in packs must exist in agent tools

### 4jf Permanent GPU storage approved (fact, n/a)

- Evidence: none
- Gap: Spend approval for a finished item.
- Fix: None

### 4jg The master web guide binds the agent (rule, partial)

- Evidence: packages/site-workspace/tests/allowlist.test.ts (18 named packages:
  no GSAP, Barba, Taxi, OGL, Howler, Spline)
- Evidence: skills/web-developer/checklists/master-guide.md (rules)
- Gap: Pure black or white, preloader past LCP and cursor on touch have no
  check.
- Fix: site_check: pure black/white, preloader and cursor checks

### 4jh Copy, light, wayfinding, media join guide (rule, partial)

- Evidence: packages/site-check/src/never.ts (KEYBOARD_IDS: focus-trap)
- Evidence: skills/web-developer/checklists/master-guide-3.md (rules)
- Gap: Focus trap and reduced motion are checked; "Learn more" copy, glass edges
  and looping-video controls are not.
- Fix: copy-lint: ban "Learn more" and "Click here"

### 4ji Four fixes to the web agent (rule, partial)

- Evidence: packages/site-workspace/src/service.ts (act "import")
- Evidence: packages/site-check/src/frames.ts (scroll films)
- Evidence: skills/web-developer/library/bar/showcase-study.md (study set)
- Gap: The import act and films exist; "premium needs three rounds" and the
  weekend/agency-scale grade are not in any record or test.
- Fix: Add rounds and grade; refuse premium under 3

### 4jj Always the latest models (rule, enforced)

- Evidence: packages/marketing/src/marketing/services/make-routes.ts (people:
  gemini-nano-banana-3)
- Evidence:
  packages/marketing/tests/marketing/services/site-imagery-route.test.ts ("sends
  people to google")
- Gap: Routes are pinned by test; a newer provider model is not detected.
- Fix: None

### 4jk Website pictures on best current models (superseded, n/a)

- Evidence: none
- Gap: Route superseded by 4jw: "website pictures use Nano Banana 3, not GPT
  Image 2.6". Midjourney drop stands (no route).
- Fix: None

### 4jl Hand-over to other account; site first (fact, n/a)

- Evidence: none
- Gap: One-off hand-over.
- Fix: None

### 4jm Picture budget for site-v3: 25 (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4kt: "the lead holds it to 5 USD for this site".
- Fix: None

### 4jn Website designer manual joins web packs (rule, text only)

- Evidence: skills/web-developer/checklists/master-guide-3.md (folded in)
- Gap: No check that every manual rule is in a pack; the manual is private.
- Fix: Coverage table, rule to pack line, checked by a test

### 4jo Owner approves site-v3 picture plan (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4kq: "The creative director ... not the owner, approves the
  concept, the pictures and their edits".
- Fix: None

### 4jp Owner approves site-v3 concept first (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4kq (same line).
- Fix: None

### 4jq The client's website journey (rule, partial)

- Evidence: tools/website-flow.test.mjs (steps need the one before)
- Evidence: org/lifecycle/production.json (website-concept to launch)
- Evidence: packages/signup/src/gate.ts (unpaid work waits)
- Evidence: packages/site-deploy/src/form.ts (host details)
- Gap: No theme-picture or layout-picture step, no "ask everything" step, and no
  payment-before-build need on website-build.
- Fix: Add theme, layout and payment needs to the website lifecycle

### 4jr Website options as AI picture mockups (rule, text only)

- Evidence: none
- Gap: No theme or layout artifact exists. Model choice clashes with 4jw.
- Fix: Same fix as 4jq

### 4js site-v3 concept approved, with 3D now (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4ks: "no more work on the current site-v3 look".
- Fix: None

### 4jt Add the missing video tools (fact, n/a)

- Evidence: packages/edit/src/deinterlace.ts (built)
- Evidence: packages/edit/src/dead-air.ts (built)
- Gap: Build approval; built (also audiogram, smart-cut, sphere).
- Fix: None

### 4ju Build three ideas, second repo vetting (fact, n/a)

- Evidence: docs/briefs/w-shot-recipes.md (brief)
- Gap: Build approval; delivery not audited here.
- Fix: None

### 4jv Build three sound ideas, third vetting (fact, n/a)

- Evidence: docs/briefs/w-sound-packs.md (brief)
- Gap: Build approval; delivery not audited here.
- Fix: None

### 4jw Concept art from a picture model first (rule, conflict)

- Evidence: packages/marketing/src/marketing/services/make-routes.ts
  (site-imagery row)
- Evidence:
  packages/marketing/tests/marketing/services/site-imagery-route.test.ts ("sends
  site imagery to openai")
- Gap: 4jw: "website pictures use Nano Banana 3, not GPT Image 2.6". Route:
  site-imagery is "gpt-image-2.6-sunburst" and a test pins it.
- Fix: Change the row to Nano Banana 3; update the test

### 4jx Blender builds scene, picture model renders (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4kp: "pictures are made from it directly, with no Blender
  layout first".
- Fix: None

### 4jy Four concepts approved; plans checked (rule, partial)

- Evidence: tools/check-picture-plan.mjs (sizes, negatives, text in art)
- Evidence: tools/check-picture-plan.test.mjs (checker tests)
- Gap: The checker is enforced when run; nothing makes a plan pass it or the
  generation specialist review before an owner or paid call.
- Fix: Make the media_make route call the plan check first

### 4jz Know the business before any work (rule, partial)

- Evidence: tools/lib/business-read.mjs (role SKILL.md must link the read)
- Evidence: tools/validate-pack.test.mjs ("business-read: a role pack without
  the link fails")
- Gap: Only the link is checked; "no business read, no work" is not a gate.
- Fix: Need a signed business-read before any production artifact

### 4ka Agents give the creative view, not lead (rule, text only)

- Evidence: none
- Gap: A lead behaviour; nothing records or checks who ranked.
- Fix: Step record field: recommended by (agent id)

### 4kb Route pictures after the review (fact, n/a)

- Evidence: none
- Gap: Spend approval for a finished item.
- Fix: None

### 4kc Creative director judges with Gemini top (rule, partial)

- Evidence: packages/media-gen/src/gemini-review.ts (GEMINI_REVIEW_MODEL)
- Evidence: tools/gemini-review.mjs (verbatim answer and real cost)
- Evidence: tools/gemini-review.test.mjs ("reviewFile ends with model, tokens
  and cost")
- Gap: The tool is tested; nothing forces a picture or route judgement through
  it.
- Fix: Step record: a judgement needs a gemini-review file

### 4kd R1 goes to the Blender build (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4kp and 4ko: R1 is the base; "no Blender layout first".
- Fix: None

### 4ke Website orders use the whole team (rule, partial)

- Evidence: tools/website-flow.test.mjs ("every website artifact names a
  producer and a sign-off"; "review roles follow the brief")
- Evidence: org/step-record.json (record fields)
- Evidence: org/services.json (website service)
- Gap: The flow is checked; nothing refuses website work done outside it, which
  is how our own site skipped it.
- Fix: The lead flow tool refuses a website job with no job folder

### 4kf Work moves in loops until all agree (rule, enforced)

- Evidence: packages/engine/src/marketing/points.ts (RETURNS_TO_SIGNER = 2)
- Evidence: packages/engine/tests/marketing/points.test.ts (points rules)
- Evidence: tools/website-flow.test.mjs ("a step with an open blocking point
  cannot be done"; "after two returns the signer ...")
- Gap: Enforced in the engine and in the tool; the lab check is not wired into a
  live order.
- Fix: None

### 4kg Everything built is tested live (rule, text only)

- Evidence: CLAUDE.md (Everyone: live scenario rule)
- Evidence: lab/website-flow/README.md (a filed live run)
- Gap: Nothing fails when a unit lands with no filed live run.
- Fix: Check: each landed-* test names a lab/ run file that exists

### 4kh One shared order file every agent reads (rule, partial)

- Evidence: org/order-file.json (sections)
- Evidence: tools/lib/step-loop.mjs (orderFileVersion required)
- Evidence: packages/contract/src/marketing-product-job.ts (orderFileVersion)
- Gap: A record without the version cannot be done; nothing stops a step
  starting without the file.
- Fix: Engine: refuse a step start with no order file version

### 4ki Every client and job has its own folder (rule, enforced)

- Evidence: packages/host-file/tests/folders.test.ts (tree and root escape)
- Evidence: packages/host-pg/tests/folders.test.ts (same tree in Postgres)
- Evidence: packages/contract/src/marketing-product-job.ts (jobNumber)
- Evidence: packages/signup/tests/folder.test.ts (sign-up folder)
- Gap: Folders and numbers are enforced; our own site has no job folder yet
  (client zero not built).
- Fix: Open MubinFlow as client zero (docs/briefs/w-client-zero.md)

### 4kj Site-v3 copy changes approved (fact, n/a)

- Evidence: none
- Gap: Approval of finished copy.
- Fix: None

### 4kk Hero pictures for R1 approved (fact, n/a)

- Evidence: none
- Gap: Spend approval for a finished item.
- Fix: None

### 4kl Contact form, own legal pages, "smart" (rule, conflict)

- Evidence: site-v2/src/content/en.js (line 84)
- Evidence: site-v2/src/content/ar.js (line 82)
- Evidence: site-v2/scripts/render.mjs (writes the home pages only)
- Gap: 4kl: "Site copy avoids the word AI and its Arabic" and "Every link on the
  page leads to a built page". site-v2 en.js:84 reads "Does the AI publish my
  marketing without me?"; footer links /contact/ and no such page is built.
- Fix: copy-lint "AI" rule; build the pages; link-target test

### 4km Redo hero pictures with product screens (rule, enforced)

- Evidence: tools/gemini-review.test.mjs ("a not-premium verdict, or none,
  returns the work")
- Evidence: tools/gemini-review.mjs (premiumVerdict)
- Gap: Enforced inside the review tool only; no flow calls it.
- Fix: Step record: picture steps need a premium verdict

### 4kn The owner's own Gemini heroes are the bar (superseded, n/a)

- Evidence: none
- Gap: Narrowed by 4ku: "the owner's pictures are only a bar for finish in the
  ranking, never a style to copy".
- Fix: None

### 4ko The owner's R1 picture is the base (superseded, n/a)

- Evidence: none
- Gap: Superseded by 4ku: five new concepts, R1 ranked as a benchmark only.
- Fix: None

### 4kp Concept, prompt, picture, then design (rule, text only)

- Evidence:
  skills/generation-specialist/playbooks/product-and-place-fidelity.md
  (scattered lines)
- Gap: No step order in org/ or the flow (w-visual-flow is unmerged); live text
  in code is not checked.
- Fix: Add the step order to the website lifecycle and test it

### 4kq The creative director approves; animation (rule, partial)

- Evidence: tools/website-flow.test.mjs ("review roles follow the brief":
  website-visuals reviewed by creative-director)
- Gap: No animation-concept step exists; nothing stops the owner or client
  approving pictures in the creative director's place.
- Fix: Add website-motion artifact; sign-off by creative-director

### 4kr Google prepay 10 USD; ElevenLabs Starter (fact, n/a)

- Evidence: none
- Gap: Spend record.
- Fix: None

### 4ks The current site-v3 design is retired (fact, n/a)

- Evidence: none
- Gap: One-off instruction; site-v3 is not in the tree.
- Fix: None

### 4kt As many pictures as the site needs (superseded, n/a)

- Evidence: none
- Gap: Amended by 4ku: "First, five distinct concepts ... Only then is the rest
  planned".
- Fix: None

### 4ku Five concepts, five pictures, then the set (rule, missing)

- Evidence: lab/landing-concepts/CONCEPTS.md (one manual run)
- Gap: No artifact, tool or test for five concepts, pictures, ranking and later
  set (w-visual-flow is unmerged).
- Fix: Add concept-pictures artifact; refuse under five

### 4kv Client concept pictures carry watermark (rule, missing)

- Evidence: none
- Gap: No visible mark, invisible mark, tile viewer or expiring link in the
  tree; media-gen hits are vendor marks.
- Fix: Add a preview maker (visible + hidden mark) with tests

### 4kw Search work adds AEO, AIO and SXO (rule, partial)

- Evidence: skills/seo-specialist/playbooks/competitive-gap-analysis.md
  (mentions AEO)
- Evidence: packages/ai-visibility (GEO measurement)
- Gap: SXO and AIO are absent from skills/seo-specialist/SKILL.md; no
  deliverable sections or checks (w-search-strands unmerged).
- Fix: Merge w-search-strands; validate-pack: five strand headings

### 4kx No more pictures until fault is fixed (rule, missing)

- Evidence: none
- Gap: No fit gate, three product-led concepts for software, binding
  creative-director feedback or distinctness check in code.
- Fix: Add a concept fit gate to the flow; test it refuses a misfit

### 4ky Our own site goes through our chain (rule, partial)

- Evidence: org/lifecycle/production.json (website-concept needs brief, brand
  and direction)
- Evidence: tools/website-flow.test.mjs ("the steps force the order")
- Gap: The chain is in the lifecycle for clients; MubinFlow has no client-zero
  job, so our own concepts ran outside it.
- Fix: Build client zero and refuse concepts without a job

### 4kz Concepts approved before any generation (rule, missing)

- Evidence: none
- Gap: No refusal of a generation step with fewer than five approved concepts
  (w-visual-flow unmerged).
- Fix: Add the five-approved gate to the flow and a test

### 4la Every paid call is recorded (rule, missing)

- Evidence: docs/briefs/w-usage-ledger.md (brief, not built)
- Gap: tools/lib/usage.mjs does not exist; spend is logged by hand in SPEND.md
  files.
- Fix: Build the metered gateway; refuse calls with no job

### 4lb Rejected concepts feed the learning loop (rule, partial)

- Evidence: tools/lessons-export.mjs (approved agency lessons only)
- Evidence: tools/lessons-export.test.mjs ("client scope and client ids never
  appear")
- Evidence: packages/contract/src/marketing-lesson.ts (lesson record)
- Gap: Client scope is kept apart on export; nothing files a rejected concept as
  a lesson candidate or shows lessons to the writer.
- Fix: Rejected concept to lesson candidate, with a test

