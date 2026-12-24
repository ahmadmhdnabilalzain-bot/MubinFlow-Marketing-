# UAE data protection in reports

Use before a dashboard, export or warehouse table holds anything about
a person. The working rules for reports are in
[personal data in reports](../../frameworks/personal-data-reports.md);
this file adds the choices for data sets and tools. The law itself is in
the `compliance` pack; where it is not clear, leave the data out and go on.

Decision rule: report counts and rates; keep identifiers in the
client's own system; where a person-level table is needed, drop direct
identifiers, hash the join key, restrict access by name and set a
deletion date, and record who agreed.

## What the law is, in short
- Federal Decree-Law 45 of 2021 on personal data protection, in force
  from 2 January 2022, covers processing by electronic means, requires
  consent unless an exception applies, gives owners rights to correct,
  restrict and stop processing, and sets terms for transfer abroad
  [S9612]. This is a description of practice checked against the
  official source of the day; no claim of compliance is made.
- Free zones may run their own regimes; the compliance pack names them.
  Health data has its own rules.

## Method
- Rule: classify each column as direct identifier (name, phone, email,
  Emirates ID), pseudonymous id (`user_pseudo_id`, hashed email) or
  non-personal; reports use the last only.
- Starting point: small-cell rule, group any cell under 10 people
  `[judgment]`.
- Location: say where data sits (BigQuery region, local drive) in the
  hand-off note; a move across borders is for the client's adviser.
- Access: named users, no "anyone with the link", expiry on shares.
- Retention: delete raw extracts after the reporting run; keep
  aggregates.
- Vendor tools: Clarity, BigQuery and Looker Studio each hold data;
  list them in the data map the client holds.

## Traps
- Treating a hashed email as anonymous; it still singles a person out.
- A dashboard filter that lets a viewer narrow to one customer.
- Customer lists emailed as attachments.
- Putting a name or phone in a campaign parameter.

## Choosing
- Aggregate-only report: fits every client report; does not fit a
  customer-service tool.
- Hashed-key person table: fits joins for lists and uplift tests; needs
  the client's written basis and access limits.
- Raw person-level export to the agency: fits nothing in a report;
  leave it with the client.

Not run here: no legal source beyond the portal page was read; the
full decree text is Arabic only and was not read.

Sources: [S9612], [S9601].
