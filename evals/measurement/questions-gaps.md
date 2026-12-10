# Shared-gap questions

### Q1. What identifiers must a CRM store to send an offline sale to GA4?
- answer: The GA client_id (and session_id, click ids, consent state)
  captured at form submit. Without a session_id or matching profile the
  event reports as "(unassigned imported)".
- file: skills/measurement/offline-events-to-ga4.md

### Q2. What is the time window for an imported event's timestamp?
- answer: Within the previous two calendar days plus today; otherwise
  the upload time is used. Reports can lag up to 24 hours.
- file: skills/measurement/offline-events-to-ga4.md

### Q3. What must be set before a session-recording tool goes live?
- answer: Consent gating (for example Clarity consent mode), masking of
  inputs and personal areas, excluded pages, limited retention and
  access, and a privacy notice naming the tool.
- file: skills/measurement/replay-and-heatmap-consent.md

### Q4. How should a panel tool's competitor traffic number be used?
- answer: As rank and direction in a rounded range, calibrated against
  sites with first-party data, triangulated; never as a level or a
  forecast input.
- file: skills/measurement/panel-traffic-estimates.md
