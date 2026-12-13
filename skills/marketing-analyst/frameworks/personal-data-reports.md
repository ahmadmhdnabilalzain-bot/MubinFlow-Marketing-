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
