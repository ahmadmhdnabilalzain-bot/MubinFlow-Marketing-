# The product policy map, part 9

Part 9 of 9.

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
