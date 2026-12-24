# Template: proposal

Artifact `proposal`, the costed one that goes to the client; it
needs the signed-off `cost-model`, and the scope-only
[proposal draft](proposal-draft.md) comes first. Producer: Managing
Director. No sign-off step:
run [proposal checks](../checklists/proposal-checks.md) first. Parts
and their reasons are in [anatomy](
../frameworks/proposal-and-sow-anatomy.md). Short form (fee under AED
5,000 or one project): fill Situation, Scope of work, Exclusions, Fees
and billing and Terms, and write "Not applicable:" and why elsewhere.
The Costing Analyst's cost sheet is attached for the file and kept
internal, never in this document; the client sees kinds and counts of
pieces only ([pricing playbook](../playbooks/pricing-and-packaging.md)).

The agent ids in this shape are our own record. The client's copy carries
no agent id, file path or tool name anywhere (4bn): write job titles.

```
# Proposal (`proposal`)

- Client: client legal name as on its trade licence, and emirate
- Client particulars for the quotation and invoice, from the licence:
  registered address, licence number, issuing authority, and the TRN
  where VAT-registered ("Not known:" when not given)
- Version: v<n>, <YYYY-MM-DD> issued
- Author: `managing-director`
- Status: draft | in review | signed off | released | superseded
- Built from: `client-brief` v<n> if one exists; else discovery notes
- Client approval: signer's name and role, <YYYY-MM-DD>, where the
  signed copy is kept
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Release: who sent it, <YYYY-MM-DD>, level <0 | 1 | 2>; a price or
  contract term is never a standing release

## Situation
Whatever the client gave is written as given. A field the client did
not give reads "not set"; never fill one with a guess.
Goal: the client's goal in its words, with the number and the date.
Baseline: today's figures with source and date, or "Not known:" and
how it will be found (asked in intake).
Constraints: budget in AED, season, sector rules, capacity, approvals.
Value check: contribution of the expected result against fee plus media
(method in the measurement pack).

## Approach
Moves: three to five, each a verb phrase ending in the measure it moves.
Why this: one line the client's finance lead would accept.

## Scope of work
Deliverables: a table, one row per deliverable: deliverable | count |
frequency | format.
Phase 0: scope, or Not applicable (no paid diagnostic is sold).
Service levels: reply time in business days; report date each month.
Languages: those the client chose (5bf); Arabic passes the gate (4me).

## Assumptions
Access and assets: what the client provides, by <YYYY-MM-DD> or days.
Approvals: client approver (named), turnaround in days, feedback rounds.
Third parties: platform, tool and vendor facts the price depends on.

## Exclusions
Named items that look included but are not: media spend, production,
licences, translation, events, anything the client asked about.

## Timeline
Start trigger: what starts the work.
First deliverable: what it is and <YYYY-MM-DD>.
First report: <YYYY-MM-DD>.
Review point: day 90, <YYYY-MM-DD>.
Decision at the review point: what is decided then, on which measure.

## Fees and billing
Filling note (never printed): each fee is the owner's fixed price; keep
the sheet's date in the file, not here. The client sees amounts, never
the sheet or any cost (LEDGER 4bh).
Fee model: package | project.
Fees: plain amounts in AED; no VAT is charged.
At cost, not multiplied: permits, third-party licences, printing, or
Not applicable. Ad spend is the client's own, never on this page's
totals.
Billing date (the full amount is paid in advance, no deposit, 4qs),
method. No payment term: nothing starts unpaid.
Media: budget in AED a month, paid by the client direct to the platform.
Performance element: Not applicable (no results bonus is offered).
Price changes: only by the owner, at the changed scope.
Valid until: <YYYY-MM-DD> (30 days from issue).

## Change control
How extra work is raised, estimated, approved and billed: a new order, paid
first; the client's named approver.

## Governance and smart-tool use
Contacts: named person and role on each side, one per line; the role is
the job title, never an agent id or how often they act.
Updates: written, in the client's app and email, and how often. No
meetings or calls.
Report date and escalation route.
Smart-tool use, one line only: "The work is made and checked by our smart
system; nothing goes out before your approval where you approve." No agents,
automated readers, package names, counts or release level: those stay in our
own file (4bn).

## Terms
Term in months; no auto-renewal; no cancellation or client notice
period (paid in advance); exit handover as a number of working days.
Ownership of accounts, content and data; licence of agency tools.
Confidentiality; data protection (who processes what, on whose
instructions); liability limit in AED or months of fees.
Governing law and forum, or "Not known:" and who confirms by when.

## Open items
| Item | Owner | Due |
|---|---|---|
| risk, open question or dependency, one row each | agent id | date |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `account-manager` and `client-onboarding` | start onboarding | date |
| `operations-manager` | confirm resources from scope and fee | date |
```
