# Ledger enforcement 1a to 4ck: detail 4 of 4

Entries 4bv to 4ck. Summary and counts
are in `ledger-enforcement-1a-4ck.md`.

### 4bv. Editing: Blender on rented machines
rule, partial
Evidence:
- packages/edit/tests/blender.test.ts
- packages/edit-remote/tests/remote.test.ts
- packages/media-studio/tests/shot-runpod.test.ts
Gap and fix: Engine paths are tested. 'One real test per film type, judged by
the viewer' is not recorded: add a per-type proof file check.

### 4bw. The lead builds nothing; workers do
rule, text only
Evidence:
- CLAUDE.md
Gap and fix: No .claude/settings.json exists. Add a PreToolUse hook that
blocks lead edits outside LEDGER, HANDOVER and briefs.

### 4bx. Each agent masters its step's platforms
rule, partial
Evidence:
- skills/higgsfield/SKILL.md
- skills/elevenlabs/SKILL.md
- skills/blender/SKILL.md
- org/packs.json
Gap and fix: The six packs exist and validate. Nothing ties a provider adapter
to a pack: test that each adapter has one.

### 4by. Every agent masters its job at the top
rule, partial
Evidence:
- tools/skill-matrix.test.mjs
- docs/standards/skill-matrix-app.md
Gap and fix: Matrix shape is tested. Whether the gaps closed is judged by
hand: link each row to an eval.

### 4bz. Up to 15 sub-sessions, checked every 5 min
superseded, n/a
Superseded by 4fn: "Opus writes exams 2 and 3; up to 20 sessions"
Evidence:
- CLAUDE.md

### 4ca. Each agent compared with a 20-year senior
fact, n/a
Evidence:
- docs/assessment/
Note: One-off assessment; results are filed.

### 4cb. The assessment may sit in the repository
fact, n/a
Evidence:
- docs/assessment/
Note: A permission, not a rule of work.

### 4cc. The minimum bar is a senior capability list
rule, partial
Evidence:
- docs/assessment/bars/
- tools/skill-matrix.test.mjs
Gap and fix: 28 bars for 31 agents: film-producer, logo-designer and
business-kit-designer have none. Add a test that every org agent has
docs/assessment/bars/<id>.md.

### 4cd. The lead writes to Higgsfield itself
fact, n/a
Evidence:
- skills/higgsfield/terms-and-ownership.md
Note: Email sent; later corrected by 4ck.

### 4ce. Build the Gulf Arabic reader as an agent
rule, enforced
Evidence:
- org/org.json
- org/release-policy/gulf-reader.json
- packages/engine/tests/marketing/arabic-ready.test.ts

### 4cf. ScrapeCreators key on the free tier
fact, n/a
Note: Key state. 'Free credits only on real work' is text.

### 4cg. The trial runs on the owner's own website
rule, text only
Evidence:
- packages/marketing/tests/marketing/services/lesson-loop.test.ts
Gap and fix: Corrections can be filed, but nothing stops client work before
the build ends. Add a run-start gate on an owner-site flag.

### 4ch. A costing agent; price is five times cost
rule, partial (proof P2)
Evidence:
- packages/engine/tests/marketing/proposal.test.ts
- packages/engine/src/marketing/proposal-price.ts
- packages/contract/tests/marketing-product-ids.test.ts
- skills/costing-analyst/SKILL.md
Gap and fix: Two price paths: marketingProposalPrice (5, tested, no caller)
and the plan multiplier setting (default 5). Wire one and add a test that both
agree.

### 4ci. Three content packages, by frequency
rule, partial
Evidence:
- packages/package-plan/tests/plan.test.ts
- packages/social-chain/tests/make.test.ts
- packages/contract/src/marketing-product-signup.ts
Gap and fix: 9, 17 and 30 posts are tested in package-plan. The product record
takes any tier text (text 1 to 40). Make tier an enum of three.

### 4cj. Paid services and commercial use
rule, text only
Evidence:
- skills/higgsfield/terms-and-ownership.md
- packages/media-gen/tests/route-guard.test.ts
Gap and fix: 'Not cleared for client work' is a rule with no gate. Add a
cleared flag per provider and refuse client jobs without it. Higgsfield is
cleared by 4ck.

### 4ck. Confirm the app can serve a global brand
fact, n/a
Evidence:
- docs/assessment/enterprise/
Note: Audit and rehearsal record.
