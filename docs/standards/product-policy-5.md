# The product policy map, part 5

Part 5 of 8.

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
Level 0: No approved plan, or paused by the client or the company.

#### `order`
Performed by: the client.
Gesture: approve.
Pay the full price after intake, before any concept.
Documents: service-plan (in-scope).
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

#### `status`
Performed by: the client.
Read the written update on a paid order.
Shows: service-update.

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
production-plan, generation-plan, rough-cut, grade-pass, sound-pass,
composite-pass, video-deliverable, optimisation-plan, learning-log,
performance-dashboard, performance-report, client-report, client-update,
escalation, sop, usage-report, meeting-notes.

#### `organic-social`
Organic social: available.
Documents: content-calendar, video-brief, trend-watch, community-rules,
publishing-log, engagement-log, social-report.

#### `paid`
Paid media: available.
In scope when any part is: paid-social, paid-search.
Documents: assessment-paid, paid-media-plan, campaign-build, paid-report.

#### `paid-social`
Paid social: available.
Part of: paid.
Documents: none.

#### `paid-search`
Paid search: available.
Part of: paid.
Documents: none.

#### `search-optimisation`
SEO, GEO, AEO, AIO and SXO: available.
Documents: assessment-search, seo-audit, seo-change-set, ranking-report.

#### `search-keywords`
Search keywords: available.
In scope when any of: search-optimisation, paid-search.
Documents: keyword-map.

#### `email-and-messaging`
Email and messaging: not available yet.
Documents: assessment-lifecycle, lifecycle-map, lifecycle-report.

#### `conversion`
Conversion: not available yet.
Documents: assessment-conversion, cro-audit, experiment-plan, landing-page-spec.

#### `website`
Website: available.
Documents: assessment-website, landing-page-build, qa-report, website-brief,
website-concept, concept-preview, concept-cards, card-preview, council-record,
website-concept-pictures, website-motion-choice, website-copy, website-visuals,
website-design, website-motion, website-build, website-launch.

#### `agency-only`
The agency's own work: not available yet.
Documents: proposal, proposal-draft, cost-model, security-questionnaire-answers,
resource-confirmation, ops-review, agency-scorecard, account-plan,
effectiveness-case.

#### `logo-identity`
Logo and identity: available.
Documents: logo-brief, logo-routes, business-kit.

#### `standalone`
One service ordered on its own: not available yet.
Documents: service-plan, service-update.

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

#### `page-from-optimisation`
Row: landing-page-spec needs optimisation-plan (draft).
When: the page comes from an optimisation decision.
Holds when in scope: the producing agent only.

#### `page-changes-existing`
Row: landing-page-spec needs cro-audit (signed-off).
When: the page replaces or changes an existing page.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: landing-page-spec needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `page-carries-copy`
Row: landing-page-build needs copy-deliverable (signed-off).
When: the page carries a piece's copy.
Holds when in scope: the producing agent only.

#### `page-carries-designs`
Row: landing-page-build needs design-deliverable (signed-off).
When: the page carries a piece's designs.
Holds when in scope: the producing agent only.

#### `qa-covers-landing-page`
Row: qa-report needs landing-page-spec (signed-off).
When: the page is a campaign landing page.
Holds when in scope: the producing agent only.

#### `came-by-proposal`
Row: client-brief needs proposal-draft (draft).
When: the client came by a proposal.
Holds when in scope: the client's profile says so.

#### `win-plan-needed`
Row: agency-recommendation needs win-plan (signed-off).
When: the client bought more than social media.
Holds when in scope: paid, paid-social, paid-search, search-optimisation,
search-keywords, email-and-messaging, conversion, website.

#### `assessment-search-sold`
Row: agency-recommendation needs assessment-search (signed-off).
When: the client bought search-optimisation.
Holds when in scope: search-optimisation.

#### `assessment-paid-sold`
Row: agency-recommendation needs assessment-paid (signed-off).
When: the client bought paid.
Holds when in scope: paid, paid-social, paid-search.

#### `assessment-conversion-sold`
Row: agency-recommendation needs assessment-conversion (signed-off).
When: the client bought conversion.
Holds when in scope: conversion.

#### `assessment-lifecycle-sold`
Row: agency-recommendation needs assessment-lifecycle (signed-off).
When: the client bought email-and-messaging.
Holds when in scope: email-and-messaging.

#### `assessment-website-sold`
Row: agency-recommendation needs assessment-website (signed-off).
When: the client bought website.
Holds when in scope: website.

#### `channel-runs-paid`
Row: performance-report needs paid-report (signed-off).
When: the client runs that channel.
Holds when in scope: paid-social, paid-search.

#### `channel-runs-organic-social`
Row: performance-report needs social-report (draft).
When: the client runs that channel.
Holds when in scope: organic-social.

#### `channel-runs-organic-search`
Row: performance-report needs ranking-report (signed-off).
When: the client runs that channel.
Holds when in scope: search-optimisation.

#### `channel-runs-lifecycle`
Row: performance-report needs lifecycle-report (signed-off).
When: the client runs that channel.
Holds when in scope: email-and-messaging.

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

#### `channel-runs-paid`
Row: learning-log needs paid-report (signed-off).
When: the client runs that channel.
Holds when in scope: paid-social, paid-search.

#### `channel-runs-lifecycle`
Row: learning-log needs lifecycle-report (signed-off).
When: the client runs that channel.
Holds when in scope: email-and-messaging.

#### `service-sold-alone`
Row: request-routing needs service-plan (signed-off).
When: the client bought one service alone.
Holds when in scope: standalone.

#### `site-is-upgrade`
Row: council-record needs assessment-website (signed-off).
When: the job upgrades an existing website.
Holds when in scope: the client's profile says so.

#### `site-is-upgrade`
Row: website-concept needs assessment-website (signed-off).
When: the job upgrades an existing website.
Holds when in scope: the client's profile says so.

#### `brand-is-none`
Row: website-concept needs logo-routes (signed-off).
When: the client has no brand, so the logo job comes first.
Holds when in scope: the client's profile says so.

#### `brand-guidelines-ordered`
Row: website-concept needs brand-guidelines (signed-off).
When: the order includes a brand-guidelines document.
Holds when in scope: the client's profile says so.

#### `brand-is-none`
Row: website-concept-pictures needs logo-routes (signed-off).
When: the client has no brand, so the logo job comes first.
Holds when in scope: the client's profile says so.

#### `brand-guidelines-ordered`
Row: website-concept-pictures needs brand-guidelines (signed-off).
When: the order includes a brand-guidelines document.
Holds when in scope: the client's profile says so.
