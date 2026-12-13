# The product policy map, part 8

Part 8 of 8.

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

#### `cost-model`
Service: agency-only. Cadence: on-event.
Client approval: none. Release: no.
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
Needs: client-report, agency-scorecard, engagement-log (agency-handles-replies).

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

#### `logo-routes`
Service: logo-identity. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: concepts.
Needs: logo-brief, arabic-brand-sheet (mark-carries-arabic).

#### `business-kit`
Service: logo-identity. Cadence: once.
Client approval: unless-standing, waived by template-reexport-rules. Release:
yes, by person.
Screen: queue, with the action it feeds.
Needs: brand-guidelines, logo-routes.

#### `service-plan`
Service: standalone. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: order.
Needs: client-brief.

#### `service-update`
Service: standalone. Cadence: weekly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: service-plan.
