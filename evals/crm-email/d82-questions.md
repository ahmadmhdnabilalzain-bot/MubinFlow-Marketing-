# Questions D82: crm, delay settings and Salesforce objects

Answer from the pack alone. Sources S20100 to S20112, read 2026-12-14.
Expert items are marked (expert); selection items (selection).

### Q801
HubSpot "business days only" delay set to 2 days; a contact enters
Friday 15:00. When do they leave?

Expected: Tuesday 15:00; Saturday and Sunday are skipped and the entry
  time is kept [S20100].

File: frameworks/flow-timing.md Vendor timing behaviour

### Q802 (expert)
A HubSpot workflow is set to run actions Monday to Thursday 09:00 to
17:00. A deal enters a 2-day delay on Thursday. When does the action
after the delay run?

Expected: the delay is not moved and ends Saturday; the next action is
  rescheduled to Monday between 09:00 and 09:15 [S20101].

File: frameworks/flow-timing.md Vendor timing behaviour

### Q803
What are the shortest and longest Mailchimp flow delays?

Expected: 15 minutes and 730 days [S20102].

File: frameworks/flow-timing.md Vendor timing behaviour

### Q804 (selection)
A webinar reminder must reach 8,000 contacts at exactly 10:00 on the
day. Mailchimp length-of-time or date-and-time delay?

Expected: date and time releases everyone together; length of time
  counts from each contact's entry, so the reminders would spread
  [S20102]. Note the burst on the sending domain.

File: frameworks/flow-timing.md Vendor timing behaviour

### Q805 (expert)
You fix a wrong 5-day Zoho scheduled action; 400 leads are queued.
What happens to them?

Expected: queued records follow the old version; the edit applies to new
  records only, so change the queued ones by hand [S20105].

File: frameworks/flow-timing.md Vendor timing behaviour

### Q806
How many scheduled actions can one Zoho workflow rule hold?

Expected: five, each with at most five of each action type [S20104].

File: frameworks/flow-timing.md Vendor timing behaviour

### Q807
Can a CampaignMember carry both a LeadId and a ContactId?

Expected: only to track a converted lead; otherwise one ID, and a
  record with both keeps the ContactId alone [S20110].

File: library/g6/salesforce-reference.md Objects

### Q808 (expert)
A web form creates a Salesforce Case by API; nothing is sent to the
customer and the call fails. A likely cause?

Expected: an active auto-response rule makes SuppliedEmail required on
  an API-created case when the contact has no email [S20112].

File: library/g6/salesforce-reference.md Objects

### Q809 (selection)
Lead import must record which campaign each person answered. Which
object and why not a custom field on Lead?

Expected: CampaignMember, whose Status drives the HasResponded flag and
  campaign reports; a repeat insert errors, update by the member ID
  [S20110].

File: library/g6/salesforce-reference.md Objects
