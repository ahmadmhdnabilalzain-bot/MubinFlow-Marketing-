# The product policy map, part 7

Part 7 of 7.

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
Client approval: always. Release: yes, by client.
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

#### `assessment-paid`
Service: paid. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `paid-media-plan`
Service: paid. Cadence: quarterly.
Client approval: always. Release: yes, by client.
Screen: plan.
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
Needs: measurement-plan.

#### `community-rules`
Service: paid. Cadence: quarterly.
Client approval: always. Release: yes, by client.
Screen: plan.
Needs: brand-guidelines, marketing-strategy, arabic-brand-sheet
(piece-carries-arabic).

#### `engagement-log`
Service: paid. Cadence: weekly.
Client approval: none. Release: no.
Screen: none.
Needs: community-rules.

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

#### `assessment-website`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `landing-page-build`
Service: website. Cadence: per-campaign.
Client approval: always. Release: yes, by client.
Screen: queue, with the action it feeds.
Needs: measurement-plan, usage-report, copy-deliverable (page-carries-copy),
design-deliverable (page-carries-designs).

#### `qa-report`
Service: website. Cadence: per-campaign.
Client approval: none. Release: no.
Screen: none.
Needs: landing-page-build, measurement-plan.

#### `cro-audit`
Service: website. Cadence: quarterly.
Client approval: none. Release: no.
Screen: none.
Needs: marketing-strategy, performance-report.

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
Needs: website-concept, arabic-brand-sheet (piece-carries-arabic).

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
