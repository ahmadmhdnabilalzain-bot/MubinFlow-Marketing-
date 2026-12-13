# The product policy map, part 3

Part 3 of 8.

### crm-email-specialist

#### `build-flows-and-segments-in-draft`
Build and test sequences and segments, score and route leads
Agent: crm-email-specialist. Kind: internal. In product: yes.
Cells: level 0 person, level 1 alone, level 2 alone.
Standing release: none. Person: client.

#### `pause-own-sends`
Pause own live sends on any channel when a stop rule trips
Agent: crm-email-specialist. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `process-unsubscribes-and-suppression`
Honour an unsubscribe or do-not-contact request at once
Agent: crm-email-specialist. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-in-approved-flow`
Send inside an approved flow: email, WhatsApp or SMS
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: approved-message-flow. Person: client.

#### `send-one-off-campaign`
Send a one-off campaign: email, WhatsApp or SMS
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `go-live-flow`
Take a flow live
Agent: crm-email-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `send-above-release-gate`
Any send above the release gate
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `restart-sends-or-flows`
Restart sends or flows after a stop
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `use-new-segment-for-send`
Use a new segment for a send
Agent: crm-email-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `upload-audience-or-outcomes-to-ad-platform`
Upload an audience or outcomes to an ad platform
Agent: crm-email-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

### web-developer

#### `build-and-test-on-staging`
Build and test on staging
Agent: web-developer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 alone, level 2 alone.
Standing release: none. Person: client.

#### `stop-own-broken-page-or-form`
Stop a broken page or form we own
Agent: web-developer. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `apply-low-risk-site-fixes`
Apply listed low-risk fixes under mandate
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: maintenance-mandate. Person: client.

#### `publish-page-or-site-change`
Release a landing page or site change
Agent: web-developer. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `change-tracking-tags-and-pixels`
Tracking containers, tags, pixels
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `change-consent-forms-redirects-schema`
Consent text, forms, redirects, schema
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `make-tier-2-site-change`
Tier 2 site change
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `restart-stopped-page-or-form`
Bring a stopped page or form back
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `roll-back-to-last-release`
Roll a site back to the last released version
Agent: web-developer. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `request-host-access`
Show the client the secure host-access request
Agent: web-developer. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `read-and-back-up-client-host`
Read and back up the client's host after their grant
Agent: web-developer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 alone, level 2 alone.
Standing release: none. Person: client.

#### `change-dns-and-mail-records`
Change only the DNS records in the approved go-live plan
Agent: web-developer. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `delete-stored-host-access`
Delete the stored host access once it is not needed
Agent: web-developer. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

### logo-designer

#### `re-export-signed-off-logo`
Re-export a signed-off logo file in a new size or format
Agent: logo-designer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: template-reexport-rules. Person: client.

#### `hand-over-logo-files`
Hand over the signed-off logo files to the client
Agent: logo-designer. Kind: sent-to-client. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

### business-kit-designer

#### `re-export-signed-off-kit-item`
Re-export a signed-off kit item in a new size or language
Agent: business-kit-designer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: template-reexport-rules. Person: client.

### community-manager

#### `pause-own-replies`
Pause own replies and moderation when a stop rule trips
Agent: community-manager. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-reply-in-listed-classes`
Send a reply of a listed class
Agent: community-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: reply-rules. Person: client.

#### `send-reply-outside-listed-classes`
Send a reply outside the classes
Agent: community-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `moderate-comment-in-listed-classes`
Hide or delete a comment of a class the rules list
Agent: community-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: reply-rules. Person: client.

## Standing releases

A standing release with no base document is created only by the named person's
own grant, never by the plan screen.

#### `released-content-calendar`
Released content calendar.
Agent: social-media-manager. In product: yes.
Based on: content-calendar. From level 1.
Must state: platforms, slots, limits, owner, end date.

#### `approved-message-flow`
Approved message flow.
Agent: crm-email-specialist. In product: yes.
Based on: lifecycle-map. From level 1.
Must state: audience, trigger, hours, frequency cap, stop rules, owner, end
date.

#### `onboarding-message-flow`
Onboarding message flow.
Agent: client-onboarding. In product: no.
Based on: onboarding-pack. From level 1.
Must state: wording, send times, named recipients, owner, limits, end date.

#### `reply-rules`
Reply rules.
Agent: community-manager. In product: yes.
Based on: community-rules. From level 1.
Must state: reply classes, platforms, limits, owner, end date.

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

#### `maintenance-mandate`
Maintenance mandate for a site.
Agent: web-developer. In product: yes.
Based on: seo-change-set. From level 2.
Must state: sites, listed fixes, limits, owner, end date.

#### `routine-client-updates`
Routine client updates.
Agent: account-manager. In product: no.
Based on: client-update. From level 2.
Must state: documents, recipients, frequency, limits, owner, end date.

#### `freelancer-roster`
Freelancer roster.
Agent: operations-manager. In product: no.
Based on: none. From level 2.
Must state: named freelancers, rate, monthly hour limit, owner, end date.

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
