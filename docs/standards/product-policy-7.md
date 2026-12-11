# The product policy map, part 7

Part 7 of 8.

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
Client approval: always. Release: yes, by person.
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
Needs: landing-page-spec, measurement-plan, copy-deliverable
(page-carries-copy), design-deliverable (page-carries-designs).

#### `qa-report`
Service: website. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: landing-page-build, landing-page-spec, measurement-plan.

#### `proposal`
Service: agency-only. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: not in the product.
Needs: none.

#### `security-questionnaire-answers`
Service: agency-only. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: not in the product.
Needs: none.

#### `resource-confirmation`
Service: agency-only. Cadence: once.
Client approval: none. Release: no.
Screen: not in the product.
Needs: proposal, client-brief, access-checklist, onboarding-pack.

#### `ops-review`
Service: agency-only. Cadence: monthly.
Client approval: none. Release: no.
Screen: not in the product.
Needs: task-log, status-report.

#### `agency-scorecard`
Service: agency-only. Cadence: monthly.
Client approval: none. Release: no.
Screen: not in the product.
Needs: client-report, ops-review.

#### `account-plan`
Service: agency-only. Cadence: quarterly.
Client approval: none. Release: no.
Screen: not in the product.
Needs: client-report, engagement-log, agency-scorecard.

#### `effectiveness-case`
Service: agency-only. Cadence: quarterly.
Client approval: none. Release: no.
Screen: not in the product.
Needs: measurement-plan, client-report.

#### `logo-brief`
Service: logo-identity. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: client-brief.
