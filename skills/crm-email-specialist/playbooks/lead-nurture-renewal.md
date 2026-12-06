# Playbook: lead nurture and renewal reminders

Verified: 2026-12-06

Trigger: a lead-generation or B2B client, a service with annual
contracts, or an unworked CRM list. For sales cycles over 30 days also
read [B2B nurture](../frameworks/b2b-long-cycle-nurture.md).

Inputs: `marketing-strategy`, `copy-deliverable`, lead sources, CRM fields,
sales process, approved case material.

## Steps

1. Speed first. Before nurture, fix the first response: send an instant
   acknowledgement (email or WhatsApp) and alert the owner. An HBR study
   as reported found firms contacting a lead within an hour were far
   more likely to qualify it than slower ones [S24]; state it as
   "as reported". Done when a test lead gets a reply under 2 minutes and
   the owner a notice under 5. [judgment]
2. Branch by intent: high (quote, booking, call), medium (guide, webinar,
   price page), low (newsletter). Done when each form maps to a branch.
3. High intent: no nurture email; sales calls. Email only confirms the
   booking and sends a preparation note.
4. Medium intent: 5 messages over 21 days. 1 deliver the asset; 2 a
   problem story; 3 proof (anonymised case); 4 an objection answer; 5 a
   direct invitation to talk. Exit on booking or reply.
5. Low intent: monthly useful note; promote on score threshold.
6. Dormant CRM list (never emailed): do not blast. Run a re-permission
   series: 2 messages, 7 days apart, stating where the contact came
   from and asking one click to stay. Only clickers stay. Done when
   non-clickers are suppressed for marketing but kept for service.
   Tharwa Advisory's 1,900 never-emailed contacts are the example.
7. Renewal reminders: for annual contracts, send at 60, 30 and 7 days
   before expiry plus one after; use the contract end date from the
   CRM. Utility-type content (the renewal is due) can go by WhatsApp if
   opt-in covers it; a person calls at 30 days for contracts above the
   client's value threshold. Done when exit on renewal is tested.
8. Lost deals: after 90 days, add to a quarterly update; re-score.

## Decision points

- Lead from a partner or event with no consent: do not nurture; a
  person makes one personal contact and asks permission.
- Unqualified (fit score below threshold): service reply and low
  intent branch only.
- Renewal price rises: person calls before the email.

## Quality gate

First-touch time met, branches mapped, exits tested, re-permission
wording approved, sales told what email says to their leads.

## Output

Flow blocks in the `lifecycle-map`; build sheets.

## Failure modes

- Nurturing people who have already booked: exit on CRM stage.
- Generic newsletters to high-intent leads.
- Renewal flow keyed on invoice date, not contract end.

## Effort

Three to five days.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
