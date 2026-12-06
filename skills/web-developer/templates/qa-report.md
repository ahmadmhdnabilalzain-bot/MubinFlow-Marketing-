# Template: qa-report

Artifact id `qa-report`. Produced by the web developer, signed off by
the operations-manager. Reviewed by the seo-specialist and the
cro-specialist. Each line needs evidence: a screenshot, a tool output,
a log or a URL. A line without evidence is "Not known:" and how it
will be found. The automated UX check report is the last section.

```
# Pre-launch QA: tracking, links, speed, access (`qa-report`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `landing-page-build` v<n>, `landing-page-spec` v<n>,
  `measurement-plan` v<n>
- Reviews: `seo-specialist`: agree | change | object, <YYYY-MM-DD>
- Sign-off: `operations-manager`, <YYYY-MM-DD>

## Scope
- URLs tested, environment (staging or live), date, tester.
- Not tested and why.

## Result
- One of: pass, pass with accepted defects, fail; counts of blocker,
  major and minor defects.

## Devices and browsers
- Row per device, browser and width: result and evidence.

## Links and buttons
- Crawl summary; broken items; manual checks of tel and WhatsApp.

## Forms
- Cases: valid, invalid, empty, Arabic, long, duplicate, spam.
- Per case: result, CRM record seen, notification time in seconds.

## Tracking
- Per plan event: preview count, debug view, platform helper, consent
  denied, reload; tools and versions; test traffic excluded.

## Speed
- Method (throttled mobile), LCP in s, INP or blocking time in ms,
  CLS, weight in KB, requests against the budget; field status.

## Accessibility
- Automated tool and result; keyboard, 200% zoom, screen reader; the
  six common failure categories.

## Language and direction
- Arabic and English layout, switch, mixed-direction text.

## Search basics
- Title, description, canonical, robots, hreflang, schema, redirects.

## Security and privacy
- HTTPS, headers, cookies after reject, scripts register, secrets.

## Content match
- Price, offer, phone, address and claims against the approved copy.

## Rollback
- Restore point, rollback steps, time in minutes, tested yes or no.

## Defects
- Markdown table, columns Id, Severity (blocker, major, minor), Where,
  Evidence, Owner, Status.

## Automated UX checks
- Latest run date and the report in the format of the playbook.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Accepted defects, risks, decisions open | agent id | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | start or hold the campaign per the result | YYYY-MM-DD |
| `cro-specialist` | read the speed and accessibility results | YYYY-MM-DD |
| `seo-specialist` | read the search basics and crawl results | YYYY-MM-DD |
| `marketing-analyst` | use the tracking test log | YYYY-MM-DD |
```
