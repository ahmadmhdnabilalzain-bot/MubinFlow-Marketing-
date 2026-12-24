# Framework: personal data in reports and exports

Verified: 2026-12-06.

## When to use
Before any dashboard, export, report, share link or automated email
that touches leads, patients, customers, staff or comments.

## Principles
- A report needs counts and rates, not people. Aggregate to a level
  where no one can be picked out.
- The UAE federal personal data law, Federal Decree-Law 45 of 2021,
  applies to processing by electronic means and sets consent, rights
  and grounds for processing [S41][S42]. Its status, as at 25
  November 2026, is in the [compliance](../../compliance/SKILL.md) pack
  (data protection file); treat obligations as uncertain and apply
  data minimisation by default.
- Free zones run their own regimes; ADGM requires controllers to
  register with its Office of Data Protection [S44]. Health data has
  its own federal law [S41]. Sahaab is a healthcare provider: patient
  details never appear in any report.
- The analyst processes on the client's behalf; the Account Manager
  confirms the data-sharing basis with the client.
- Consent rules for advertising, and the platforms' own policies, are
  in the [compliance](../../compliance/SKILL.md) pack.

## Rules for the analyst
Before you escalate an exposure, read the task history: one already
escalated is noted with its date, not repeated
([escalation record](escalation-record.md)).
1. **Aggregate.** No row-level names, phone numbers, emails, WhatsApp
   numbers, addresses, Emirates ID, medical details in dashboards or
   decks. Cells with fewer than 10 people are grouped `[judgment]`.
2. **Hash if you must join.** If a join across systems needs an
   identifier, join in the warehouse or CRM on a hashed or internal id,
   and keep the key out of the report.
3. **Lead lists stay in the CRM.** Reports show counts by source and
   stage.
4. **Screenshots and exports.** Check them for names in comments, form
   previews and URL parameters containing emails.
5. **URL hygiene.** Never place personal data in UTM or query
   parameters; analytics platforms forbid sending personally
   identifiable data and URLs get stored and shared.
6. **Share carefully.** A dashboard link with "anyone with the link" is
   a publication. Use named access, expiry, and remove when the
   engagement ends.
7. **Email.** Scheduled reports go to named agency addresses; the
   Account Manager forwards to the client.
8. **Retention.** Keep raw exports for the shorter of the plan's period
   and the client's rule; delete downloaded extracts after use.
9. **Enhanced conversions and uploads** send hashed first-party data to
   ad platforms [S119]; only with the client's documented consent basis
   and the Account Manager's sign-off.
10. **Incident.** If personal data appears in a shared report, stop
    sharing, tell the Account Manager at once, record what, where and
    who saw it. Do not delete evidence.

## Worked mini-example
Daleel's dispatcher sends a spreadsheet of calls with customer names
and addresses. The analyst keeps it in the CRM folder, reduces it to
date, area, job type and source in a clean table, drops names, and
reports bookings by area with groups under 10 merged into "other".

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Re-read 2026-12-14 [S14126][S14107]
- **Analytics pages.** Google's PII page says the page URL and title are
  collected on every view and often carry personal data by accident:
  both the path and the parameters must be free of it. Admin data
  redaction removes email addresses on a best-effort basis and the query
  parameters you list, on web data streams, with no code. Text typed by
  visitors into search boxes and forms must be cleaned before it is sent
  [S14126]. "Best effort" means redaction is a net, not a clearance:
  fix the source URLs.
- **UAE.** The government portal describes Federal Decree-Law 45 of
  2021 as in force from 2 January 2022, with consent as the general
  basis for processing and rights to correct and restrict, and names the
  UAE Data Office as the federal regulator [S14107]. The analyst
  reports; where the law is not clear, leave the data out and go on.

## Methods
1. **Small-cell rule, run.** Before any breakdown goes out, count people
   per cell; merge any cell under 10 into "other" `[judgment]`. Test:
   run the breakdown with one more dimension; if a cell drops under 10,
   remove the dimension. Trap: merging only in the chart and leaving the
   table behind it.
2. **URL scan.** Search exported page paths and titles for "@", long
   digit runs and name patterns; fix at the source and add the
   parameter to redaction.
3. **Join on a key, publish without it.** Hashed or internal ids stay
   in the warehouse; the report holds counts.
4. **Share audit.** List every live link to each dashboard monthly;
   remove "anyone with the link" and ex-staff.
5. **Incident note.** Record what, where, who saw it, when stopped
   ([incident note](incident-note-format.md)).

## Decision rules
1. No row-level personal data in any client-facing artefact.
2. A free-text field is personal data until proven otherwise.
3. Health data is never in a report, even aggregated below 10.
4. Enhanced conversion uploads need the client's written basis and
   sign-off.
5. Delete downloaded extracts after use, except the evidence of an
   incident.

## Traps
- A screenshot with a name in a comment thread.
- A UTM carrying an email.
- Redaction treated as the control instead of fixing the URL.
- Breakdowns by area, age and job type that single out one person.
- A scheduled email that reaches a forwarded list.

## Choosing
- Aggregation: fits any report; cell-merging fits small bases.
- Hashed join: fits a warehouse with an owner who holds the key; not a
  sheet shared widely.
- Named access with expiry: fits any dashboard; public links fit
  nothing with client data.
- Redaction in Analytics: fits a stream with legacy URLs; fixing the
  tagging fits any new build.
Choose the lightest control that makes re-identification impossible,
then record who confirmed the basis.

Sources: [S41], [S42], [S44], [S14126], [S14107].
