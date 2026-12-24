# The product policy map, part 4

Part 4 of 8.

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

#### `owner-scorecard-release`
Monthly scorecard to the owner.
Agent: managing-director. In product: no.
Based on: agency-scorecard. From level 2.
Must state: recipient, schedule, owner, limits, end date.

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

#### `launch-edit-or-publish-by-strategist`
Launch or edit campaigns, spend or publish (strategy role)
Person: client.

#### `message-customers-or-rivals`
Message customers or rivals unreleased
Person: client.

#### `move-a-target-silently`
Move a target silently
Person: client.

#### `publish-load-or-send-copy`
Publish, load or send copy
Person: client.

#### `edit-a-live-site-itself`
Edit a live site itself
Person: client.

#### `alter-a-post-after-sign-off`
Alter a signed-off post in place, with no new signed version
Person: client.

#### `engage-strangers-or-argue`
Like, follow, message strangers or argue
Person: client.

#### `contact-creators-or-press`
Contact creators or press
Person: client.

#### `publish-ai-imagery-of-real-people`
Publish AI imagery of real people
Person: client.

#### `buy-or-trade-links-or-reviews`
Buy or trade links, solicit reviews
Person: no-one (the product never does it, whoever asks).

#### `change-billing-or-raise-a-cap`
Change billing or raise a cap
Person: client.

#### `use-customer-list-without-consent`
Use a customer list without consent on record, or buy lists
Person: no-one (the product never does it, whoever asks).

#### `open-or-appeal-ad-accounts`
Appeal for or open ad accounts
Person: client.

#### `contact-clients-customers`
Contact the client's customers
Person: client.

#### `change-sender-authentication`
Change sender authentication
Person: client.

#### `contact-anyone-who-opted-out`
Contact anyone who opted out
Person: no-one (the product never does it, whoever asks).

#### `change-site-prices-legal-or-settings`
Change prices, claims, legal text, payment or domain settings
Person: client.

#### `bypass-consent`
Bypass consent
Person: no-one (the product never does it, whoever asks).

#### `contact-client-or-regulator-by-ops`
Contact a client or regulator
Person: client.

#### `switch-off-a-safeguard`
Switch off a safeguard
Person: no-one (the product never does it, whoever asks).

#### `send-report-or-export-without-release`
Report or export to anyone but the client's users, unreleased
Person: client.

#### `change-domain-ownership-or-transfer`
Change a domain's owner, contacts, transfer, code or registrar
Person: client.

## Settings

#### `replies`
Options: client, agents. Default: none chosen.
Until chosen at set-up, no reply is sent.
Creates reply-rules on the plan screen only when the setting is "agents".

#### `arabicCheck`
Options: on, off. Default: on.
On: a piece with Arabic is shown to the client before it goes public, even at
level 2. No human at the company reads it.

## Screens

#### `intake`
Performed by: the client.
Gesture: confirm.
Confirm the brief the agents drafted.
Documents: client-brief.

#### `recommendation`
Performed by: the client.
Gesture: choose.
Choose a package; it approves the plan behind it.
Documents: agency-recommendation.

#### `setup`
Performed by: the client.
Gesture: confirm.
Link accounts and confirm access.
Documents: access-checklist, onboarding-pack.

#### `terms`
Performed by: the client.
Accept the terms of service.

#### `strategy`
Performed by: the client.
Gesture: approve.
Approve the strategy, first time or on a major change.
Documents: marketing-strategy (new-or-major), brand-guidelines
(first-or-changed), arabic-brand-sheet.

#### `plan`
Performed by: the client.
Gesture: approve.
Once a period. Approve and release each document; create each release.
Documents: budget-allocation, creative-direction (new-campaign),
content-calendar (in-scope), community-rules (in-scope), lifecycle-map
(in-scope), paid-media-plan (in-scope).
Standing releases: released-content-calendar, reply-rules,
budget-and-bid-limits, budget-move-limits, released-paid-plan.
Charges: content-creating-budget.
Renews: A released, unchanged document continues; its release renews.
A release is created only when its base document is on the screen for that
client.

#### `batch`
Performed by: the client.
Gesture: release.
Release each post's copy, design and publish action.
Documents: copy-deliverable, design-deliverable, video-deliverable.
Actions: publish-post-made-after-calendar-release.
Review: on.

#### `campaign`
Performed by: the client.
Gesture: release.
Release one campaign: build, launch, creative, boost.
Documents: campaign-build (in-scope).
Actions: launch-or-unpause-campaign, run-creative-in-paid, send-boost-brief.
Review: on.

#### `queue`
Performed by: the person the class names.
Release or refuse prepared actions, one by one or all.
People: client, operator.

#### `grant`
Performed by: the person who makes the grant.
Make a standing release no plan document creates.
Grants: test-programme (client), research-pull-rules (client),
template-reexport-rules (client), ops-queue-rules (operator).
