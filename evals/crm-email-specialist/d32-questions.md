# Questions: crm-email-specialist, unit D32 (depth review)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### D32-Q1 (basic)
What does HubSpot's Rotate record to owner action offer as distribution options?

Expected: Load balanced, round robin and random.

File: frameworks/sales-marketing-sla.md

### D32-Q2 (expert)
A rotation action has no eligible user. What happens, and what setting prevents
the silent failure?

Expected: No owner is assigned and the response clock never starts; set a
  fallback user.

File: frameworks/sales-marketing-sla.md

### D32-Q3 (expert)
A 500-lead event import goes through one rotation action. Why does first
response slip?

Expected: Only one object passes the action at a time, so the leads queue.

File: frameworks/sales-marketing-sla.md

### D32-Q4 (selection)
Two reps, one form, one rep is away on a site-visit week. Round robin or load
balanced, and why not the other?

Expected: Load balanced (or Away-skipping); round robin keeps feeding the busy
  rep.

File: frameworks/sales-marketing-sla.md

### D32-Q5 (basic)
What spam-rate line does Google publish for bulk senders, and what daily volume
triggers the rules?

Expected: Keep the spam rate under 0.30 per cent; the rules apply above 5,000
  messages a day to Gmail.

File: frameworks/volume-ramp.md

### D32-Q6 (expert)
Which two headers make one-click unsubscribe, and which sends need them?

Expected: List-Unsubscribe and List-Unsubscribe-Post:
  List-Unsubscribe=One-Click, for marketing and subscribed mail from bulk
  senders.

File: frameworks/volume-ramp.md

### D32-Q7 (selection)
A new domain with 4,000 consented contacts asks for a ramp. Ramp or one clean
batch?

Expected: One clean batch watched; under 5,000 the steps would be smaller than
  the noise.

File: frameworks/volume-ramp.md

### D32-Q8 (expert)
Why is the 2 per cent hard-bounce stop quoted as 'our rule'?

Expected: Google names no bounce figure; the stop comes from practice, not a
  provider.

File: frameworks/stop-rules.md

### D32-Q9 (selection)
Bounces hit 2.4 per cent, all from one imported file. Change the domain or
suppress the file?

Expected: Suppress the file and pause; the domain did nothing wrong.

File: frameworks/stop-rules.md

### D32-Q10 (expert)
Under 1,000 delivered, how do you read complaints?

Expected: Read each complaint; stop on three in one send whatever the rate.

File: frameworks/stop-rules.md

### D32-Q11 (basic)
How does HubSpot deduplicate contacts and companies?

Expected: Contacts by email address, companies by domain name.

File: frameworks/crm-data-model.md

### D32-Q12 (expert)
A contact has only a mobile number. How do you stop duplicates in HubSpot?

Expected: Email dedup does not apply; use a custom unique-value property holding
  the E.164 mobile.

File: frameworks/crm-data-model.md

### D32-Q13 (selection)
Clinic wants clinical notes in the CRM for convenience. Accept or not?

Expected: Decline with the alternative: clinical data stays in their own system,
  the CRM holds a link.

File: frameworks/crm-data-model.md

### D32-Q14 (expert)
Why is DKIM signed by the platform's own domain a problem for DMARC?

Expected: It passes but does not align with the From domain; set up custom
  signing.

File: frameworks/dmarc-reports.md

### D32-Q15 (selection)
A client sends through mailing lists and forwarders heavily. Stop at quarantine
or go to reject?

Expected: Stop at quarantine; forwarding breaks SPF and lists break DKIM, so
  reject drops real mail.

File: frameworks/dmarc-reports.md

### D32-Q16 (expert)
A bakery's cart reminder is set to 1 hour at 23:00. When does it send?

Expected: At the next send window; the delay is a minimum.

File: frameworks/flow-timing.md

### D32-Q17 (selection)
Flow with 150 entrants a month: conditional splits or linear?

Expected: Linear; each branch would hold a handful.

File: frameworks/flow-timing.md

### D32-Q18 (selection)
List of 1,800: test two subject lines or not?

Expected: Do not test; pick the clearer and review over several sends.

File: frameworks/subject-lines.md

### D32-Q19 (expert)
Why test subject lines on clicks, not opens?

Expected: Mail privacy fetches inflate opens.

File: frameworks/subject-lines.md

### D32-Q20 (expert)
A person is in the welcome series and the newsletter is due. Which sends?

Expected: The welcome flow; the newsletter is held until the series ends.

File: frameworks/message-queue-and-stale-rules.md

### D32-Q21 (selection)
Email tool plus a separate WhatsApp provider: one cap or two?

Expected: One shared cap in the CRM or a fixed share per tool; not two
  independent caps.

File: frameworks/message-queue-and-stale-rules.md

### D32-Q22 (expert)
What alert rule makes a long-cycle B2B nurture work, and what makes it fail?

Expected: A score threshold that creates a task for the named adviser inside 5
  minutes; a notification with no task is missed.

File: frameworks/b2b-long-cycle-nurture.md

### D32-Q23 (selection)
A tender buyer: automated nurture or not?

Expected: Calendar of the tender cycle; email only confirms what procurement
  asked.

File: frameworks/b2b-long-cycle-nurture.md

### D32-Q24 (selection)
Annual-service clinic: how is engagement counted?

Expected: The visit or booking with a 12-month window; opens say nothing.

File: frameworks/engagement-merges-and-rule-checks.md

### D32-Q25 (expert)
Record A: WhatsApp opt-in; record B: email unsubscribe. After merging, which
channels send marketing?

Expected: WhatsApp stays on with proof; email is off; service messages continue.

File: frameworks/engagement-merges-and-rule-checks.md

### D32-Q26 (selection)
Wrong sender price in a Friday launch: what raises complaints less, a wave or a
blast?

Expected: Waves with a read between; a wrong segment or price is then not total.

File: playbooks/email-campaign.md

### D32-Q27 (selection)
A stakeholder wants the whole list in 24 hours on a new IP. Response?

Expected: Decline once with the reason; offer tiers A and B on launch day.

File: playbooks/launch-send.md

### D32-Q28 (expert)
The client holds a file with no consent wording and asks to include it.
Response?

Expected: Refuse; offer to ask for consent at checkout, on site and in store.

File: playbooks/launch-send.md

### D32-Q29 (selection)
Tiny owner-run shop, order value AED 60: email only or WhatsApp too?

Expected: Email only; message fees eat the margin [judgment].

File: playbooks/small-business-budget.md
