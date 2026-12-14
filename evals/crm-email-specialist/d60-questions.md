# Questions: crm-email-specialist, unit D60 (depth review, vendor reads)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### D60-Q1 (expert)
A WhatsApp portfolio is on the 10,000 tier. What must it do to rise to
100,000, and how long after meeting it does the rise come?

Expected: Quality high across numbers and templates, and at least half the
  limit (5,000 unique people) used in the last 7 days; the limit rises one
  level within 6 hours.

File: frameworks/volume-ramp.md

### D60-Q2 (selection)
A client on the 2,000 tier wants 240,000 contacts messaged this month and asks
to buy a higher tier from a provider. Choose and say why not the other.

Expected: Plan a ramp inside the tier: use half the limit in a week, let the
  automatic rise follow, send to the clicked tier first. A tier follows
  quality and use, not payment; buying volume is refused.

File: frameworks/volume-ramp.md

### D60-Q3 (basic)
Does the WhatsApp messaging limit belong to one phone number or to the
business portfolio?

Expected: The portfolio; every number in it shares it, so one number can use
  all of it.

File: frameworks/volume-ramp.md

### D60-Q4 (expert)
A lead created by a web form through the Salesforce API is owned by the
integration user. Why, and what fixes it?

Expected: The assignment rules run on API create only when the call carries
  the assignment-rule header: a rule ID or useDefaultRule true, not both.

File: frameworks/sales-marketing-sla.md

### D60-Q5 (selection)
A client's Salesforce admin asks you to rotate leads round robin using
assignment rules alone. Choose and say why not the other.

Expected: Assignment-rule entries assign to a named user or a queue; nothing
  read rotates owners, so build rotation in a flow with a counter or a queue,
  with a queue as the last entry for fallback.

File: frameworks/sales-marketing-sla.md

### D60-Q6 (basic)
What does IsUnreadByOwner on a Salesforce lead tell you, and is it the first-
response clock?

Expected: The owner has not viewed or edited the lead; use it for a first-
  touch alert, not the clock, which stops at a human reply.

File: frameworks/sales-marketing-sla.md

### D60-Q7 (expert)
An Enterprise org has 15 Salesforce licences and no add-ons. How many API
calls a day, and is the limit per user?

Expected: 115,000 (100,000 plus 15 times 1,000); counted on the whole org, not
  per user.

File: library/g6/salesforce-reference.md

### D60-Q8 (expert)
A consumer web form creates Salesforce leads with no company name and the
create fails. Why?

Expected: Company and last name are required on a lead; agree a placeholder
  value with the admin, or use person accounts, where a null Company converts
  to a person account.

File: library/g6/salesforce-reference.md

### D60-Q9 (selection)
A single-user import of 40,000 leads is planned through the REST API one
record a call. Choose the approach and say why not the other.

Expected: Bulk or composite calls: one call per record spends 40,000 of the
  daily allowance and risks the 25 concurrent long-request limit.

File: library/g6/salesforce-reference.md

### D60-Q10 (expert)
A Salesforce matching rule compares Phone with the default blank behaviour.
Two leads both have a blank phone: do they match?

Expected: No: the default is NullNotAllowed; MatchBlanks would make them match
  and merge unrelated people.

File: frameworks/crm-data-model.md

### D60-Q11 (selection)
Arabic and English spellings of the same name must be de-duplicated in
Salesforce. Rely on fuzzy first-name matching alone, or not?

Expected: Not alone: how the fuzzy methods treat Arabic spellings was not
  read; test known pairs first and keep a review queue; match on email or
  E.164 mobile first.

File: frameworks/crm-data-model.md

### D60-Q12 (basic)
Name the eight fields a Salesforce matching rule item can compare fuzzily.

Expected: First name, last name, company name, phone, city, street, zip and
  title (exact is the other method).

File: frameworks/crm-data-model.md

### D60-Q13 (expert)
A Zoho Ultimate edition has 40 users. How many API credits does it have a day,
and what does a 100-record upsert cost?

Expected: 50,000 plus 40 times 2,000, 130,000, with no cap; 10 credits (1 per
  10 records, 100 records a call).

File: library/g6/zoho-reference.md

### D60-Q14 (expert)
Zoho opened UAE data centres in 2026. May you promise a client their Zoho CRM
runs in the UAE?

Expected: No: the post names a range of products, not CRM, and the CRM
  developer page lists no UAE domain; get Zoho's written confirmation first.

File: library/g6/zoho-reference.md

### D60-Q15 (selection)
A Deluge function calls zoho.crm.searchRecords in a loop on a standard
edition. Choose how to budget and why not just trust the API dashboard total.

