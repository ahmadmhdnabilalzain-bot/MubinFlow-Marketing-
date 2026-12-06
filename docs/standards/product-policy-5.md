# The product policy map, part 5

Part 5 of 6.

#### `campaign-is-search`
Row: campaign-build needs keyword-map (signed-off).
When: the campaign is a search campaign.
Holds when in scope: paid-search.

#### `page-from-optimisation`
Row: landing-page-spec needs optimisation-plan (draft).
When: the page comes from an optimisation decision.
Holds when in scope: the producing agent only.

#### `page-changes-existing`
Row: landing-page-spec needs cro-audit (signed-off).
When: the page replaces or changes an existing page.
Holds when in scope: the producing agent only.

#### `email-carries-designs`
Row: email-campaign needs design-deliverable (signed-off).
When: the email carries designed assets.
Holds when in scope: the producing agent only.

#### `channel-runs-lifecycle`
Row: optimisation-plan needs lifecycle-report (signed-off).
When: the client runs that channel.
Holds when in scope: email-and-messaging.

#### `channel-runs-paid`
Row: optimisation-plan needs paid-report (signed-off).
When: the client runs that channel.
Holds when in scope: paid-social, paid-search.

#### `channel-runs-organic-search`
Row: optimisation-plan needs ranking-report (signed-off).
When: the client runs that channel.
Holds when in scope: search-optimisation.

#### `asset-carries-copy`
Row: design-deliverable needs copy-deliverable (draft).
When: the asset carries copy.
Holds when in scope: the producing agent only.

## Lifecycle

#### `client-brief`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: intake.
Needs: proposal.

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

#### `research-dossier`
Service: always. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `marketing-strategy`
Service: always. Cadence: once.
Client approval: always. Release: yes, by person.
Screen: strategy.
Needs: client-brief, measurement-plan, research-dossier.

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
Needs: client-brief, access-checklist.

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
Needs: marketing-strategy, research-dossier.

#### `creative-direction`
Service: always. Cadence: per-campaign.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: creative-brief, marketing-strategy, content-pillars, research-dossier.

#### `creative-brief`
Service: always. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: marketing-strategy, content-pillars, work-request, research-dossier.

#### `review-decision`
Service: always. Cadence: on-event.
Client approval: none. Release: no.
Screen: none.
Needs: none.

#### `copy-deliverable`
Service: always. Cadence: per-campaign.
Client approval: unless-standing. Release: yes, by person.
Screen: batch.
Needs: creative-brief, creative-direction.

#### `design-deliverable`
Service: always. Cadence: per-campaign.
Client approval: unless-standing. Release: yes, by person.
Screen: batch.
Needs: creative-brief, creative-direction, brand-guidelines, copy-deliverable
(asset-carries-copy).

#### `optimisation-plan`
Service: always. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: performance-report, budget-allocation, performance-dashboard,
lifecycle-report (channel-runs-lifecycle), paid-report (channel-runs-paid),
ranking-report (channel-runs-organic-search).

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
Needs: performance-report, paid-report, lifecycle-report.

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
Needs: content-pillars, marketing-strategy.

#### `video-brief`
Service: organic-social. Cadence: monthly.
Client approval: none. Release: no.
Screen: none.
Needs: content-calendar, content-pillars, brand-guidelines.

#### `community-rules`
Service: organic-social. Cadence: quarterly.
Client approval: always. Release: yes, by person.
Screen: plan.
Needs: brand-guidelines, marketing-strategy.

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
