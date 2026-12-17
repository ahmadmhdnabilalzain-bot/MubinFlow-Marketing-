# Ledger enforcement 1a to 4ck: detail 2 of 4

Entries 4i to 4an. Summary and counts
are in `ledger-enforcement-1a-4ck.md`.

### 4i. The right output for each platform
rule, partial
Evidence:
- packages/engine/src/marketing/right-size.ts
- packages/engine/tests/marketing/right-size.test.ts
- packages/contract/src/marketing-product-media.ts
- packages/contract/tests/marketing-product-media.test.ts
Gap and fix: A job above the supplied right size is refused, but
marketingRightSize has no caller: the agent supplies rightSize. Compute it in
toolhost-render-ledger and test the mismatch.

### 4j. Charging, VAT and the pilot
rule, enforced
Evidence:
- packages/marketing/tests/marketing/services/billing-claim.test.ts
- packages/engine/tests/marketing/billing-rules.test.ts
- apps/web/tests/priced-no-vat.test.tsx
Note: The 'budget does not carry over' words in the terms are not checked.

### 4k. Buy at cost, and two attempts at most
rule, enforced (proof P1)
Evidence:
- packages/engine/src/marketing/attempts.ts
- packages/engine/tests/marketing/attempts.test.ts
- packages/engine/tests/marketing/funding.test.ts
- packages/engine/tests/marketing/generation-rule.test.ts
- packages/marketing/src/marketing/services/meter-ledger.ts

### 4l. A scheduling platform where needed
rule, partial
Evidence:
- packages/contract/src/marketing-product-connection.ts
- skills/zernio/SKILL.md
Gap and fix: The connection record allows wayIn scheduling-platform, but no
adapter package exists and 'never for boosting' is untested. Build the adapter
or record that 4az made it a stopgap.

### 4m. The client's own keys
rule, enforced
Evidence:
- packages/contract/src/marketing-product-connection.ts
- packages/marketing/tests/marketing/secrets.test.ts
- packages/marketing/tests/marketing/secrets-never.test.ts
- packages/contract/tests/marketing-product-connection.test.ts

### 4n. Full access on each platform
rule, partial
Evidence:
- packages/connect-meta/tests/ads-hard.test.ts
- packages/connect-google/tests/gads-build.test.ts
- packages/connect-linkedin/tests/ads-read.test.ts
- packages/connect-tiktok/tests/ads-read.test.ts
- packages/contract/tests/marketing-tools.test.ts
Gap and fix: Campaign building exists for Meta and Google. LinkedIn, TikTok
and Snapchat have read-only ads tests. Add write adapters or state the limit.

### 4o. Everything an agency needs from a client
rule, partial
Evidence:
- packages/contract/tests/marketing-art-access-checklist.test.ts
- apps/web/src/app/client/setup/page.tsx
Gap and fix: No test ties the set-up screen to the checklist lines: compare
the screen's items with the template in a test.

### 4p. Who handles comments and replies
rule, enforced
Evidence:
- packages/engine/tests/marketing/release-rules.test.ts
- packages/contract/src/marketing-product-client.ts
- packages/pilot/src/seed.ts

### 4q. Competitor study and monthly watch
rule, partial
Evidence:
- packages/contract/tests/marketing-art-competitor-watch.test.ts
- org/lifecycle/strategy.json
Gap and fix: The document, its cadence and readers are enforced. 'Public
sources only, contacts no one' is text: see 4aw.

### 4r. No one will review the Arabic
rule, enforced
Evidence:
- packages/engine/tests/marketing/arabic-ready.test.ts
- packages/engine/tests/marketing/release-rules.test.ts
- packages/arabic-check/tests/check.test.ts
- packages/contract/src/marketing-product-client.ts

### 4s. What the media agents must master
rule, partial
Evidence:
- packages/contract/tests/marketing-taste-score-sheet.test.ts
- tools/lib/evals.mjs
- protocol/operating-protocol.md
Gap and fix: Score sheet is tested; packs need 8 scenarios, not the ten worked
decisions asked. Raise MIN_SCENARIOS or add a ten-decision check for the media
packs.

### 4t. Applied, and better than the best
rule, text only
Evidence:
- docs/standards/quality-bar.md
- packages/eval-run/package.json
Gap and fix: No check fails if a pack was never run or graded. Add
tools/check-assessed.mjs: a dated graded run per pack.

### 4u. A way to watch and to listen
rule, enforced
Evidence:
- packages/engine/src/marketing/viewer-hold.ts
- packages/viewer-av/tests/detail.test.ts
- packages/engine/tests/marketing/release-rules.test.ts
- packages/marketing/tests/marketing/services/hv-review-viewer.test.ts

### 4v. A preview of every approved piece
rule, partial
Evidence:
- packages/contract/tests/marketing-product-kept.test.ts
- packages/media-gen/tests/retain.test.ts
- packages/contract/tests/marketing-product-ids.test.ts
Gap and fix: Retention days and kept copies are tested. The library screen by
month, platform and kind is absent: no 'library' in apps/web/src.

### 4w. An Arabic expert among the agents
rule, enforced
Evidence:
- packages/engine/src/marketing/reviewers-when.ts
- packages/engine/tests/marketing/reviewers-when.test.ts
- packages/engine/tests/marketing/arabic-review.test.ts
- org/org.json

