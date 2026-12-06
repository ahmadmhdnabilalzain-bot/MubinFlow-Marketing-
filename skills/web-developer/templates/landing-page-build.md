# Template: landing-page-build

Artifact id `landing-page-build`. Produced by the web developer, signed
off by the operations-manager; a person releases it. Fill every field;
write "none" rather than leave a field empty. Event rows answer the
rows of the `measurement-plan` (see the event taxonomy in the
measurement pack).

```
# Landing page build (`landing-page-build`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `landing-page-spec` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>, `measurement-plan` v<n>
- Reviews: <agent-id>: agree | change | object, <date>
- Sign-off: `operations-manager`, <date>
- Client approval: <name and role>, <date>, <where the proof is>
- Release: <who>, <date>, level <n> | standing release <name>

## 1. Summary
- Page URL (staging / live): senior fills both; says which is current.
- Build date, builder, version or commit: exact reference.
- Pages and languages: list with `lang` and `dir`.

## 2. Inputs used
- Gaps found and who answered: list with dates.

## 3. Stack and reason
- Platform and version: e.g. static HTML, WordPress 7.1.5.
- Why this choice (build-choice rule): one sentence.
- Yearly upkeep for the client in AED: figure from the
  operations-manager, or "to confirm".

## 4. Performance
- Budget (HTML, CSS, JS, hero, fonts, third-party count, total).
- Measured (lab, throttled mobile): LCP, INP or blocking time, CLS,
  weight, requests; method and date.
- Field data: when available; "not yet" otherwise.

## 5. Accessibility and language
- Checks run and tools; defects open.
- hreflang pairs; numeral style chosen.

## 6. Form and leads
- Fields and reasons; hidden fields; phone format; spam controls.
- Destination (CRM, WhatsApp, email), owner, failure path.
- Thank-you state and the conversion that fires there.

## 7. Tracking
- Consent behaviour: what waits.
- Events table, one row per `measurement-plan` event: name (the
  plan's name is the key), trigger, system that records it, test
  method, result.
- Server-side events and de-duplication IDs.
- Container IDs and published version name.

## 8. Search basics
- Title, description, canonical, robots; sitemap status.

## 9. Restore point and rollback
- Restore point: where, when.
- Rollback steps and time.

## 10. Maintenance
- Link to hand-over notes; owners of domain, hosting, tags, CRM.
- Renewal dates; maintenance plan; the standing release (maintenance
  mandate) in force, if any.

## Open items
| Item | Owner | Due |
| Risks, unfinished work, decisions still open, dependencies | | |

## Hand-off
| To | What they do next | By |
| Operations-manager: sign-off; ppc-specialist: URL live | | |
```
