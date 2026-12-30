# The product policy map, part 7

Part 7 of 7.

#### `assessment-website`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: client-brief.

#### `qa-report`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-build, measurement-plan.

#### `cro-audit`
Service: website. Cadence: once.
Client approval: none. Release: no.
Screen: none.
Needs: website-build.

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
