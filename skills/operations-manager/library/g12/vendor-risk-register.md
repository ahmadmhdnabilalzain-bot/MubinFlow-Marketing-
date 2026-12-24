# Vendor and sub-processor risk register

Verified: 2026-12-14

Read when adding a tool, supplier or sub-processor that touches client
or agency data, and at each yearly review. Not legal advice; the owner
settles contract terms and the duties under the data protection law
[S6714].

## Rule

Every tool or supplier that holds, sees or can change client data gets
a row before first use and a grade that sets how often it is
reviewed. Ungraded vendors are not used for client work.

## Register columns (copy into a sheet)

Vendor; service; data held (none, agency, client, personal); where the
data sits and which sub-processors it uses; owner; contract and
renewal date; licence (open source, source-available, paid); exit plan;
security evidence seen and date; grade; next review.

## Grading

- A (high): holds client personal data or can publish for the client.
  Review every 6 months; need a contract with confidentiality,
  breach notice and deletion on exit; security evidence on file.
- B (medium): holds agency or non-personal client data. Yearly.
- C (low): no data. At renewal.

Starting point: grade by the worst data held, then raise one level for
a vendor with no exit route. Depart to a lower grade only with written
reason.

## Licence check

A tool's licence decides what you may do. Examples read today:
Langfuse is MIT except its ee folders [S6704]; n8n's source is under
the Sustainable Use License, which is not an open-source licence, and
its .ee. files need an enterprise licence [S6706]; Vaultwarden is
AGPL-3.0 [S6707]; Uptime Kuma is MIT [S6708]. Record the licence
and its limits in the register; re-read it when the vendor changes it.

## Sub-processors

Keep a list of every sub-processor per client, with country, purpose
and date approved; tell the client before adding one if the contract
says so; offer the list on request. Trap: an AI model provider added
to a workflow without a row.

## Tool review (open-source choice)

Choose open-source tools on three tests: licence fits the use,
upkeep (last release, open security issues, number of maintainers),
fit (does it do the job with the settings you can run). Write the
three answers in the register. Paid tools: name them "needs the
owner" and cost them in [procure to pay](procure-to-pay.md).

## Choosing

- Register in a sheet: fits under 60 vendors. Why not a GRC tool:
  cost and upkeep exceed the benefit.
- Self-hosted tool: fits control over data and a person to patch it.
  Not for a team with no operator. Why not: a neglected server is
  worse than a vendor.
- Vendor questionnaire: fits grade A. Why not for C: effort without
  risk reduction.