Expected: Integration-task calls spend credits like any API call; count them
  per function in the credits-by-application list, and alert on the X-API-
  CREDITS-REMAINING header that appears after half the day is used.

File: library/g6/zoho-reference.md

### D60-Q16 (expert)
A MoEngage flow for onboarding is built with the defaults. Does the channel
frequency cap or Do Not Disturb protect the customer?

Expected: No: flows ignore both by default; the Ignore FC and Ignore DND
  switches must be turned off per flow.

File: frameworks/platform-braze-moengage.md

### D60-Q17 (expert)
A MoEngage push cap is one a day and a customer has three Android phones. How
many pushes may they get?

Expected: Up to three: push is capped per platform, not per device.

File: frameworks/platform-braze-moengage.md

### D60-Q18 (selection)
A flash-sale push may be blocked by a cap. Choose queuing on or off in
MoEngage and say why not the other.

Expected: Off: queuing holds a blocked message until the cap clears, which
  defeats a time-sensitive sale; for an onboarding sequence queuing on keeps
  the steps in order. Queuing is early access, push only.

File: frameworks/platform-braze-moengage.md

### D60-Q19 (expert)
A Klaviyo basket reminder is marked transactional to avoid Smart Sending. What
changes, and is it honest?

Expected: Transactional messages are never skipped and never start a window,
  but a basket reminder is marketing; the mark must be honest.

File: frameworks/flow-timing.md

### D60-Q20 (expert)
In MoEngage, a flow message is held for quiet hours and the person has reached
the cap by release time. What is sent?

Expected: Nothing: quiet hours are checked first, the cap is checked at
  release; the person then moves on or leaves the flow by the flow setting.

File: frameworks/flow-timing.md

### D60-Q21 (basic)
What are Klaviyo's Smart Sending default windows for email, SMS and push?

Expected: Email 16 hours, SMS 24 hours, push 24 hours.

File: frameworks/flow-timing.md

### D60-Q22 (expert)
A new marketing template is sent to a whole list and many messages fail with
132015. What happened and how do you avoid it?

Expected: Template pacing held the messages after the threshold and bad
  feedback paused the template and dropped them; send a new template to a
  small group days earlier and watch quality.

File: library/g6/whatsapp-template-api.md

### D60-Q23 (basic)
What does error 131049 mean and when may you resend?

Expected: The person reached their marketing template cap; wait at least 24
  hours and never loop the retry.

File: library/g6/whatsapp-template-api.md

### D60-Q24 (selection)
A number is on both the Business app and the Cloud API and must send 30
messages a second. Choose and say why not the other.

Expected: It is fixed at 20 messages a second when shared; use a number on the
  Cloud API alone (default 80) or lower the rate.

File: library/g6/whatsapp-template-api.md

### D60-Q25 (expert)
A 180-day no-open rule is described as Klaviyo's sunset. What is the vendor's
segment?

Expected: Can receive email, created 180 days ago, at least 5 emails received
  in the last 72 weeks, and zero opens, clicks, site activity, product views,
  checkouts and orders over all time.

File: frameworks/platform-klaviyo-mailchimp.md

### D60-Q26 (expert)
A Klaviyo list import triggers a welcome flow for 6,100 people already known.
What was missed?

Expected: Uploads fire flows triggered by the list; pause the flow first, and
  choose only the consent in the file.

File: frameworks/platform-klaviyo-mailchimp.md

### D60-Q27 (selection)
A store with orders and a 14-step nurture, and a newsletter-only firm with
3,000 contacts: pick a platform for each and say why not the other.

Expected: Store: Klaviyo, events and flows; Mailchimp's plan caps steps (4 on
  Essentials, 200 on Standard). Newsletter firm: Mailchimp on a plan that fits
  its steps; Klaviyo's event model adds set-up it will not use.

File: frameworks/platform-klaviyo-mailchimp.md

### D60-Q28 (expert)
A template turns red twice in a month. What happens at each pause and the
third time?

Expected: Paused 3 hours, then 6 hours, then disabled; edits send it back to
  review.

File: playbooks/whatsapp-marketing.md

### D60-Q29 (selection)
A person taps an ad and writes in. Choose a template or a free-form reply and
say why not the other.

Expected: Free-form inside the 24-hour customer service window; no template is
  needed while it is open.

File: playbooks/whatsapp-marketing.md

### D60-Q30 (basic)
When does Cloud API stop carrying marketing messages, and from when can new
accounts not send them there?

Expected: 13 October 2027; accounts created from 13 April 2027.

File: playbooks/whatsapp-marketing.md
