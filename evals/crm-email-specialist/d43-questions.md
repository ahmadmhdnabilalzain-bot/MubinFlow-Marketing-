# Questions: crm-email-specialist, unit D43 (depth review, vendor reads)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### D43-Q1 (basic)
What spam rate does Yahoo require of bulk senders, and what is it counted on?

Expected: Below 0.3 per cent, counted on mail delivered to the inbox, not on
  sent.

File: library/g6/bulk-sender-thresholds.md

### D43-Q2 (expert)
Gmail's FAQ says a bulk sender is above 0.3 per cent spam rate. What happens
to delivery support, and what ends it?

Expected: It is ineligible for mitigation until the rate stays below 0.3 for 7
  consecutive days.

File: frameworks/stop-rules.md

### D43-Q3 (expert)
A message to Outlook.com bounces 550 5.7.515. List what must pass and the
volume that triggers it.

Expected: 5,000 or more a day from one From domain; SPF and DKIM pass, DMARC
  published and passing by an aligned SPF or DKIM.

File: library/g6/bulk-sender-thresholds.md

### D43-Q4 (selection)
A client wants a mailto-only unsubscribe because it is simpler. Gmail volume
is 20,000 a day. Choose and say why not the other.

Expected: One-click List-Unsubscribe headers with one HTTPS URL and the Post
  header; a mailto or a body link alone does not meet Gmail's requirement.

File: library/g6/bulk-sender-thresholds.md

### D43-Q5 (basic)
In Zoho CRM, which records do assignment rules apply to?

Expected: Import, web form and API records only, not records created by hand.

File: frameworks/sales-marketing-sla.md

### D43-Q6 (expert)
A Zoho assignment rule picks a rep who is offline or deactivated. Who gets the
record and who is the default for an import?

Expected: The default user; for an import it is the person who started it.

File: frameworks/sales-marketing-sla.md

### D43-Q7 (selection)
Two reps, one web form, Zoho. Choose between several users in one entry and a
condition entry, and say why.

Expected: Equal territories: several users in one entry for round robin with
  availability on and a named default; condition entries are for country or
  product splits.

File: frameworks/sales-marketing-sla.md

### D43-Q8 (expert)
A Zoho De-duplicate scan runs on Email only. What does it miss, and how many
fields and records can it handle at a time?

Expected: People entered with two addresses; up to three fields, three records
  merged at a time.

File: frameworks/crm-data-model.md

### D43-Q9 (expert)
A Salesforce duplicate rule is Allow with an alert. A bulk API load hits a
duplicate. What must the call do?

Expected: Set allowSave true in the DuplicateRuleHeader; a Block rule cannot
  be passed.

File: frameworks/crm-data-model.md

### D43-Q10 (expert)
Why can EnforceSharingRules let a duplicate through?

Expected: If the user cannot see the matching record, the save proceeds with
  no message.

File: library/g6/salesforce-reference.md

### D43-Q11 (basic)
What does Klaviyo's Suppress current members act on, and what does email
suppression leave alone?

Expected: Only today's members of the segment; SMS and push are not
  suppressed.

File: frameworks/frequency-sunset.md

### D43-Q12 (expert)
Profiles already sit in a new Klaviyo sunset segment. Why do they not receive
the flow, and what fixes it?

Expected: Existing members do not enter by themselves; use Add past profiles
  at the beginning.

File: frameworks/frequency-sunset.md

### D43-Q13 (selection)
A weekly sender wants a sunset grace delay. Choose it, and say why not 3 days.

Expected: 7 to 10 days; 3 days assumes a daily sender.

File: frameworks/frequency-sunset.md

### D43-Q14 (basic)
How many frequency capping rules can a Braze workspace hold, and the longest
window?

Expected: Up to 15 rules, each up to 100 messages; windows up to 30 days.

File: frameworks/frequency-sunset.md

### D43-Q15 (expert)
A Braze rate limit is 500 and 200 users are capped. How many are sent, and
what do you change?

Expected: 300; there is no backfill, so raise the rate limit.

File: frameworks/platform-braze-moengage.md

### D43-Q16 (expert)
A Canvas user hits the Message step already at cap during quiet hours. Held or
skipped, and does the user advance?

Expected: Skipped, not held, because the cap is checked before quiet hours;
  the user still advances.

File: frameworks/flow-timing.md

### D43-Q17 (selection)
A one-time welcome Canvas. Choose the re-eligibility setting and why not a
zero window.

Expected: Leave re-entry off or set the window to the Canvas duration; zero
  seconds lets a user re-enter at once.

File: frameworks/platform-braze-moengage.md

### D43-Q18 (basic)
How many templates can a WhatsApp messaging account hold when the portfolio is
unverified and when verified?

Expected: 250 unverified; up to 6,000 verified with an approved display name.

File: library/g6/whatsapp-template-api.md

### D43-Q19 (expert)
The same template name exists in Arabic and English. How do they count against
limits, and what is the creation limit?

Expected: Each language counts against the template limit; 100 creations per
  account per hour.

File: library/g6/whatsapp-template-api.md

### D43-Q20 (expert)
The business website says the free entry window is 72 hours; the developer
page says up to 7 days. Which do you plan on?

Expected: The developer page (newer, dated 2026-12-11); tell the client the
  two disagree.

File: frameworks/whatsapp-cost-model.md

### D43-Q21 (selection)
A template shows Active, Low quality. Choose act now or wait, and say why.

Expected: Act now: rewrite or cut frequency; it can still send but is close to
  a pause.

File: library/g6/whatsapp-template-api.md
