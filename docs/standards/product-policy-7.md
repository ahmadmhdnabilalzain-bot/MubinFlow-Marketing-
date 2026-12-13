# The product policy map, part 7

Part 7 of 8.

#### `change-order`
Service: always. Cadence: on-event.
Client approval: always. Release: yes, by person.
Screen: change.
Needs: proposal, roadmap-90d, work-request, service-plan (service-sold-alone).

#### `brand-guidelines`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: strategy.
Needs: marketing-strategy (logo-not-sold-alone), research-dossier
(logo-not-sold-alone), arabic-brand-sheet (piece-carries-arabic),
arabic-brand-sheet (client-writes-arabic), logo-brief (logo-sold-alone),
logo-routes (logo-sold-alone).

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
Client approval: unless-standing, waived by released-content-calendar,
released-paid-plan. Release: yes, by person.
Screen: batch.
Needs: production-plan, rough-cut, grade-pass, sound-pass, composite-pass
(piece-needs-compositing), copy-deliverable (asset-carries-copy),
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
Needs: performance-report, paid-report (channel-runs-paid), lifecycle-report
(channel-runs-lifecycle).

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
(channel-runs-organic-social), ranking-report (channel-runs-organic-search),
lifecycle-report (channel-runs-lifecycle).

#### `client-report`
Service: always. Cadence: monthly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: performance-report, arabic-brand-sheet (piece-carries-arabic),
paid-report (channel-runs-paid), lifecycle-report (channel-runs-lifecycle).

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

#### `meeting-notes`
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

#### `trend-watch`
Service: organic-social. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: research-dossier.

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
Needs: publishing-log, measurement-plan, engagement-log
(agency-handles-replies).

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
Needs: marketing-strategy, measurement-plan, lifecycle-map, copy-deliverable
(email-carries-copy), design-deliverable (email-carries-designs),
arabic-brand-sheet (piece-carries-arabic).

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