### 4x. The media creator blueprint
rule, partial
Evidence:
- packages/contract/src/marketing-art-review-decision-release.ts
- packages/contract/tests/marketing-art-review-decision.test.ts
Gap and fix: Pass marks 85 and 90 and the critical failures are in the schema.
The six practical tests are process only: record each as a dated run file and
check it.

### 4y. Which approvals a standing release waives
rule, conflict
Evidence:
- tools/waived.test.mjs
- org/lifecycle/production.json
Gap and fix: Ledger: 'a video deliverable needs the client's approval every
time'. Data: video-deliverable is clientApproval unless-standing and waivedBy
released-content-calendar. Set it to always, or log the owner's answer.

### 4z. Charging, as the first billing review settled
rule, enforced
Evidence:
- packages/marketing/tests/marketing/services/billing-claim.test.ts
- packages/engine/tests/marketing/billing-rules.test.ts
- packages/contract/tests/marketing-product-billing.test.ts

### 4aa. Rules the second round of reviews settled
rule, enforced
Evidence:
- packages/engine/tests/marketing/plan-triggers.test.ts
- packages/engine/tests/marketing/no-plan.test.ts
- packages/engine/tests/marketing/regulated.test.ts
- packages/engine/tests/marketing/arabic-round3.test.ts
- packages/engine/tests/marketing/carry-out.test.ts

### 4ab. Publishable by the leader of the category
superseded, n/a
Superseded by 4ad: "This replaces "the leader of the category" in 4ab with the
wider and harder form."

### 4ac. A full toolbox for making video
superseded, n/a
Superseded by 4ae: "the rule of 4ab and 4ac is withdrawn where it says a
product must come from real or photoreal picture material"
Evidence:
- skills/motion-design/SKILL.md

### 4ad. The studio inside the product, and top five
rule, partial
Evidence:
- packages/site-workspace/tests/allowlist.test.ts
- tools/check-external-skills.test.mjs
- packages/studio/tests/families.test.ts
Gap and fix: Pinned installs and the studio library are tested. 'Top five of
the field' is judged only by people: require a comparison record naming five
references in the review decision.

### 4ae. The craft of the render itself
rule, partial
Evidence:
- packages/studio/tests/core/settle.test.ts
- packages/studio/tests/families/finish/optics.test.ts
- packages/studio/tests/families/finish/grade.test.ts
- packages/edit/tests/blender.test.ts
Gap and fix: Components are tested one by one. Nothing fails when a finished
piece lacks depth or motion blur: that waits for the viewer.

### 4af. Repository public for the whole build
rule, text only
Evidence:
- CLAUDE.md
Gap and fix: Same fix as 3c: a public-safety scan in check:a.

### 4ag. A new lead, and standing rules restated
rule, text only
Evidence:
- CLAUDE.md
Gap and fix: Lead behaviour (frames looked at, 'not judged'). Viewer holds
cover the product side (4u).

### 4ah. The lead's calls on taking over
rule, partial
Evidence:
- tools/gen-studio.test.mjs
- package.json
- tools/build-agents.test.mjs
Gap and fix: The generated studio catalogue is checked (gen:chks). Family
folders, order of work and the no-PR line are process; the no-PR line is
replaced by 4bb.

### 4ai. Text over a picture: the plate is withdrawn
rule, partial
Evidence:
- packages/studio/tests/contrast.test.ts
- packages/studio/tests/layout-check.test.ts
- packages/studio/src/components/lowerthird.ts
- packages/studio/src/components/textmask.ts
Gap and fix: A contrast floor is measured. Components still lay a plate
(lowerthird panel, textmask plateOpacity) and nothing fails: add a catalogue
test that bans plate props over pictures.

### 4aj. The agents hold the skills; module proves it
rule, partial
Evidence:
- packages/runner/tests/packs.test.ts
- org/external-skills.json
- tools/check-external-skills.mjs
- packages/marketing/tests/marketing/audit-tamper.test.ts
Gap and fix: Skills come in by data and the run is audited. 'The lead touches
none of it' is text: stamp hand edits in the run record.

### 4ak. Shared skills read; scene route; GSAP
rule, enforced
Evidence:
- tools/check-external-skills.mjs
- tools/check-external-skills.test.mjs
- org/external-deny.json
- packages/site-workspace/tests/allowlist.test.ts

### 4al. The path of one piece through the module
rule, enforced
Evidence:
- packages/engine/tests/marketing/piece-triggers.test.ts
- packages/engine/tests/marketing/conditions.test.ts
- packages/contract/tests/marketing-tools.test.ts
- packages/engine/tests/marketing/chain.test.ts

### 4am. The media maker runs on Fable 5.2
superseded, n/a
Superseded by 4hg: "Opus: the managing director and the agents that write the
final generation prompt; every other agent Sonnet."
Evidence:
- org/runtime.json
Note: runtime.json now holds claude-opus-5-5 for graphic-designer. 4hg lists
Opus only for the MD and prompt writers: check it.

### 4an. The first run: expert decides, one week
fact, n/a
Note: One-off run direction.
