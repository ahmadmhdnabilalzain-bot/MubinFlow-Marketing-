# The product policy map, part 6

Part 6 of 7.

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
Client approval: none. Release: no.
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
Needs: creative-brief, creative-direction, brand-guidelines, copy-deliverable
(asset-carries-copy), generation-plan (piece-is-generated), production-plan
(piece-is-still), arabic-brand-sheet (piece-carries-arabic), logo-routes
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
Needs: production-plan, generation-plan (piece-is-generated).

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

#### `social-report`
Service: organic-social. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: publishing-log, measurement-plan, engagement-log (ads-service-replies).

#### `paid-media-plan`
Service: paid. Cadence: quarterly.
Client approval: none. Release: yes, by agent (performance-lead).
Screen: none; the client sees it.
Needs: budget-allocation, marketing-strategy, measurement-plan,
research-dossier, keyword-map (campaign-is-search).

#### `campaign-build`
Service: paid. Cadence: per-campaign.
Client approval: none. Release: yes, by agent (performance-lead).
Screen: campaign.
Needs: paid-media-plan, copy-deliverable, usage-report, design-deliverable
(campaign-uses-media), keyword-map (campaign-is-search).

#### `paid-report`
Service: paid. Cadence: weekly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: measurement-plan, paid-media-plan.

#### `community-rules`
Service: paid. Cadence: quarterly.
Client approval: none. Release: yes, by agent (account-manager).
Screen: none; the client sees it.
Needs: brand-guidelines, marketing-strategy, arabic-brand-sheet
(piece-carries-arabic).

#### `engagement-log`
Service: paid. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: community-rules.

#### `seo-audit`
Service: search-optimisation. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, access-checklist, measurement-plan.

#### `seo-change-set`
Service: search-optimisation. Cadence: once.
Client approval: none. Release: yes, by agent (performance-lead).
Screen: queue, with the action it feeds.
Needs: seo-audit, keyword-map, usage-report.

#### `ranking-report`
Service: search-optimisation. Cadence: once.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: measurement-plan.

#### `keyword-map`
Service: search-keywords. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: research-dossier, marketing-strategy.
