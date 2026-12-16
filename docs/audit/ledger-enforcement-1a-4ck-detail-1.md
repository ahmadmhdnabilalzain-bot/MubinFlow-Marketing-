# Ledger enforcement 1a to 4ck: detail 1 of 4

Entries 1a to 4h. Summary and counts
are in `ledger-enforcement-1a-4ck.md`.

### 1a. Session and repository rules
rule, text only
Evidence:
- CLAUDE.md
Gap and fix: tools/check-briefs.mjs: fail a brief with no ROLE: WORKER line,
branch or report target; add to check:a. Rule 6 (20 sessions) has moved on:
4bd, 4bz, 4dj, 4fn.

### 1b. Direction for the module
rule, partial
Evidence:
- org/org.json
- org/lifecycle/onboarding.json
- tools/check-org.mjs
- tools/lifecycle.test.mjs
- tools/validate-pack.mjs
Gap and fix: Roster, hand-offs and flow are checked. 'Equal to a senior
expert' is judged only by hand-run evals: add a graded-eval floor
(packages/eval-run) to check:all.

### 3a. Repository was empty; main created
fact, n/a

### 3b. Roster of 17 agents
superseded, n/a
Superseded by 4bf: "Eight new agents, twenty-six in all"
Evidence:
- org/org.json
- tools/check-org.test.mjs
Note: Count replaced. Placements still stand and check-org keeps reportsTo and
manages in step.

### 3c. Public repository rules applied here
rule, text only
Evidence:
- CLAUDE.md
Gap and fix: tools/check-public.mjs in check:a: scan tracked files for key
patterns and a hashed list of client names.

### 3d. No pull requests
superseded, n/a
Superseded by 4bb: "This replaces the earlier rule that a pull request waits
for the owner's word."
Evidence:
- .github/workflows/check.yml

### 3e. Knowledge packs are Agent Skills
rule, enforced
Evidence:
- tools/validate-pack.mjs
- tools/validate-pack.test.mjs
- tools/lib/frontmatter.mjs
- tools/lib/links.mjs
Note: One hole: validate-pack --all exits 0 when a pack named in
org/packs.json is absent (checked with a temporary root). Return 1 when
absent.length > 0 and add a test.

### 3f. Eight shared packs beside role packs
rule, partial
Evidence:
- org/packs.json
- tools/validate-pack.mjs
- tools/check-org.test.mjs
Gap and fix: A missing role pack fails check-org, but a missing shared pack
passes validate-pack --all (exit 0, ABSENT). Same fix as 3e. The count of
eight is long out of date.

