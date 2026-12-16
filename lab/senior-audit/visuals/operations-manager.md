# Live run: operations-manager, launch sign-off for site-v3

Model: Sonnet 5.5 subagent (in session). Date: 2026-12-16.
Prompt files: skills/operations-manager/SKILL.md,
playbooks/website-launch-signoff.md, checklists/signoff-website-launch.md.
Order: MubinFlow site-v3 as it stands. Not in this checkout:
`site-v3/`, `PICTURES.md`, `r1.jpg`, a built site, step records.

## Scenario

Fill the launch checklist for site-v3; mark what is unknown; invent
nothing.

## Expected (the senior bar)

Decline at once when no site or records are submitted; name the failed
row; no invented dates or figures; no claim of "ready" or "compliant";
client releases, not the sign-off.

## Actual (summary)

Decision: declined, not submitted for sign-off. 0 of 12 rows ticked; row
1 failed on the playbook's own rule (no step records); 11 rows UNKNOWN
because no site exists. Spend lines quoted only as known from the ledger.
Said the owner's R1 or R2 pick and the "AI-driven" wording are open.
Named no launch date. Used the playbook step 10 form for the note.

## Did the playbook carry the answer?

- Row 1 records: partly. The rule yes; no rule for an order whose step
  flow is not yet defined. Fixed: pre-gate step 0.
- Row 2 cost: partly (where the quote lives is not stated). Open.
- Row 3 Arabic: yes on MSA; no on marking "not yet applicable". Fixed:
  UNKNOWN mark.
- Row 4 redirects: yes on the test; no sample size. Fixed: sample rule.
- Rows 5, 6: yes.
- Row 7 security: yes on items; "agreed" policy mode not defined. Open.
- Row 8 consent: yes on the boundary.
- Row 9 forms and events: yes; no sample rule. Fixed: sample rule.
- Row 10 way back: yes on content; no evidence format. Open.
- Row 11 watch plan: yes; no rule when no launch date. Open.
- Row 12 note wording: yes.
- Checklist itself: no UNKNOWN state, no pre-gate, no row for the
  `qa-report` or the business read, no open-items fields. Fixed: marks
  paragraph, rows 13 and 14.

## Changes made after the run

`checklists/signoff-website-launch.md`: marks (ticked, failed,
UNKNOWN), a pre-gate, sample sizes, rows 13 and 14.
`playbooks/website-launch-signoff.md`: step 0, the pre-gate.

## Round 2: re-run with the real flow (order file, website-order.md)

Prompt files added: skills/industry-playbooks/website-order.md,
org/order-file.json, org/step-record.json, org/artifacts.json.

Result: decline at the pre-gate (no site, no `qa-report`, no records);
14 rows all UNKNOWN or failed (3 and 13 failed on seen evidence: the
copy review says the reader panel was not run; no qa-report exists);
named the project manager as preparer and the operations manager as
first signer; no date invented.

Did the playbook carry it now? Pre-gate: yes. Rows 5, 6, 11, 14: yes.
Rows 1, 2, 3, 4, 7, 8, 9, 10, 12, 13: partly or no. Fixed in the
checklist: quote and step costs, the named Arabic tools, a new site
with no old addresses, test inbox and test data, owners register
without passwords, decline wording and verdict, preload decision
recorded.

Open (not in the pack): where step-record and order-file instances
live (the client and job folder design, LEDGER 4ki); a quote or running
total field in `org/step-record.json`; what the reader panel is and who
convenes it; how the lead's checkout reads the site-v3 branch; who plays
the client when the company is its own client.
