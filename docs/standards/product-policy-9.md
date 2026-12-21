# The product policy map, part 9

Part 9 of 9.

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

#### `service-update`
Service: standalone. Cadence: weekly.
Client approval: none. Release: yes, by show.
Screen: shown to the client.
Needs: service-plan, usage-report.
