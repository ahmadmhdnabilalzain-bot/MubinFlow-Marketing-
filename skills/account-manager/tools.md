# Tools the Account Manager operates

Verified: 2026-12-06. Features and limits change; check the vendor page before
relying on one.

## CRM (HubSpot used as the reference)

- Use: one record per client company; contacts with roles from the stakeholder
  map; deals for renewals and upsells; tickets for escalations and complaints;
  notes for every meeting.
- HubSpot keeps contacts, companies, deals and tickets as standard objects;
  tickets hold support requests with status, priority and logged communication
  [S9].
- Health scores: HubSpot can score records from property values and tracked
  events, with groups such as engagement and support tickets; it needs a Service
  Hub Professional or Enterprise subscription [S10]. If the CRM has no feature,
  keep the score in the account record and recalculate monthly.
- Settings that matter: owner field, renewal date, fee, stakeholder roles,
  health score, last contact date, next review date.
- Pitfall: a CRM with no renewal date or stakeholder roles is a contact list.
  Check it monthly.
- Data: contact lists are personal data (see [UAE considerations](uae.md)).

## Project tool

- Use: briefs, tickets, deliverable versions, approvals, decision trail, change
  orders, client dependencies.
- Approvals: Asana offers an approval task that the approver completes as
  approved, changes requested or rejected, on paid plans [S35]. Whatever the
  tool, an approval needs a named approver, a version and a timestamp.
- Rules: one ticket per request; the client's original words attached; each
  deliverable with a version number; every change order linked to its request.
- Pitfall: approval by comment without a status; use the formal approval step
  for client-facing work.

## Meeting notes and recording

- Google Meet can take notes for a meeting and tells all participants that notes
  are being taken; an administrator can require explicit consent [S11]. Tell the
  client at the start, ask permission, and send your own recap as the record.
  Auto-generated notes may miss decisions or misattribute them; your recap is
  the record.
- Do not record or take AI notes of a client call without their agreement. Never
  record a call that touches regulated or confidential matter unless the client
  agrees in writing.
- Store notes in the project tool, not in personal drives.

## Dashboards and reports

- Looker Studio (the reference): scheduled email sends a report as a PDF
  attachment; frequency, recipient limits and daily quotas depend on the plan
  [S8]. Recipients see a snapshot, not live data, so state the refresh time.
- Use: the Marketing Analyst builds; you check against the
  [Dashboard review](checklists/dashboard-review.md) and agree who receives it.
- Pitfall: sharing a live link with a client who then compares numbers that have
  since moved. Send a dated PDF with the report.

## Business messaging

- WhatsApp Business: a business may send free-form replies only within 24 hours
  of the user's last message; outside it, approved templates and the user's
  opt-in are required [S7].
- For client chats, use the business number on a business account, not personal
  numbers; keep group membership current.
- Pitfall: relying on chat as the record. Copy decisions to the project tool.

## Calendar and email

- Shared calendar for client meetings with agenda attached.
- Email: one thread per topic; subject lines that carry the decision needed
  ("Decision needed by Thu: acne claims v2").
- Templates: store the `client-update`, `account-plan` and `escalation`
  templates where the team can find them.

## What a program can do

Tool APIs let a program read and write records: create CRM notes and tickets,
post to project tasks, pull reports. An agent should log every client decision
through those APIs and never send client messages by them: the inbox is the
only route (see Acting alone).

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a person does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: twelve looks a task at the client's pages and six at a rival's
  own website, a failed look counted; 45 seconds a look; up to four
  pictures. Only the client's own site, a link given at intake, and a
  rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at
  no rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.
