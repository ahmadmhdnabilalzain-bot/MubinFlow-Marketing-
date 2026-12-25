# CRO tooling plan: Dalal Dates Shop (fictional)

Verified: 2026-12-13

- Client: Dalal Dates Shop, an online dates and gifts shop serving the UAE
- Route: [CRO tool build](../../playbooks/cro-tool-build.md)
- Question: does a clearer delivery promise on the product page raise orders?

## Plan (read by the checker)

```json
{
  "clarity": {
    "masking": "balanced",
    "personalData": false,
    "formsRecorded": false,
    "projectsPerSite": 1,
    "heatmapSessions": 2500,
    "loadsBeforeConsent": false
  },
  "test": {
    "visitsPerArm": 26000,
    "requiredPerArm": 24000,
    "weeklyVisitsPerArm": 6500,
    "weeks": 4,
    "sequential": true,
    "stopOnFirstSignificant": true,
    "primaryMetric": "orders per visitor",
    "guardrails": [
      "page speed",
      "refund rate"
    ],
    "srmCheck": true,
    "newVisitorShare": 0.7
  }
}
```

## Why each setting

- Balanced masking: product pages hold no personal data, so numbers
  and emails stay hidden by default and the rest is readable [S4202].
- Sequential testing is on because the owner wants to check weekly
  [S4207]; stopping on the first significant look is then allowed.
- 24,000 visits per arm from baseline and the smallest change worth
  acting on; four whole weeks cover each weekday equally.
- CUPED left off: most visitors are new, so there is little history
  [S4208].
- Split check before any reading; guardrails speed and refunds.
- The recording tag fires only after the visitor opts in.

## Non-expert version

We test one change: a clear delivery promise. We decide the number
of visitors needed first; we stop early only when the rule set in
advance says so, not on a lucky day.
