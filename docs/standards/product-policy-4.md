# The product policy map, part 4

Part 4 of 4.

#### `skip-the-gate`
Skip the gate or change a signed-off plan
Person: client.

#### `sign-off-own-work`
Sign off own work
Person: operator.

#### `claim-a-plan-is-compliant`
Say a plan is compliant
Person: operator.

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
Alter a post after sign-off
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
Person: client.

#### `change-billing-or-raise-a-cap`
Change billing or raise a cap
Person: client.

#### `use-customer-list-without-consent`
Use a customer list without consent on record, or buy lists
Person: client.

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
Person: client.

#### `change-site-prices-legal-or-settings`
Change prices, claims, legal text, payment or domain settings
Person: client.

#### `bypass-consent`
Bypass consent
Person: client.

#### `contact-client-or-regulator-by-ops`
Contact a client or regulator
Person: operator.

#### `switch-off-a-safeguard`
Switch off a safeguard
Person: operator.

#### `send-report-or-export-without-release`
Report or export to anyone but the client's users, unreleased
Person: client.

## Screens

#### `intake`
Performed by: the client.
Confirm the brief the agents drafted.
Documents: client-brief.

#### `setup`
Performed by: the client.
Link accounts and confirm access.
Documents: access-checklist, onboarding-pack.

#### `plan`
Performed by: the client.
Once a period. Approve and release each document; create each release.
Documents: marketing-strategy (new-or-major), brand-guidelines
(first-or-changed), budget-allocation, content-calendar (in-scope),
community-rules (in-scope), lifecycle-map (in-scope), paid-media-plan
(in-scope).
Standing releases: released-content-calendar, approved-message-flow,
reply-rules, budget-and-bid-limits, budget-move-limits, released-paid-plan.
A release is created only when its base document is on the screen for that
client.

#### `batch`
Performed by: the client.
Review on. Release each post's copy, design and publish action.
Documents: copy-deliverable, design-deliverable.
Actions: publish-post-made-after-calendar-release.

#### `flagged`
Performed by: the person the held item names.
Release or refuse one held item, as the named person.
Held by: never-automatic, platform-rule.

#### `link`
Performed by: the client.
Link a platform; stores the consents the platform asks.

#### `switch`
Performed by: the client.
On is level 1, off is level 2; default on.
Level 0: No approved plan, or paused by the client or the operator.

## Services

#### `always`
Always in scope: available.
Documents: client-brief, access-checklist, onboarding-pack, research-dossier,
marketing-strategy, roadmap-90d, content-pillars, measurement-plan,
budget-allocation, project-plan, status-report, task-log, work-request,
change-order, brand-guidelines, creative-direction, creative-brief,
review-decision, copy-deliverable, design-deliverable, optimisation-plan,
performance-dashboard, performance-report, client-report, client-update,
escalation, sop.

#### `organic-social`
Organic social: available.
Documents: content-calendar, video-brief, community-rules, publishing-log,
engagement-log, social-report.

#### `paid`
Paid media: available.
In scope when any part is: paid-social, paid-search.
Documents: paid-media-plan, campaign-build, paid-report.

#### `paid-social`
Paid social: available.
Part of: paid.
Documents: none.

#### `paid-search`
Paid search: available.
Part of: paid.
Documents: none.

#### `search-optimisation`
Search optimisation: not available yet.
Documents: seo-audit, keyword-map, seo-change-set, ranking-report.

#### `email-and-messaging`
Email and messaging: not available yet.
Documents: lifecycle-map, email-campaign, lifecycle-report.

#### `conversion`
Conversion: not available yet.
Documents: cro-audit, experiment-plan, landing-page-spec.

#### `website`
Website: not available yet.
Documents: landing-page-build, qa-report.

#### `agency-only`
The agency's own work: not available yet.
Documents: proposal, resource-confirmation, ops-review, agency-scorecard,
account-plan.

## Conditional needs

#### `campaign-uses-media`
Row: campaign-build needs design-deliverable (signed-off).
When: the campaign uses image or video assets.
Holds when in scope: the producing agent only.

#### `campaign-is-search`
Row: campaign-build needs keyword-map (signed-off).
When: the campaign is a search campaign.
Holds when in scope: paid-search.

#### `page-from-optimisation`
Row: landing-page-spec needs optimisation-plan (draft).
When: the page comes from an optimisation decision.
Holds when in scope: the producing agent only.

#### `page-changes-existing`
Row: landing-page-spec needs cro-audit (signed-off).
When: the page replaces or changes an existing page.
Holds when in scope: the producing agent only.

#### `email-carries-designs`
Row: email-campaign needs design-deliverable (signed-off).
When: the email carries designed assets.
Holds when in scope: the producing agent only.

#### `channel-runs-lifecycle`
Row: optimisation-plan needs lifecycle-report (signed-off).
When: the client runs that channel.
Holds when in scope: email-and-messaging.

#### `channel-runs-paid`
Row: optimisation-plan needs paid-report (signed-off).
When: the client runs that channel.
Holds when in scope: paid-social, paid-search.

#### `channel-runs-organic-search`
Row: optimisation-plan needs ranking-report (signed-off).
When: the client runs that channel.
Holds when in scope: search-optimisation.

#### `asset-carries-copy`
Row: design-deliverable needs copy-deliverable (draft).
When: the asset carries copy.
Holds when in scope: the producing agent only.
