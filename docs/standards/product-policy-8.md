# The product policy map, part 8

Part 8 of 9.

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

#### `assessment-paid`
Service: paid. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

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
Needs: paid-media-plan, copy-deliverable, usage-report, design-deliverable
(campaign-uses-media), keyword-map (campaign-is-search).

#### `paid-report`
Service: paid. Cadence: weekly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: measurement-plan.

#### `assessment-search`
Service: search-optimisation. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `seo-audit`
Service: search-optimisation. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, access-checklist, measurement-plan.

#### `seo-change-set`
Service: search-optimisation. Cadence: monthly.
Client approval: none. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: seo-audit, keyword-map, usage-report.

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

#### `assessment-lifecycle`
Service: email-and-messaging. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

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
Needs: marketing-strategy, measurement-plan, lifecycle-map, usage-report,
copy-deliverable (email-carries-copy), design-deliverable
(email-carries-designs), arabic-brand-sheet (piece-carries-arabic).

#### `lifecycle-report`
Service: email-and-messaging. Cadence: monthly.
Client approval: none. Release: no.
Screen: none.
Needs: lifecycle-map, email-campaign.

#### `assessment-conversion`
Service: conversion. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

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

#### `assessment-website`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `landing-page-build`
Service: website. Cadence: per-campaign.
Client approval: always. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: landing-page-spec, measurement-plan, usage-report, copy-deliverable
(page-carries-copy), design-deliverable (page-carries-designs).

#### `qa-report`
Service: website. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: landing-page-build, measurement-plan, landing-page-spec
(qa-covers-landing-page).

#### `website-brief`
Service: website. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: assessment-website, client-brief, marketing-strategy.

#### `website-concept`
Service: website. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: client-brief, council-record, assessment-website (site-is-upgrade),
logo-routes (brand-is-none), brand-guidelines (brand-guidelines-ordered).

#### `council-record`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, assessment-website (site-is-upgrade).

#### `website-concept-pictures`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-concept, logo-routes (brand-is-none), brand-guidelines
(brand-guidelines-ordered).

#### `website-motion-choice`
Service: website. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: website-concept-pictures.

#### `website-copy`
Service: website. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: queue, with the action it feeds.
Needs: website-concept, arabic-brand-sheet.

#### `website-visuals`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-concept-pictures, logo-routes (brand-is-none), brand-guidelines
(brand-guidelines-ordered).
