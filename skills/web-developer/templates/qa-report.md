# Template: qa-report

Artifact id `qa-report`. Produced by the web developer, signed off by
the operations-manager. Each line needs evidence: a screenshot, a tool
output, a log or a URL. A line without evidence is "not tested". The
automated UX check report is a section of this artifact.

```
# QA report (`qa-report`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `landing-page-build` v<n>, `landing-page-spec` v<n>,
  `measurement-plan` v<n>
- Reviews: <agent-id>: agree | change | object, <date>
- Sign-off: `operations-manager`, <date>

## 1. Scope
- URLs tested and environment (staging / live); date; tester.
- Not tested and why.

## 2. Result in one line
- Pass, pass with accepted defects, or fail; counts of blocker,
  major and minor defects.

## 3. Devices and browsers
- Row per device, browser and width: result, evidence.

## 4. Links and buttons
- Crawl summary; broken items; manual checks of tel and WhatsApp.

## 5. Forms
- Cases: valid, invalid, empty, Arabic, long, duplicate, spam.
- Per case: result, CRM record seen, notification time.

## 6. Tracking
- Per plan event: preview count, debug view, platform helper,
  consent denied, reload; tools and versions; test traffic excluded.

## 7. Speed
- Method (throttled mobile), LCP, INP or blocking time, CLS, weight,
  requests against budget; field status.

## 8. Accessibility
- Automated tool and result; keyboard, 200% zoom, screen reader;
  six common failure categories checked.

## 9. Language and direction
- Arabic and English layout, switch, mixed-direction text.

## 10. Search basics
- Title, description, canonical, robots, hreflang, schema, redirects.

## 11. Security and privacy
- HTTPS, headers, cookies after reject, scripts register, secrets check.

## 12. Content match
- Price, offer, phone, address, claims vs approved copy.

## 13. Rollback
- Restore point, rollback steps, time estimate; tested yes or no.

## 14. Defects
- id, severity, where, evidence, owner, status.

## 15. Automated UX checks
- Latest run date and the report in the format of the playbook.

## Open items
| Item | Owner | Due |
| Accepted defects, risks, decisions still open | | |

## Hand-off
| To | What they do next | By |
| Operations-manager: sign-off | | |
| ppc, cro, seo, analyst: use the result | | |
```
