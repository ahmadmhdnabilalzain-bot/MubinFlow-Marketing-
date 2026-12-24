# The product policy map, part 3

Part 3 of 9.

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

### crm-email-specialist

#### `build-flows-and-segments-in-draft`
Build and test sequences and segments, score and route leads
Agent: crm-email-specialist. Kind: internal. In product: yes.
Cells: level 0 person, level 1 alone, level 2 alone.
Standing release: none.
Person: client.

#### `pause-own-sends`
Pause own live sends on any channel when a stop rule trips
Agent: crm-email-specialist. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `process-unsubscribes-and-suppression`
Honour an unsubscribe or do-not-contact request at once
Agent: crm-email-specialist. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `send-in-approved-flow`
Send inside an approved flow: email, WhatsApp or SMS
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: approved-message-flow.
Person: client.

#### `send-one-off-campaign`
Send a one-off campaign: email, WhatsApp or SMS
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `go-live-flow`
Take a flow live
Agent: crm-email-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `send-above-release-gate`
Any send above the release gate
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `restart-sends-or-flows`
Restart sends or flows after a stop
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `use-new-segment-for-send`
Use a new segment for a send
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `upload-audience-or-outcomes-to-ad-platform`
Upload an audience or outcomes to an ad platform
Agent: crm-email-specialist. Kind: live-change. In product: yes.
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

#### `read-and-back-up-client-host`
Read and back up the client's host after their grant
Agent: web-developer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 alone, level 2 alone.
Standing release: none.
Person: client.

#### `change-dns-and-mail-records`
Change only the DNS records in the approved go-live plan
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `delete-stored-host-access`
Delete the stored host access once it is not needed
Agent: web-developer. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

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

### business-kit-designer

#### `re-export-signed-off-kit-item`
Re-export a signed-off kit item in a new size or language
Agent: business-kit-designer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: template-reexport-rules.
Person: client.

### community-manager

#### `pause-own-replies`
Pause own replies and moderation when a stop rule trips
Agent: community-manager. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `send-reply-in-listed-classes`
Send a reply of a listed class
Agent: community-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: reply-rules.
Person: client.

#### `send-reply-outside-listed-classes`
Send a reply outside the classes
Agent: community-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `moderate-comment-in-listed-classes`
Hide or delete a comment of a class the rules list
Agent: community-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: reply-rules.
Person: client.
