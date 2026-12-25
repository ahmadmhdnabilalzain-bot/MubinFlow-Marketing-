# Questions: crm-email-specialist, unit G6 (2 of 2)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### G6-Q19 (basic)
Which stream should a password-reset code travel on, and why not the
campaign IP?

Expected: A separate transactional subdomain or IP; a promotional spike
or complaint must not delay or damage codes.

File: library/g6/transactional-and-newsletter.md

### G6-Q20 (basic)
Which attribution model must you refuse after mail privacy protection?

Expected: Credit for any order after an open; opens fire without a
person. Use a click window or a holdout.

File: library/g6/email-attribution.md

### G6-Q21 (expert)
Platform revenue for email, search and paid social sums to 140 per cent
of the till. What does that show and what do you report?

Expected: The windows overlap, so channels share credit. Reconcile to the
shop total and report the overlap; do not add the figures.

File: library/g6/email-attribution.md

### G6-Q22 (basic)
Why must a holdout be assigned at entry by a random flag?

Expected: A hand-picked holdout is not random, so the gap in orders may
come from who was chosen, not from the flow.

File: library/g6/flow-holdouts.md

### G6-Q23 (expert)
Roughly how many people per arm to see a 20 per cent lift on a 5 per
cent baseline order rate at 95 per cent confidence and 80 per cent
power?

Expected: About 8,000 per arm (6 per cent against 5 per cent).

File: library/g6/flow-holdouts.md

### G6-Q24 (basic)
What is HubSpot's objectTypeId for contacts, companies and deals?

Expected: 0-1, 0-2, 0-3.

File: library/g6/hubspot-reference.md

### G6-Q25 (expert)
A HubSpot import loops one call per record and hits 429 by noon. What
limits apply on a professional tier and what is the fix?

Expected: 190 requests per 10 seconds per app and 625,000 a day per
account. Use batch endpoints, back off, and read the limit headers.

File: library/g6/hubspot-reference.md

### G6-Q26 (basic)
How many API credits does a standard Zoho CRM edition with 10 users get
a day, and what is its cap?

Expected: 52,500 (50,000 plus 10 times 250); the cap is 100,000.

File: library/g6/zoho-reference.md

### G6-Q27 (expert)
Why use a Zoho api_name rather than a field label in an integration?

Expected: Labels change and differ by language; the api_name is stable
(letters, digits and underscores).

File: library/g6/zoho-reference.md

### G6-Q28 (basic)
How many Salesforce API calls a day for an Enterprise org with 15
licences?

Expected: 115,000 (100,000 plus 15 times 1,000).

File: library/g6/salesforce-reference.md

### G6-Q29 (basic)
What are the WhatsApp template body, footer and URL-button label limits?

Expected: Body 1,024 characters; footer 60; URL button label 25.

File: library/g6/whatsapp-template-api.md

### G6-Q30 (expert)
A quick reply button sits between two URL buttons. What happens?

Expected: The API returns an invalid-combination error; quick replies
must be grouped apart from other buttons.

File: library/g6/whatsapp-template-api.md

### G6-Q31 (expert)
A promotion is submitted as a utility template to get a lower price.
What can happen?

Expected: Meta can recategorise it and bill at the marketing rate;
category follows purpose, not price.

File: library/g6/whatsapp-template-api.md

### G6-Q32 (selection)
Brief: a firm in the UAE with 20 staff, Zoho CRM and a web form, about
150 leads a month, no engineer. Which connection and why not a CDP?

Expected: Zoho's native web form and, if needed, a hosted Zap for one
extra step. One CRM and one list need no identity layer; a CDP adds cost
and care for nothing.

File: library/g6/integrations.md

### G6-Q33 (selection)
Brief: an agency wants to run n8n for twenty clients and charge a monthly
fee for the automation service. Which route fits?

Expected: Not the free licence: n8n's Sustainable Use License bars
offering it as a service; a commercial agreement is needed, or use a
tool whose licence permits it. The client's adviser confirms.

File: library/g6/integrations.md

### G6-Q34 (selection)
Brief: a shop sends 40,000 emails a month in a steady weekly rhythm.
Dedicated or shared IP, and what if it later sends 600,000 in a
promotion?

Expected: Shared on a reputable ESP now: volume is below the rough
threshold. For the spiky promotion consider a dedicated IP with a
warm-up plan, because neighbours in a pool decide the outcome.

File: library/g6/esp-and-ip-choice.md

### G6-Q35 (selection)
Brief: a mixed Arabic and English list where language preference is
recorded for 90 per cent. One bilingual email or two sends?

Expected: Two sends by language for the 90 per cent; a bilingual
two-block email only for the unknown 10 per cent.

File: library/g6/rtl-email-build.md

### G6-Q36 (selection)
Brief: a client with a 3,000-contact list asks whether its welcome flow
works. Holdout, before-and-after, or nothing?

Expected: Not a randomised holdout: 3,000 is too few per arm. Use
before-and-after outside Ramadan or sale periods and say the limits.

File: library/g6/flow-holdouts.md

### G6-Q37 (selection)
Brief: a B2B firm closes five deals a quarter. Weighted forecast or
simple count and value?

Expected: Simple won, lost, open count and value; there are too few
closed deals per stage to weight.

File: library/g6/pipeline-reporting.md

### G6-Q38 (selection)
Brief: a client asks for RCS messages in the UAE. What do you answer?

Expected: RCS is unverified for the UAE on the pages read; ask a
provider and carriers in writing; WhatsApp covers the same ground now.

File: library/g6/push-and-rcs.md
