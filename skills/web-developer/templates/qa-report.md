# Template: qa-report

Artifact id `qa-report`. Produced by the web developer, signed off by
the operations-manager. Each line needs evidence: a screenshot, a tool
output, a log or a URL. A line without evidence is "not tested".

```
# QA report: <client> <page or site> <build version>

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
- Per event: preview result (count), debug view result, platform
  helper result, consent denied result, reload result.
- Tools and versions used; test traffic excluded.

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
- Table-style list: id, severity, where, evidence, owner, status.

## 15. Decision
- Release recommendation; conditions; operations-manager decision,
  date.
```
