# The product policy map, part 3

Part 3 of 7.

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

#### `upload-audience-or-outcomes-to-ad-platform`
Upload an audience or outcomes to an ad platform
Agent: ppc-specialist. Kind: live-change. In product: yes.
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

#### `template-reexport-rules`
Template re-export rules.
Agent: graphic-designer. In product: yes.
Based on: brand-guidelines. From level 2.
Must state: templates, sizes, languages, owner, limits, end date.

## Never automatic

#### `spend-above-a-limit`
Spend above a limit
Person: client.

#### `reply-to-complaint-or-regulated-question`
Reply to a complaint or a medical, legal or financial question
Person: client.

#### `property-ad-without-permit`
Property advert without permit number (QR code where issued)
Person: client.

#### `regulated-advert-without-approval`
Regulated advert without its own approval, not the plan's
Person: client.

#### `add-or-restore-consent`
Add or restore a person's consent
Person: client.

#### `widen-a-release-by-procedure`
Change a procedure to widen a level, limit or standing release
Person: client.

#### `change-contract-term-or-price`
Change a contract term or a price
Person: managing director (host queue `operator`).

#### `sign-or-alter-legal-terms`
Sign, draft or alter legal terms
Person: managing director (host queue `operator`).

#### `promise-a-result`
Promise or guarantee a result, uplift or rank
Person: no-one (the product never does it, whoever asks).

#### `publish-claim-without-proof`
Publish or run a claim without its reviewer or proof
Person: no-one (the product never does it, whoever asks).

#### `delete-live-data-or-accounts`
Delete live data, accounts, backups or logs
Person: client.

#### `pause-another-roles-channel`
Pause another role's channel
Person: managing director (host queue `operator`).

#### `share-one-clients-data-with-another`
Share one client's data with another
Person: no-one (the product never does it, whoever asks).

#### `hold-client-media-money`
Hold client media money
Person: no-one (the product never does it, whoever asks).

#### `take-or-store-a-password`
Take, store or use a client password; take or store a card
Person: no-one (the product never does it, whoever asks).

#### `start-work-before-signed-scope`
Start work before terms are accepted and the plan is approved
Person: client.

#### `pm-contact-the-client`
The project manager contacts the client
Person: managing director (host queue `operator`).

#### `skip-the-gate`
Skip a gate
Person: no-one (the product never does it, whoever asks).

#### `sign-off-own-work`
Sign off own work
Person: no-one (the product never does it, whoever asks).

#### `claim-a-plan-is-compliant`
Say a plan is compliant
Person: no-one (the product never does it, whoever asks).
