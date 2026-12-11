# The product policy map, part 5

Part 5 of 7.

#### `top-up`
Performed by: the client.
Add to the content creating budget; the card is charged.
Charges: top-up.

#### `switch`
Performed by: the client.
undefined
On is level 1, off is level 2; default on.
Level 0: No approved plan, or paused by the client or the operator.

## Services

#### `always`
Always in scope: available.
Documents: client-brief, access-checklist, onboarding-pack, arabic-brand-sheet,
assessment-social, assessment-copy, assessment-design, assessment-arabic,
assessment-search, assessment-paid, assessment-conversion, assessment-lifecycle,
assessment-website, agency-recommendation, win-plan, research-dossier,
competitor-watch, marketing-strategy, roadmap-90d, content-pillars,
measurement-plan, budget-allocation, project-plan, status-report, task-log,
work-request, change-order, brand-guidelines, creative-direction,
creative-brief, review-decision, disclosure-record, copy-deliverable,
design-deliverable, production-plan, generation-plan, rough-cut, grade-pass,
sound-pass, composite-pass, video-deliverable, optimisation-plan, learning-log,
performance-dashboard, performance-report, client-report, client-update,
escalation, sop, meeting-notes.

#### `organic-social`
Organic social: available.
Documents: content-calendar, video-brief, trend-watch, community-rules,
publishing-log, engagement-log, social-report.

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
Documents: seo-audit, seo-change-set, ranking-report.

#### `search-keywords`
Search keywords: available.
In scope when any of: search-optimisation, paid-search.
Documents: keyword-map.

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
Documents: proposal, security-questionnaire-answers, resource-confirmation,
ops-review, agency-scorecard, account-plan, effectiveness-case.

#### `logo-identity`
Logo and identity: not available yet.
Documents: logo-brief, logo-routes.

#### `standalone`
One service sold alone: not available yet.
Documents: service-plan, service-update.

## Conditional needs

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

#### `email-carries-copy`
Row: email-campaign needs copy-deliverable (signed-off).
When: the email carries a piece's copy.
Holds when in scope: the producing agent only.

#### `email-carries-designs`
Row: email-campaign needs design-deliverable (signed-off).
When: the email carries designed assets.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: email-campaign needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `came-by-proposal`
Row: client-brief needs proposal (draft).
When: the client came by a proposal.
Holds when in scope: the client's profile says so.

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

#### `service-sold-alone`
Row: change-order needs service-plan (signed-off).
When: the client bought one service alone.
Holds when in scope: standalone.

#### `mark-carries-arabic`
Row: logo-routes needs arabic-brand-sheet (signed-off).
When: the mark carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-carries-arabic`
Row: brand-guidelines needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `client-writes-arabic`
Row: brand-guidelines needs arabic-brand-sheet (signed-off).
When: the client writes Arabic.
Holds when in scope: the client's profile says so.

#### `logo-sold-alone`
Row: brand-guidelines needs logo-brief (signed-off).
When: the client bought a logo alone.
Holds when in scope: logo-identity.

#### `logo-sold-alone`
Row: brand-guidelines needs logo-routes (signed-off).
When: the client bought a logo alone.
Holds when in scope: logo-identity.

#### `work-from-request`
Row: creative-brief needs work-request (draft).
When: the work is asked for by a client's request.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: creative-brief needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `client-writes-arabic`
Row: creative-brief needs arabic-brand-sheet (signed-off).
When: the client writes Arabic.
Holds when in scope: the client's profile says so.

#### `work-from-request`
Row: creative-direction needs work-request (draft).
When: the work is asked for by a client's request.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: creative-direction needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `client-writes-arabic`
Row: creative-direction needs arabic-brand-sheet (signed-off).
When: the client writes Arabic.
Holds when in scope: the client's profile says so.

#### `piece-carries-arabic`
Row: copy-deliverable needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `asset-carries-copy`
Row: design-deliverable needs copy-deliverable (draft).
When: the asset carries copy.
Holds when in scope: the producing agent only.

#### `piece-is-generated`
Row: design-deliverable needs generation-plan (signed-off).
When: the piece is generated.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: design-deliverable needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `logo-sold-alone`
Row: design-deliverable needs logo-routes (signed-off).
When: the client bought a logo alone.
Holds when in scope: logo-identity.

#### `piece-is-video`
Row: production-plan needs video-brief (signed-off).
When: the piece is a video.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: production-plan needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-carries-arabic`
Row: generation-plan needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-is-generated`
Row: rough-cut needs generation-plan (signed-off).
When: the piece is generated.
Holds when in scope: the producing agent only.

#### `piece-needs-compositing`
Row: video-deliverable needs composite-pass (draft).
When: the production plan declares compositing.
Holds when in scope: the producing agent only.

#### `asset-carries-copy`
Row: video-deliverable needs copy-deliverable (draft).
When: the asset carries copy.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: video-deliverable needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.
