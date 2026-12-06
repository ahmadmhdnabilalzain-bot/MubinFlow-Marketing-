# Template: landing-page-build

Artifact id `landing-page-build`. Produced by the web developer, signed
off by the operations-manager. Fill every field; write "none" rather
than leave a field empty.

```
# Landing page build: <client> <campaign> <language(s)>

## 1. Summary
- Page URL (staging / live): senior fills both; says which is current.
- Spec version and date: the `landing-page-spec` this meets.
- Build date, builder, version or commit: exact reference.
- Status: draft, in QA, released; one word.

## 2. Inputs used
- Spec, copy, design, measurement-plan: id and version of each.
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
- Languages, `lang` and `dir`, hreflang pairs.

## 6. Form and leads
- Fields and reasons; hidden fields; phone format; spam controls.
- Destination (CRM, WhatsApp, email), owner, failure path.
- Thank-you state and the conversion that fires there.

## 7. Tracking
- Consent behaviour: what waits.
- Events table: name, trigger, platform, test result.
- Server-side events and de-duplication IDs.
- Container IDs and published version name.

## 8. Search basics
- Title, description, canonical, robots; sitemap status.

## 9. Release and rollback
- Restore point: where, when.
- Release steps, time and owner; rollback steps and time.

## 10. Hand-over
- Link to hand-over notes; owners of domain, hosting, tags, CRM.
- Renewal dates; maintenance plan.

## 11. Open items and risks
- Anything unfinished, with owner and date.

## 12. Sign-off
- QA report link; operations-manager decision and date.
```
