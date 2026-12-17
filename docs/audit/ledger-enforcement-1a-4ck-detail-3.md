# Ledger enforcement 1a to 4ck: detail 3 of 4

Entries 4ao to 4bu. Summary and counts
are in `ledger-enforcement-1a-4ck.md`.

### 4ao. Speed, and content that earns attention
rule, enforced
Evidence:
- packages/contract/tests/marketing-attention-case.test.ts
- packages/marketing/tests/marketing/services/hv-attention-hold.test.ts
- packages/engine/tests/marketing/release-rules.test.ts

### 4ap. Stronger than any agency in Dubai
rule, enforced
Evidence:
- packages/contract/tests/marketing-attention-case.test.ts
- packages/marketing/tests/marketing/services/hv-review-viewer.test.ts
- org/lifecycle/strategy.json

### 4aq. No outside workflow tool in the product
rule, text only
Evidence:
- docs/plan/stronger-than-any-agency.md
Gap and fix: Nothing fails if n8n or a like tool is added: add a deny list of
workflow tools to a package.json check.

### 4ar. Model for made media chosen on quality
rule, partial
Evidence:
- packages/media-gen/tests/settings.test.ts
- packages/contract/tests/marketing-product-media.test.ts
- packages/reader-panel/tests/blind.test.ts
Gap and fix: Model as a setting and the call record are tested. The blind test
'on a schedule' has no check: record a dated test per kind.

### 4as. The bar for film is a studio's trailer
rule, partial
Evidence:
- packages/engine/src/marketing/flags-routes.ts
- packages/engine/tests/marketing/flags.test.ts
- packages/contract/src/marketing-art-disclosure-record.ts
Gap and fix: A real person generated is flagged. Known characters and studio
property are not blocked: add a prompt guard in media-gen.

### 4at. The whole agency recommends before content
rule, enforced
Evidence:
- packages/contract/tests/marketing-assessments.test.ts
- packages/marketing/tests/marketing/services/as1-recommendation.test.ts
- org/lifecycle/onboarding.json

### 4au. Film is edited, not only generated
rule, enforced
Evidence:
- packages/edit/tests/film.test.ts
- packages/edit/tests/refuse-route.test.ts
- packages/edit/tests/time-tools.test.ts

### 4av. More agents; editing software of first rank
superseded, n/a
Superseded by 4bv: "Resolve Studio and Adobe are not bought; free Resolve
stays in reserve"
Evidence:
- org/org.json
Note: The six agents are in the roster. The software line moved.

### 4aw. A client's papers; a study of rivals
rule, partial
Evidence:
- packages/intake-reader/tests/read.test.ts
- packages/marketing/tests/marketing/services/intake-licence.test.ts
- packages/ig-study/tests/study-limit.test.ts
Gap and fix: Papers and licences are read. 'No tool that breaks a platform's
terms' is text: add a deny test for platform scrapers.

### 4ax. Rivals: five leaders in the city
rule, enforced
Evidence:
- packages/marketing/tests/marketing/services/coverage.test.ts
- packages/marketing/tests/marketing/services/p1-leaders.test.ts
- packages/road/tests/leaders.test.ts
Note: The line about the client confirming the five is withdrawn by 4az.

### 4ay. Film judged by watching and hearing it
rule, enforced
Evidence:
- packages/viewer-av/tests/detail.test.ts
- packages/contract/tests/marketing-art-review-decision-viewer.test.ts
- packages/marketing/tests/marketing/services/hv-review-viewer.test.ts

### 4az. Client's part is set-up only; full control
rule, conflict
Evidence:
- apps/web/src/app/client/questions/page.tsx
- packages/contract/src/marketing-art-client-brief.ts
Gap and fix: Ledger: 'The client's whole part is the one-time set-up'. Code: a
'Questions for me' page and brief section 13 ask free-text questions. Remove
them or record the owner's leave.

### 4ba. Rival study is ours; a library by field
rule, partial
Evidence:
- packages/marketing/src/marketing/services/toolhost-recommend.ts
- packages/marketing/tests/marketing/services/as1-host.test.ts
- apps/web/tests/client.test.ts
- packages/field-library/tests/library.test.ts
Gap and fix: Rival names are masked in the app and offers are checked in the
recommendation only. Copy and calendar posts are not checked: wire EM
preflight-offers.ts (no caller today) into artifact_submit.

### 4bb. The repository is the lead's to set up
rule, partial
Evidence:
- .github/workflows/check.yml
Gap and fix: CI runs on every pull request. The 'no client names, figures or
secrets' half is text only (see 3c).

### 4bc. A field is a speciality and a grade
rule, partial
Evidence:
- tools/rivals.test.mjs
- tools/lib/rivals.mjs
- packages/field-library/tests/library.test.ts
Gap and fix: Five accounts per leaf are checked. 'Never a sector' is not: add
a test that no category id is a bare sector.

### 4bd. Six phases, a proof at each, best tools
rule, partial
Evidence:
- docs/plan/phases.md
- packages/media-gen/tests/higgsfield.test.ts
- packages/marketing/tests/marketing/services/mk-first-shot.test.ts
Gap and fix: Parts are built and tested. Whether each phase proof exists lives
only in HANDOVER.md: add a phase-proof record check.

