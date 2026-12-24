# The product policy map, part 8

Part 8 of 9.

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

#### `assessment-lifecycle`
Service: email-and-messaging. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `lifecycle-map`
Service: email-and-messaging. Cadence: quarterly.
Client approval: always. Release: yes, by client.
Screen: plan.
Needs: marketing-strategy, measurement-plan, access-checklist.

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
Client approval: always. Release: yes, by client.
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
Client approval: always. Release: yes, by client.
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
Client approval: always. Release: yes, by client.
Screen: queue, with the action it feeds.
Needs: assessment-website, client-brief, marketing-strategy.

#### `website-concept`
Service: website. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: queue, with the action it feeds.
Needs: client-brief, council-record, assessment-website (site-is-upgrade),
logo-routes (brand-is-none), brand-guidelines (brand-guidelines-ordered).

#### `concept-preview`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: council-record.

#### `concept-cards`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `card-preview`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: concept-cards.

#### `council-record`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, assessment-website (site-is-upgrade).

#### `website-concept-pictures`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-concept, concept-preview, logo-routes (brand-is-none),
brand-guidelines (brand-guidelines-ordered).

#### `website-motion-choice`
Service: website. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: queue, with the action it feeds.
Needs: website-concept-pictures.

#### `website-copy`
Service: website. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: queue, with the action it feeds.
Needs: website-concept, arabic-brand-sheet.

#### `website-visuals`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-concept-pictures, logo-routes (brand-is-none), brand-guidelines
(brand-guidelines-ordered).

#### `website-design`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-visuals, website-copy.

#### `website-motion`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-design, website-motion-choice.

#### `website-build`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-copy, website-visuals, website-design, measurement-plan,
website-brief, website-motion-choice, website-motion (motion-is-moving).

#### `website-launch`
Service: website. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: queue, with the action it feeds.
Needs: website-build, qa-report, usage-report.

#### `proposal`
Service: agency-only. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: not in the product.
Needs: cost-model.

#### `proposal-draft`
Service: agency-only. Cadence: once.
Client approval: none. Release: no.
Screen: not in the product.
Needs: none.

#### `cost-model`
Service: agency-only. Cadence: on-event.
Client approval: none. Release: no.
Screen: not in the product.
Needs: generation-plan, production-plan.

#### `security-questionnaire-answers`
Service: agency-only. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: not in the product.
Needs: none.

#### `resource-confirmation`
Service: agency-only. Cadence: once.
Client approval: none. Release: no.
Screen: not in the product.
Needs: agency-recommendation, client-brief, access-checklist, onboarding-pack.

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
Needs: client-report, agency-scorecard, engagement-log (agency-handles-replies).

#### `effectiveness-case`
Service: agency-only. Cadence: quarterly.
Client approval: none. Release: no.
Screen: not in the product.
Needs: measurement-plan, client-report.

#### `email-campaign`
Service: agency-only. Cadence: per-campaign.
Client approval: always. Release: yes, by client.
Screen: not in the product.
Needs: marketing-strategy, measurement-plan, lifecycle-map, usage-report,
copy-deliverable (email-carries-copy), design-deliverable
(email-carries-designs), arabic-brand-sheet (piece-carries-arabic).

#### `logo-brief`
Service: logo-identity. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: queue, with the action it feeds.
Needs: client-brief.

#### `logo-routes`
Service: logo-identity. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: concepts.
Needs: logo-brief, arabic-brand-sheet (mark-carries-arabic).

#### `business-kit`
Service: logo-identity. Cadence: once.
Client approval: unless-standing, waived by template-reexport-rules. Release:
yes, by client.
Screen: queue, with the action it feeds.
Needs: brand-guidelines, logo-routes, usage-report.

#### `service-plan`
Service: standalone. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: order.
Needs: client-brief.