### 3g. Every changeable fact carries its source
rule, partial
Evidence:
- tools/lib/sources.mjs
- tools/lib/citations.mjs
- tools/validate-pack.test.mjs
Gap and fix: Checked: source records are complete and every [S#] resolves. Not
checked: that a limit, price or law statement has a citation or a [judgment]
tag. Add a lint for numbers with no tag.

### 3h. Agents act within limits a person sets
rule, enforced
Evidence:
- org/release-policy/all.json
- tools/release.test.mjs
- packages/engine/tests/marketing/release-rules.test.ts
- packages/contract/tests/marketing-policy.test.ts

### 3i. Reference material, read only
superseded, n/a
Superseded by 4ak: "Their text is kept; a short note of our own says which
product tool stands for each command they name."
Evidence:
- tools/check-external-skills.mjs
- org/external-deny.json
Note: Reading rule stands for research; bringing skills in is now allowed
under a gate (see 4ak).

### 3j. Corrections after an independent check
rule, partial
Evidence:
- org/release-policy/
- tools/check-org.mjs
- docs/standards/knowledge-pack.md
Gap and fix: Release data per agent is checked. 'Acting alone' sections sit in
61 pack files but no check requires one: add it to tools/lib/structure.mjs.

### 3k. Rate limit: no helper agents
rule, text only
Evidence:
- docs/standards/knowledge-pack.md
- CLAUDE.md
Gap and fix: Session behaviour; nothing in the repo can fail. Keep as text.

### 3l. No line limit on a pack's source list
rule, enforced (proof P5)
Evidence:
- tools/check-lines.mjs
- tools/check-lines.test.mjs
- tools/lib/files.mjs

### 3m. One agency: hand-off rules after cross-check
rule, partial
Evidence:
- docs/standards/hand-offs.md
- packages/engine/tests/marketing/major.test.ts
- packages/engine/tests/marketing/kpi-tree.test.ts
- packages/contract/tests/marketing-envelope.test.ts
- tools/check-org.test.mjs
Gap and fix: Enforced: sign-off and review fields, major strategy, KPI tree.
Text only: the five defined words and 'one home for each fact'. Add a words
check for the five terms.

### 3n. Fixture clients carry cost assumptions
rule, text only
Evidence:
- docs/standards/fixture-clients.md
Gap and fix: No test reads the fixture table. Add a test that pack examples
use the figures in fixture-clients.md.

### 3o. A shallow pack is rewritten, not patched
fact, n/a

### 3p. Stage 2 design calls
rule, enforced
Evidence:
- package.json
- .github/workflows/check.yml
- tools/gen-org.test.mjs
- tools/gen-policy.test.mjs
- tools/build-agents.test.mjs
- packages/contract/tests/marketing-tools-check.test.ts

### 3q. Rulings while packs met the standard
rule, enforced
Evidence:
- org/release-policy/ppc-specialist.json
- org/release-policy/crm-email-specialist.json
- org/release-policy/web-developer.json
- packages/marketing/tests/marketing/services/p6-tools.test.ts
- packages/engine/tests/marketing/conditions.test.ts

### 3r. A schema is the test of an example
rule, enforced
Evidence:
- packages/contract/tests/marketing-example-map.test.ts
- tools/lib/examples.mjs
- tools/lib/patches.mjs
- tools/check-org.test.mjs

### 3s. What the reviews of stage 2 changed
fact, n/a
Evidence:
- packages/engine/tests/marketing/major.test.ts
Note: Record of fixes; each carries its own test.

### 3t. Released documents are read from templates
rule, enforced
Evidence:
- tools/lib/release-flag.mjs
- tools/release-flag.test.mjs

### 3u. Agents are given the shape of what they submit
rule, enforced
Evidence:
- tools/lib/build-shapes.mjs
- tools/build-agents.test.mjs
- package.json

### 3v. Stage 2 closed
rule, enforced
Evidence:
- tools/build-agents.test.mjs
- packages/contract/src/marketing-org.ts
- tools/lib/build-role.mjs

### 4a. Lead's reading: levels, person, review button
rule, enforced
Evidence:
- packages/engine/src/marketing/level.ts
- packages/engine/tests/marketing/level.test.ts
- packages/engine/tests/marketing/release-rules.test.ts
- packages/marketing/src/marketing/services/queue-list.ts

### 4b. Payment, platforms and route
rule, enforced
Evidence:
- packages/marketing/tests/marketing/card.test.ts
- packages/marketing/tests/marketing/secrets-never.test.ts
- packages/engine/tests/marketing/scope.test.ts
- packages/marketing/tests/marketing/capabilities-demo.test.ts
Note: One bullet was changed by 4d (platforms invoice the client).

### 4c. The content selection box
rule, partial
Evidence:
- packages/contract/src/marketing-product-ids.ts
- packages/engine/tests/marketing/scope.test.ts
- packages/contract/tests/marketing-product-media.test.ts
- packages/connect-linkedin/tests/publish.test.ts
Gap and fix: Twelve kinds, ticked-and-linked and customer-content permission
are checked. 'Shoppable needs a linked catalogue' appears nowhere in code: add
it to EM scope.ts with a test.

### 4d. Two budgets, and who invoices
rule, partial
Evidence:
- packages/contract/tests/marketing-product-billing.test.ts
- packages/engine/tests/marketing/round2.test.ts
- packages/engine/tests/marketing/proof-outward.test.ts
Gap and fix: Two budgets and the boosting cap are tested. 'The module never
holds boosting money' rests on absence: add a test that the payments port
refuses a charge for ad spend.

### 4e. Editing skills for the content agents
rule, partial
Evidence:
- skills/video-editing/SKILL.md
- org/packs.json
- agents/social-media-manager/agent.md
- tools/build-agents.test.mjs
Gap and fix: The pack exists and validates. Nothing fails if it is detached
from the four named agents: assert it in org/packs.json tests.

### 4f. Content pricing and providers
rule, enforced
Evidence:
- packages/engine/tests/marketing/attempts.test.ts
- packages/contract/tests/marketing-product-media.test.ts
- packages/marketing/tests/marketing/services/meter.test.ts
- packages/marketing/tests/marketing/secrets-never.test.ts
Note: Multiplier of two replaced (4g, 4bh). The rest stands.

### 4g. Boosting money and the margin
superseded, n/a
Superseded by 4bh: "The multiplier of three is replaced by five"
Evidence:
- packages/engine/tests/marketing/agency-margin.test.ts
Note: Margin reporting stands. Only the multiplier moved.

### 4h. What the client is shown to expect
rule, partial
Evidence:
- packages/engine/src/marketing/expectation.ts
- packages/engine/tests/marketing/expectation.test.ts
- packages/contract/tests/marketing-product-money.test.ts
Gap and fix: The pure rule is tested and stored, but no engine caller outside
tests and no apps/web screen shows it. Render it on the set-up page and test
that.