### 4be. The lead's calls on 4bd
rule, enforced
Evidence:
- packages/contract/tests/marketing-targets.test.ts
- packages/engine/tests/marketing/silence.test.ts
- packages/engine/tests/marketing/regulated.test.ts
Note: Resolve, Apify and 'highest model' lines were replaced by 4bv, 4bu and
4hg.

### 4bf. Eight specialists; path of a generated film
rule, enforced
Evidence:
- packages/engine/src/marketing/generation-rule.ts
- packages/engine/tests/marketing/generation-rule.test.ts
- org/lifecycle/production.json
- org/org.json

### 4bg. What the connections found, and what follows
fact, n/a
Note: Findings of 2026-12-06.

### 4bh. The price, what a client sees, interfaces
rule, partial (proof P2, P4)
Evidence:
- packages/engine/tests/marketing/proposal.test.ts
- packages/contract/tests/marketing-product-ids.test.ts
- packages/contract/tests/marketing-hidden-names.test.ts
- packages/marketing/src/marketing/services/toolhost-prices.ts
Gap and fix: Multiplier five and hidden names hold for client documents. The
name check runs only in toolhost-prices: screens and invoices in apps/web are
unchecked, and marketingProposalPrice has no caller.

### 4bi. Search work is priced apart
rule, enforced
Evidence:
- packages/contract/src/marketing-product-records.ts
- packages/contract/tests/marketing-product-services.test.ts
- packages/contract/tests/marketing-product-service-order.test.ts

### 4bj. The example client, and no waiting for keys
rule, text only
Evidence:
- HANDOVER.md
Gap and fix: Process. The client-name half needs the scan in 3c.

### 4bk. Build to the end without stopping
rule, text only
Evidence:
- HANDOVER.md
Gap and fix: Process; nothing in code can fail.

### 4bl. Phase 1 is not accepted as it stands
rule, enforced (proof P3)
Evidence:
- packages/marketing/tests/marketing/services/coverage.test.ts
- packages/marketing/tests/marketing/services/survey.test.ts
- packages/marketing/src/marketing/services/toolhost-five.ts
- packages/marketing/src/marketing/services/survey-accounts.ts
Note: Holds inside artifact_submit (the coded flow) only. A hand-written brief
that skips the tool host skips these checks.

### 4bm. Arabic content only on one of two grounds
rule, missing
Evidence:
- packages/contract/src/marketing-product-client.ts
Gap and fix: No 'Consider Arabic' box, no ground record and no English-only
rule. packages/package-plan/src/plan.ts alternates en and ar for every
package. Add the setting, the ground and a refusal.

### 4bn. The client never sees how work was made
rule, partial
Evidence:
- packages/marketing/src/marketing/services/toolhost-prices.ts
- packages/contract/tests/marketing-hidden-names.test.ts
Gap and fix: Model, provider and tool names are refused in client documents.
'How many agents', cost and machine time are not, and screens are unchecked.
Add a words list and test the app screens.

### 4bo. Every option carries its total price
rule, conflict
Evidence:
- packages/contract/src/marketing-art-agency-recommendation.ts
- packages/contract/tests/marketing-assessments.test.ts
Gap and fix: Ledger 4bo replaces 'prices to follow' and says a proposal with
no total is not shown. The schema still allows pricesToFollow: true and tests
it. Remove the literal.

### 4bp. The client is not asked what can be found
rule, missing
Evidence:
- packages/engine/src/marketing/brief-routes.ts
- apps/web/src/app/client/questions/page.tsx
Gap and fix: No host check refuses a question whose answer was read. The brief
still routes name, licence, address and phone as set-up fields. Add the
refusal in brief-standing and test it.

### 4bq. The five questions a client is asked
rule, missing
Evidence:
- packages/contract/src/marketing-product-client.ts
- packages/engine/src/marketing/brief-routes.ts
Gap and fix: Settings hold replies, arabicCheck and silence only. The offers,
WhatsApp or platform, emirate or UAE, messages and comments choices do not
exist. BRIEF_ONE_QUESTION is still asked.

### 4br. The five are tick boxes
rule, conflict
Evidence:
- packages/engine/tests/marketing/brief-routes.test.ts
- packages/contract/src/marketing-art-client-brief.ts
- apps/web/src/app/client/questions/page.tsx
Gap and fix: Ledger: 'no questions document is made for a client'. Code: brief
section 13 and the 'Questions for me' page. Remove, or log leave.

### 4bs. Monthly terms, sign-up, the app's place
rule, partial
Evidence:
- packages/engine/tests/marketing/billing-rules.test.ts
- packages/signup/tests/proof.test.ts
- apps/web/tests/e2e/signup.test.ts
Gap and fix: Monthly renewal reminder and the email code are tested. A mobile
number is not collected and 'design follows MubinFlow' is text.

### 4bt. Keys for media providers, and no test spend
rule, partial
Evidence:
- packages/marketing/tests/marketing/secrets-never.test.ts
- packages/media-gen/tests/route-guard.test.ts
Gap and fix: Keys never log. 'No test spend' is text: refuse a paid job with
no client brief id and test it.

### 4bu. Apify dropped; rivals through Firecrawl
rule, partial
Evidence:
- packages/public-provider/tests/provider.test.ts
- packages/public-provider/src/endpoints.ts
Gap and fix: Apify is gone and ScrapeCreators is tested. Nothing blocks its
return: add Apify to a dependency deny check.
