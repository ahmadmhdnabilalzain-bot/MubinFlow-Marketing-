# Template: landing-page-build

Artifact id `landing-page-build`. Produced by the web developer, signed
off by the operations-manager; a person releases it. Reviewed by the
cro-specialist and the seo-specialist. Fill every field; write "Not
known:" and how it will be found, or "Not applicable:" and why, rather
than leave a field empty. Event rows answer the rows of the
`measurement-plan` (event taxonomy of the measurement pack).

```
# Built landing page with tracking (`landing-page-build`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `landing-page-spec` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>, `measurement-plan` v<n>
- Reviews: `cro-specialist`: agree | change | object, <YYYY-MM-DD>
- Sign-off: `operations-manager`, <YYYY-MM-DD>
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>

## Summary
- Staging URL and live URL: addresses; say which is current.
- Build reference: commit or version name and date (`YYYY-MM-DD`).
- Pages and languages: one line each with `lang` and `dir`.

## Inputs used
- Gaps found in the spec, copy or design, who answered, date.

## Stack and reason
- Platform and version: for example static HTML, WordPress 7.1.5.
- Why this choice: one sentence from the build-choice rule.
- Yearly upkeep for the client: amount in AED, or "Not known:".

## Performance
- Budget: HTML, CSS, JavaScript, hero, fonts, third-party requests,
  total, each in KB or a count.
- Lab result (throttled mobile): LCP in s, INP or blocking time in
  ms, CLS, weight in KB, requests; method and date.
- Field data: the three vitals, or "Not known:" until traffic exists.

## Accessibility and language
- Checks run and tools; defects open.
- hreflang pairs; numeral style chosen (Western or Arabic-Indic).

## Form and leads
- Fields and the reason for each; hidden fields; phone format; spam
  controls.
- Destination (CRM, WhatsApp, email), owner as agent id or role,
  failure path.
- Thank-you state and the conversion that fires there.

## Tracking
- Consent behaviour: what waits for the visitor's choice.
- Events: Markdown table, columns Event (the plan's name), Trigger,
  System that records it, Test method, Result.
- Server-side events and de-duplication IDs, or "Not applicable:".
- Container ID and published version name.

## Experiment hooks
- Selectors, flags and exposure events built for an `experiment-plan`,
  or "Not applicable:" and why.

## Search basics
- Title, description, canonical, robots, sitemap status, schema.

## Restore point and rollback
- Restore point: where and when (`YYYY-MM-DD HH:MM`).
- Rollback steps and time in minutes.

## Maintenance
- Owners of domain, hosting, tags and CRM; renewal dates
  (`YYYY-MM-DD`); link to the hand-over notes.
- Standing release (maintenance mandate) in force, or "None".

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, unfinished work, decisions open, dependencies | agent id | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | point ads at the URL once released | YYYY-MM-DD |
| `seo-specialist` | check the search basics | YYYY-MM-DD |
| `cro-specialist` | start the planned test with the hooks | YYYY-MM-DD |
| `marketing-analyst` | confirm each event reaches its system | YYYY-MM-DD |
```
