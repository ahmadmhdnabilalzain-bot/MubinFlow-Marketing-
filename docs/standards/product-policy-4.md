# The product policy map, part 4

Part 4 of 7.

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
Creates reply-rules only when the setting is "agents".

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
Choose a package.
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
Make a standing release.
Grants: released-content-calendar (client), research-pull-rules (client),
template-reexport-rules (client), ops-queue-rules (operator).

#### `change`
Performed by: the client.
Gesture: confirm.
See work outside the order; add it as a new order.
Documents: request-routing.

#### `library`
Performed by: the client.
Look through approved media not yet posted.
Shows: preview, piece, destination, due.
Filters: month, platform, kind.
A piece leaves when: posted on every destination it was made for.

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
Level 0: No paid order, or paused by the client or the company.

#### `order`
Performed by: the client.
Gesture: approve.
Pay the full price after intake, before any concept.
Charges: service-price.

#### `concepts`
Performed by: the client.
Gesture: choose.
Choose a logo route; two revision rounds.
Documents: logo-routes (in-scope).

#### `handover`
Performed by: the client.
Gesture: release.
Receive signed-off logo files; ask for a re-export.
Documents: design-deliverable.
Actions: hand-over-logo-files, re-export-signed-off-logo.

## Services

#### `always`
Always in scope: available.
Documents: client-brief, access-checklist, onboarding-pack, arabic-brand-sheet,
assessment-social, assessment-copy, assessment-design, assessment-arabic,
agency-recommendation, win-plan, research-dossier, competitor-watch,
marketing-strategy, roadmap-90d, content-pillars, measurement-plan,
budget-allocation, project-plan, status-report, task-log, work-request,
request-routing, brand-guidelines, creative-direction, creative-brief,
review-decision, disclosure-record, copy-deliverable, design-deliverable,
video-brief, production-plan, generation-plan, rough-cut, grade-pass,
sound-pass, composite-pass, video-deliverable, optimisation-plan, learning-log,
performance-dashboard, performance-report, client-report, client-update,
escalation, sop, usage-report, meeting-notes.

#### `organic-social`
Social media content creation: available.
Documents: content-calendar, trend-watch, publishing-log, social-report.

#### `paid`
Paid ads management: available.
In scope when any part is: paid-social, paid-search.
Documents: assessment-paid, paid-media-plan, campaign-build, paid-report,
community-rules, engagement-log.

#### `paid-social`
Paid social: available.
Part of: paid.
Documents: none.

#### `paid-search`
Paid search: available.
Part of: paid.
Documents: none.

#### `search-optimisation`
SEO, GEO and related services: available.
Documents: assessment-search, seo-audit, seo-change-set, ranking-report.

#### `search-keywords`
Search keywords: available.
In scope when any of: search-optimisation, paid-search.
Documents: keyword-map.

#### `website`
Website Design & Build: available.
Documents: assessment-website, qa-report, cro-audit, website-brief,
website-concept, concept-preview, concept-cards, card-preview, council-record,
website-concept-pictures, website-motion-choice, website-copy, website-visuals,
website-design, website-motion, website-build, website-launch.

#### `logo-identity`
Logo & Brand Identity: available.
Documents: logo-brief, logo-routes, business-kit.

## Conditional needs

#### `motion-is-moving`
Row: website-build needs website-motion (signed-off).
When: the client chose a film or made 3D.
Holds when in scope: the client's profile says so.

#### `piece-carries-arabic`
Row: community-rules needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `campaign-is-search`
Row: paid-media-plan needs keyword-map (signed-off).
When: the campaign is a search campaign.
Holds when in scope: paid-search.

#### `campaign-uses-media`
Row: campaign-build needs design-deliverable (signed-off).
When: the campaign uses image or video assets.
Holds when in scope: the released plan says so.

#### `campaign-is-search`
Row: campaign-build needs keyword-map (signed-off).
When: the campaign is a search campaign.
Holds when in scope: paid-search.

#### `win-plan-needed`
Row: agency-recommendation needs win-plan (signed-off).
When: the client bought more than social media.
Holds when in scope: paid, paid-social, paid-search, search-optimisation,
search-keywords, website.

#### `assessment-search-sold`
Row: agency-recommendation needs assessment-search (signed-off).
When: the client bought search-optimisation.
Holds when in scope: search-optimisation.

#### `assessment-paid-sold`
Row: agency-recommendation needs assessment-paid (signed-off).
When: the client bought paid.
Holds when in scope: paid, paid-social, paid-search.

#### `assessment-website-sold`
Row: agency-recommendation needs assessment-website (signed-off).
When: the client bought website.
Holds when in scope: website.
