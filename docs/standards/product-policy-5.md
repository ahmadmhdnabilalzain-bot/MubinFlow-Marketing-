# The product policy map, part 5

Part 5 of 6.

#### `agency-only`
The agency's own work: not available yet.
Documents: proposal, resource-confirmation, ops-review, agency-scorecard,
account-plan.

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

#### `email-carries-designs`
Row: email-campaign needs design-deliverable (signed-off).
When: the email carries designed assets.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: email-campaign needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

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

#### `piece-carries-arabic`
Row: brand-guidelines needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `work-from-request`
Row: creative-brief needs work-request (draft).
When: the work is asked for by a client's request.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: creative-brief needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-carries-arabic`
Row: creative-direction needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-carries-arabic`
Row: copy-deliverable needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `asset-carries-copy`
Row: design-deliverable needs copy-deliverable (draft).
When: the asset carries copy.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: design-deliverable needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-is-video`
Row: production-plan needs video-brief (signed-off).
When: the piece is a video.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: production-plan needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `asset-carries-copy`
Row: video-deliverable needs copy-deliverable (draft).
When: the asset carries copy.
Holds when in scope: the producing agent only.

#### `piece-carries-arabic`
Row: video-deliverable needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-carries-arabic`
Row: content-calendar needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-carries-arabic`
Row: video-brief needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `piece-carries-arabic`
Row: client-report needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

## Lifecycle

#### `client-brief`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: intake.
Needs: proposal.

#### `access-checklist`
Service: always. Cadence: once.
Client approval: none. Release: yes, by person.
Screen: setup.
Needs: client-brief.

#### `onboarding-pack`
Service: always. Cadence: once.
Client approval: none. Release: yes, by person.
Screen: setup.
Needs: client-brief, access-checklist.

#### `arabic-brand-sheet`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: setup.
Needs: client-brief.

#### `research-dossier`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `competitor-watch`
Service: always. Cadence: monthly.
Client approval: none. Release: no.
Screen: none.
Needs: research-dossier.

#### `marketing-strategy`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: strategy.
Needs: client-brief, measurement-plan, research-dossier.

#### `roadmap-90d`
Service: always. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: marketing-strategy, measurement-plan.

#### `content-pillars`
Service: always. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: marketing-strategy, research-dossier.

#### `measurement-plan`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, access-checklist.

#### `budget-allocation`
Service: always. Cadence: monthly.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: marketing-strategy.

#### `project-plan`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: roadmap-90d, marketing-strategy, client-brief, onboarding-pack,
resource-confirmation, content-pillars.

#### `status-report`
Service: always. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: project-plan, task-log.

#### `task-log`
Service: always. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: none.

#### `work-request`
Service: always. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, proposal, roadmap-90d.

#### `change-order`
Service: always. Cadence: on-event.
Client approval: always. Release: yes, by person.
Screen: change.
Needs: proposal, roadmap-90d, work-request.

#### `brand-guidelines`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: strategy.
Needs: marketing-strategy, research-dossier, arabic-brand-sheet
(piece-carries-arabic).

#### `creative-direction`
Service: always. Cadence: per-campaign.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: creative-brief, marketing-strategy, content-pillars, research-dossier,
brand-guidelines, arabic-brand-sheet (piece-carries-arabic).

#### `creative-brief`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: marketing-strategy, content-pillars, research-dossier, brand-guidelines,
work-request (work-from-request), arabic-brand-sheet (piece-carries-arabic).

#### `review-decision`
Service: always. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: none.

#### `copy-deliverable`
Service: always. Cadence: per-campaign.
Client approval: unless-standing, waived by released-content-calendar,
approved-message-flow, released-paid-plan. Release: yes, by person.
Screen: batch.
Needs: creative-brief, creative-direction, brand-guidelines, arabic-brand-sheet
(piece-carries-arabic).

#### `design-deliverable`
Service: always. Cadence: per-campaign.
Client approval: unless-standing, waived by released-content-calendar,
released-paid-plan. Release: yes, by person.
Screen: batch.
Needs: creative-brief, creative-direction, brand-guidelines, copy-deliverable
(asset-carries-copy), arabic-brand-sheet (piece-carries-arabic).

#### `production-plan`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: creative-brief, video-brief (piece-is-video), arabic-brand-sheet
(piece-carries-arabic).
