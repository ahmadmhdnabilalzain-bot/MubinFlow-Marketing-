# The product policy map, part 6

Part 6 of 7.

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
(piece-carries-arabic), arabic-brand-sheet (client-writes-arabic).

#### `creative-direction`
Service: always. Cadence: per-campaign.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: creative-brief, marketing-strategy, content-pillars, research-dossier,
brand-guidelines, arabic-brand-sheet (piece-carries-arabic), arabic-brand-sheet
(client-writes-arabic).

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

#### `video-deliverable`
Service: always. Cadence: per-campaign.
Client approval: always. Release: yes, by person.
Screen: batch.
Needs: production-plan, copy-deliverable (asset-carries-copy),
arabic-brand-sheet (piece-carries-arabic).

#### `optimisation-plan`
Service: always. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: performance-report, budget-allocation, performance-dashboard,
lifecycle-report (channel-runs-lifecycle), paid-report (channel-runs-paid),
ranking-report (channel-runs-organic-search).

#### `learning-log`
Service: always. Cadence: monthly.
Client approval: none. Release: no.
Screen: none.
Needs: performance-report, paid-report, lifecycle-report.

#### `performance-dashboard`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: measurement-plan.

#### `performance-report`
Service: always. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: paid-report, social-report, ranking-report, lifecycle-report.

#### `client-report`
Service: always. Cadence: monthly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: performance-report, paid-report, lifecycle-report, arabic-brand-sheet
(piece-carries-arabic).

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

#### `content-calendar`
Service: organic-social. Cadence: monthly.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: content-pillars, marketing-strategy, brand-guidelines, arabic-brand-sheet
(piece-carries-arabic), arabic-brand-sheet (client-writes-arabic).

#### `video-brief`
Service: organic-social. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: content-calendar, content-pillars, brand-guidelines, creative-brief,
copy-deliverable, arabic-brand-sheet (piece-carries-arabic).

#### `community-rules`
Service: organic-social. Cadence: quarterly.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: brand-guidelines, marketing-strategy, arabic-brand-sheet
(piece-carries-arabic).

#### `publishing-log`
Service: organic-social. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: content-calendar, copy-deliverable, design-deliverable.

#### `engagement-log`
Service: organic-social. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: community-rules.

#### `social-report`
Service: organic-social. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: publishing-log, engagement-log, measurement-plan.

#### `paid-media-plan`
Service: paid. Cadence: quarterly.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: budget-allocation, marketing-strategy, measurement-plan,
research-dossier, keyword-map (campaign-is-search).

#### `campaign-build`
Service: paid. Cadence: per-campaign.
Client approval: none. Release: yes, by person.
Screen: campaign.
Needs: paid-media-plan, copy-deliverable, design-deliverable
(campaign-uses-media), keyword-map (campaign-is-search).

#### `paid-report`
Service: paid. Cadence: weekly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: measurement-plan.

#### `seo-audit`
Service: search-optimisation. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, access-checklist, measurement-plan.

#### `seo-change-set`
Service: search-optimisation. Cadence: monthly.
Client approval: none. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: seo-audit, keyword-map.

#### `ranking-report`
Service: search-optimisation. Cadence: monthly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: measurement-plan.

#### `keyword-map`
Service: search-keywords. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: research-dossier, marketing-strategy.

#### `lifecycle-map`
Service: email-and-messaging. Cadence: quarterly.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: marketing-strategy, measurement-plan, access-checklist.

#### `email-campaign`
Service: email-and-messaging. Cadence: per-campaign.
Client approval: unless-standing, waived by approved-message-flow. Release: yes,
by person.
Screen: queue, with the action it feeds.
Needs: marketing-strategy, copy-deliverable, measurement-plan, lifecycle-map,
design-deliverable (email-carries-designs), arabic-brand-sheet
(piece-carries-arabic).

#### `lifecycle-report`
Service: email-and-messaging. Cadence: monthly.
Client approval: none. Release: no.
Screen: none.
Needs: lifecycle-map, email-campaign.

#### `cro-audit`
Service: conversion. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: marketing-strategy, performance-report.

#### `experiment-plan`
Service: conversion. Cadence: monthly.
Client approval: none. Release: no.
Screen: none.
Needs: cro-audit, optimisation-plan.

#### `landing-page-spec`
Service: conversion. Cadence: per-campaign.
Client approval: always. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: marketing-strategy, measurement-plan, optimisation-plan
(page-from-optimisation), cro-audit (page-changes-existing), arabic-brand-sheet
(piece-carries-arabic).

#### `landing-page-build`
Service: website. Cadence: per-campaign.
Client approval: always. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: landing-page-spec, copy-deliverable, design-deliverable,
measurement-plan.

#### `qa-report`
Service: website. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: landing-page-build, landing-page-spec, measurement-plan.
