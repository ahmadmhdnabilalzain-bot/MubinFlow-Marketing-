# The product policy map, part 6

Part 6 of 8.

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

#### `piece-carries-arabic`
Row: content-calendar needs arabic-brand-sheet (signed-off).
When: the piece carries Arabic.
Holds when in scope: the released plan says so.

#### `client-writes-arabic`
Row: content-calendar needs arabic-brand-sheet (signed-off).
When: the client writes Arabic.
Holds when in scope: the client's profile says so.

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
Needs: proposal (came-by-proposal).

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
Needs: client-brief, marketing-strategy.

#### `assessment-social`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `assessment-copy`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `assessment-design`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `assessment-arabic`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `assessment-search`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `assessment-paid`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `assessment-conversion`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `assessment-lifecycle`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `assessment-website`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `agency-recommendation`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: recommendation.
Needs: client-brief, research-dossier, assessment-social, assessment-copy,
assessment-design, assessment-arabic, assessment-search, assessment-paid,
assessment-conversion, assessment-lifecycle, assessment-website, win-plan.

#### `win-plan`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, research-dossier, assessment-social, assessment-copy,
assessment-design, assessment-arabic, assessment-search, assessment-paid,
assessment-conversion, assessment-lifecycle, assessment-website.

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
Needs: client-brief, measurement-plan, research-dossier, agency-recommendation.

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
Needs: client-brief, access-checklist, agency-recommendation.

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
Needs: proposal, roadmap-90d, work-request, service-plan (service-sold-alone).

#### `brand-guidelines`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: strategy.
Needs: marketing-strategy, research-dossier, arabic-brand-sheet
(piece-carries-arabic), arabic-brand-sheet (client-writes-arabic), logo-brief
(logo-sold-alone), logo-routes (logo-sold-alone).

#### `creative-direction`
Service: always. Cadence: monthly.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: marketing-strategy, content-pillars, research-dossier, brand-guidelines,
work-request (work-from-request), arabic-brand-sheet (piece-carries-arabic),
arabic-brand-sheet (client-writes-arabic).

#### `creative-brief`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: marketing-strategy, content-pillars, research-dossier, brand-guidelines,
work-request (work-from-request), arabic-brand-sheet (piece-carries-arabic),
arabic-brand-sheet (client-writes-arabic).

#### `review-decision`
Service: always. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: none.

#### `disclosure-record`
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
Screen: batch, handover.
Needs: creative-brief, creative-direction, brand-guidelines, copy-deliverable
(asset-carries-copy), generation-plan (piece-is-generated), arabic-brand-sheet
(piece-carries-arabic), logo-routes (logo-sold-alone).

#### `production-plan`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: creative-brief, video-brief (piece-is-video), arabic-brand-sheet
(piece-carries-arabic).
