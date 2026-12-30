# The product policy map, part 6

Part 6 of 7.

#### `assessment-arabic`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `agency-recommendation`
Service: always. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: recommendation.
Needs: client-brief, assessment-social, assessment-copy, assessment-design,
assessment-arabic, marketing-strategy, content-calendar, win-plan
(win-plan-needed), assessment-search (assessment-search-sold), assessment-paid
(assessment-paid-sold), assessment-website (assessment-website-sold).

#### `win-plan`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, assessment-social, assessment-copy, assessment-design,
assessment-arabic, assessment-search, assessment-paid, assessment-website.

#### `research-dossier`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `competitor-watch`
Service: always. Cadence: monthly.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `marketing-strategy`
Service: always. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: strategy.
Needs: client-brief, research-dossier.

#### `roadmap-90d`
Service: always. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: marketing-strategy, measurement-plan.

#### `content-pillars`
Service: always. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, research-dossier.

#### `measurement-plan`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, access-checklist, agency-recommendation.

#### `budget-allocation`
Service: always. Cadence: monthly.
Client approval: none. Release: yes, by agent (managing-director).
Screen: none; the client sees it.
Needs: marketing-strategy.

#### `project-plan`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: roadmap-90d, marketing-strategy, client-brief, onboarding-pack,
content-pillars.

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
Needs: client-brief, marketing-strategy.

#### `request-routing`
Service: always. Cadence: on-event.
Client approval: always. Release: yes, by client.
Screen: change.
Needs: roadmap-90d, work-request.

#### `brand-guidelines`
Service: always. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: strategy.
Needs: marketing-strategy (logo-not-sold-alone), research-dossier
(logo-not-sold-alone), arabic-brand-sheet (piece-carries-arabic),
arabic-brand-sheet (client-writes-arabic), logo-brief (logo-sold-alone),
logo-routes (logo-sold-alone).

#### `creative-direction`
Service: always. Cadence: monthly.
Client approval: none. Release: yes, by agent (account-manager).
Screen: none; the client sees it.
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
Client approval: unless-standing, waived by released-content-calendar. Release:
yes, by client.
Screen: batch.
Needs: creative-brief, creative-direction, brand-guidelines, arabic-brand-sheet
(piece-carries-arabic).

#### `design-deliverable`
Service: always. Cadence: per-campaign.
Client approval: unless-standing, waived by released-content-calendar. Release:
yes, by client.
Screen: batch, handover.
Needs: creative-brief, creative-direction, brand-guidelines,
agency-recommendation, copy-deliverable (asset-carries-copy), generation-plan
(piece-is-generated), arabic-brand-sheet (piece-carries-arabic), logo-routes
(logo-sold-alone).

#### `video-brief`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: content-calendar, content-pillars, brand-guidelines, creative-brief,
copy-deliverable, arabic-brand-sheet (piece-carries-arabic).

#### `production-plan`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: creative-brief, video-brief (piece-is-video), arabic-brand-sheet
(piece-carries-arabic).

#### `generation-plan`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: production-plan, arabic-brand-sheet (piece-carries-arabic).

#### `rough-cut`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: production-plan, agency-recommendation, generation-plan
(piece-is-generated).

#### `grade-pass`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: rough-cut.

#### `sound-pass`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: rough-cut.

#### `composite-pass`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: rough-cut.

#### `video-deliverable`
Service: always. Cadence: per-campaign.
Client approval: always. Release: yes, by client.
Screen: batch.
Needs: video-brief, production-plan, rough-cut, grade-pass, sound-pass,
composite-pass (piece-needs-compositing), copy-deliverable (asset-carries-copy),
arabic-brand-sheet (piece-carries-arabic).

#### `optimisation-plan`
Service: always. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: performance-report, budget-allocation, performance-dashboard, paid-report
(channel-runs-paid), ranking-report (channel-runs-organic-search).

#### `learning-log`
Service: always. Cadence: monthly.
Client approval: none. Release: no.
Screen: none.
Needs: performance-report, paid-report (channel-runs-paid).

#### `performance-dashboard`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: measurement-plan.

#### `performance-report`
Service: always. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: paid-report (channel-runs-paid), social-report
(channel-runs-organic-social), ranking-report (channel-runs-organic-search).

#### `client-report`
Service: always. Cadence: monthly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: performance-report, arabic-brand-sheet (piece-carries-arabic),
paid-report (channel-runs-paid).

#### `client-update`
Service: always. Cadence: weekly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: status-report, performance-report.

#### `escalation`
Service: always. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: none.

#### `sop`
Service: always. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: none.

#### `usage-report`
Service: always. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: none.

#### `meeting-notes`
Service: always. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: none.

#### `content-calendar`
Service: organic-social. Cadence: monthly.
Client approval: none. Release: yes, by agent (account-manager).
Screen: none; the client sees it.
Needs: content-pillars, marketing-strategy, brand-guidelines, arabic-brand-sheet
(piece-carries-arabic), arabic-brand-sheet (client-writes-arabic).

#### `trend-watch`
Service: organic-social. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: research-dossier.

#### `publishing-log`
Service: organic-social. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: content-calendar, copy-deliverable, design-deliverable.
