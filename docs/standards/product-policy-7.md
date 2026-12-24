# The product policy map, part 7

Part 7 of 9.

#### `logo-not-sold-alone`
Row: arabic-brand-sheet needs marketing-strategy (signed-off).
When: the client did not buy a logo alone.
Holds when in scope: organic-social, paid, paid-social, paid-search,
search-optimisation, search-keywords, email-and-messaging, conversion, website.

## Lifecycle

#### `client-brief`
Service: always. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: intake.
Needs: proposal-draft (came-by-proposal).

#### `access-checklist`
Service: always. Cadence: once.
Client approval: none. Release: yes, by agent (account-manager).
Screen: setup.
Needs: client-brief.

#### `onboarding-pack`
Service: always. Cadence: once.
Client approval: none. Release: yes, by agent (account-manager).
Screen: setup.
Needs: client-brief, access-checklist.

#### `arabic-brand-sheet`
Service: always. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: strategy.
Needs: client-brief, marketing-strategy (logo-not-sold-alone).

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

#### `agency-recommendation`
Service: always. Cadence: once.
Client approval: always. Release: yes, by client.
Screen: recommendation.
Needs: client-brief, assessment-social, assessment-copy, assessment-design,
assessment-arabic, marketing-strategy, content-calendar, cost-model, win-plan
(win-plan-needed), assessment-search (assessment-search-sold), assessment-paid
(assessment-paid-sold), assessment-conversion (assessment-conversion-sold),
assessment-lifecycle (assessment-lifecycle-sold), assessment-website
(assessment-website-sold).

#### `win-plan`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief, assessment-social, assessment-copy, assessment-design,
assessment-arabic, assessment-search, assessment-paid, assessment-conversion,
assessment-lifecycle, assessment-website.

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
Client approval: always. Release: yes, by client.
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
Needs: client-brief, proposal-draft, marketing-strategy.

#### `request-routing`
Service: always. Cadence: on-event.
Client approval: always. Release: yes, by client.
Screen: change.
Needs: proposal-draft, roadmap-90d, work-request, service-plan
(service-sold-alone).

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
Client approval: always. Release: yes, by client.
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
approved-message-flow, released-paid-plan. Release: yes, by client.
Screen: batch.
Needs: creative-brief, creative-direction, brand-guidelines, arabic-brand-sheet
(piece-carries-arabic).

#### `design-deliverable`
Service: always. Cadence: per-campaign.
Client approval: unless-standing, waived by released-content-calendar,
released-paid-plan. Release: yes, by client.
Screen: batch, handover.
Needs: creative-brief, creative-direction, brand-guidelines,
agency-recommendation, copy-deliverable (asset-carries-copy), generation-plan
(piece-is-generated), arabic-brand-sheet (piece-carries-arabic), logo-routes
(logo-sold-alone).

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
