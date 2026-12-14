# CRO tooling plan: Najm Skin Clinic (fictional)

Verified: 2026-12-13

- Client: Najm Skin Clinic, a skin clinic in Dubai, Arabic and English
- Route: [CRO tool build](../../playbooks/cro-tool-build.md)
- Question: why do visitors start the booking form and stop?

## Plan (read by the checker)

```json
{
  "clarity": {
    "masking": "strict",
    "personalData": true,
    "formsRecorded": true,
    "projectsPerSite": 1,
    "heatmapSessions": 1200,
    "loadsBeforeConsent": false
  }
}
```

## Why each setting

- Strict masking: the booking form holds names and phone numbers; only
  admins can change it and a change is not retroactive [S4202].
- Tag fires after the visitor's choice on the client's banner [S4205].
- Tags: language and treatment page; events: `booking_submit`
  [S4204].
- Heatmaps per device and language, 1,200 sessions behind them [S4203].
- No test yet: traffic is under 4,000 visits a month; fix the form
  faults first ([forms](../../playbooks/forms-and-lead-flows.md)).

## Non-expert version

We watch how people use the booking form without ever storing their
details. Names and numbers are hidden before anything is saved.
