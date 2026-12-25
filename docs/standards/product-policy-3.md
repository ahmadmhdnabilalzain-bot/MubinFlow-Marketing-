# The product policy map, part 3

Part 3 of 8.

#### `pause-own-campaign`
Pause own campaign when a stop rule trips
Agent: ppc-specialist. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `optimise-bids-and-budgets`
Auto-optimise bids and budgets in limits
Agent: ppc-specialist. Kind: paid. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: budget-and-bid-limits.
Person: client.

#### `run-ab-tests-in-test-reserve`
Run A/B tests inside the test reserve
Agent: ppc-specialist. Kind: paid. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: budget-and-bid-limits.
Person: client.

#### `launch-or-unpause-campaign`
Launch or unpause a campaign
Agent: ppc-specialist. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: released-paid-plan.
Person: client.

#### `auto-create-ads-or-targeting`
Auto-created ads and auto-set targeting
Agent: ppc-specialist. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `change-above-ppc-limits`
Any change above the signed limits
Agent: ppc-specialist. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

### cro-specialist

#### `stop-own-running-test`
Stop own running test when a guardrail trips
Agent: cro-specialist. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `run-tests-in-test-programme`
Start and end tests of a test programme
Agent: cro-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: test-programme.
Person: client.

#### `launch-test-outside-programme`
Test launch or live page change outside a programme
Agent: cro-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `send-survey-or-message`
On-site survey; never to anyone who opted out
Agent: cro-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `change-claim-price-or-legal-wording`
Claim, price or legal wording change
Agent: cro-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `spend-extra-for-tests`
Extra spend for tests
Agent: cro-specialist. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `restart-stopped-test`
Start a stopped test again
Agent: cro-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `build-flows-and-segments-in-draft`
Build and test sequences and segments, score and route leads
Agent: cro-specialist. Kind: internal. In product: yes.
Cells: level 0 person, level 1 alone, level 2 alone.
Standing release: none.
Person: client.

#### `pause-own-sends`
Pause own live sends on any channel when a stop rule trips
Agent: cro-specialist. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `process-unsubscribes-and-suppression`
Honour an unsubscribe or do-not-contact request at once
Agent: cro-specialist. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `upload-audience-or-outcomes-to-ad-platform`
Upload an audience or outcomes to an ad platform
Agent: cro-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

### web-developer

#### `build-and-test-on-staging`
Build and test on staging
Agent: web-developer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 alone, level 2 alone.
Standing release: none.
Person: client.

#### `stop-own-broken-page-or-form`
Stop a broken page or form we own
Agent: web-developer. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `publish-page-or-site-change`
Release a landing page or site change
Agent: web-developer. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `change-tracking-tags-and-pixels`
Tracking containers, tags, pixels
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `change-consent-forms-redirects-schema`
Consent text, forms, redirects, schema
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `make-tier-2-site-change`
Tier 2 change to our own site
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `restart-stopped-page-or-form`
Bring back a stopped page or form of our own site
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `roll-back-to-last-release`
Roll our own site back to its last released version
Agent: web-developer. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `change-dns-and-mail-records`
Change only our own site's DNS records in the approved plan
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: managing director (host queue `operator`).

### logo-designer

#### `re-export-signed-off-logo`
Re-export a signed-off logo file in a new size or format
Agent: logo-designer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: template-reexport-rules.
Person: client.

#### `hand-over-logo-files`
Hand over the signed-off logo files to the client
Agent: logo-designer. Kind: sent-to-client. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `re-export-signed-off-kit-item`
Re-export a signed-off kit item in a new size or language
Agent: logo-designer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: template-reexport-rules.
Person: client.

## Standing releases

A standing release with no base document is created only by the named person's
own grant, never by the plan screen.

#### `released-content-calendar`
Released content calendar.
Agent: social-media-manager. In product: yes.
Based on: content-calendar. From level 1.
Must state: platforms, slots, limits, owner, end date.

#### `onboarding-message-flow`
Onboarding message flow.
Agent: client-onboarding. In product: no.
Based on: onboarding-pack. From level 1.
Must state: wording, send times, named recipients, owner, limits, end date.

#### `reply-rules`
Reply and moderation rules.
Agent: social-media-manager. In product: yes.
Based on: community-rules. From level 1.
Must state: reply classes, moderation classes, platforms, limits, owner, end
date.

#### `budget-and-bid-limits`
Budget and bid limits.
Agent: ppc-specialist. In product: yes.
Based on: budget-allocation. From level 1.
Must state: budget limits, bid limits, test reserve, platforms, campaigns,
owner, end date.

#### `budget-move-limits`
Budget move limits.
Agent: performance-lead. In product: yes.
Based on: budget-allocation. From level 1.
Must state: channels, platforms, campaigns, step size, envelope, owner, end
date.

#### `released-paid-plan`
Released paid plan.
Agent: ppc-specialist. In product: yes.
Based on: paid-media-plan. From level 2.
Must state: platforms, campaigns, limits, owner, end date.

#### `routine-client-updates`
Routine client updates.
Agent: account-manager. In product: no.
Based on: client-update. From level 2.
Must state: documents, recipients, frequency, limits, owner, end date.

#### `test-programme`
Test programme.
Agent: cro-specialist. In product: yes.
Based on: landing-page-spec. From level 2.
Must state: named pages, traffic share, guardrails, owner, end date.

#### `research-pull-rules`
Research pull rules.
Agent: marketing-strategist. In product: yes.
Based on: none. From level 2.
Must state: named pulls, sources, owner, limits, end date.

#### `ops-queue-rules`
Queue and WIP rules.
Agent: operations-manager. In product: yes.
Based on: none. From level 2.
Must state: WIP caps, queue rules, extra checks, owner, end date.

#### `client-reminder-templates`
Reminder and invitation templates.
Agent: account-manager. In product: no.
Based on: none. From level 2.
Must state: signed wording, recipients, limits, owner, end date.
