# The product policy map, part 4

Part 4 of 9.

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
Reply and moderation rules.
Agent: community-manager. In product: yes.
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

#### `invoice-chase-release`
Invoice chase ladder.
Agent: managing-director. In product: no.
Based on: none. From level 2.
Must state: ladder to day 15, wording, recipients, owner, limits, end date.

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
