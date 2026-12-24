# CRO tooling plan: Zahra Fitness Studio (fictional)

Verified: 2026-12-13

- Client: Zahra Fitness Studio, a ladies gym in Ajman with a trial-class page
- Route: [CRO tool build](../../playbooks/cro-tool-build.md)
- Question: which part of the trial page loses visitors on a phone?

## Plan (read by the checker)

```json
{
  "clarity": {
    "masking": "strict",
    "personalData": true,
    "formsRecorded": true,
    "projectsPerSite": 1,
    "heatmapSessions": 420,
    "mergedDevices": false,
    "loadsBeforeConsent": false
  }
}
```

## Why each setting

- Strict: the trial form asks for health notes; that field is never
  recorded (masked by element) and masking cannot be applied later
  [S4202].
- The tag fires only after the visitor opts in.
- 420 sessions behind the mobile map: enough to read direction, not
  to size an effect [judgment].
- Traffic is about 900 visits a month, so no A/B test is planned; the
  fix is made and read before and after, marked as such
  ([low traffic](../../playbooks/low-traffic-pages.md)).
- Heatmap types used: click and scroll [S4203].

## Non-expert version

At this size a split test would take too long. We watch, fix the
clear problems, and compare the weeks before and after.
