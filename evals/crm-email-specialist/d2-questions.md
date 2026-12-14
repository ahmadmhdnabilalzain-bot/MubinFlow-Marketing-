# Questions: crm-email-specialist, unit D2 (depth review)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### D2-Q1 (basic)
What are Klaviyo's Smart Sending default windows for email, SMS and push,
and what does it never skip?

Expected: Email 16 hours, SMS 24 hours, push 24 hours, each channel on its
  own clock. It never skips transactional messages.

File: frameworks/frequency-sunset.md

### D2-Q2 (expert)
A client lowers the email Smart Sending window from 16 to 10 hours after
a campaign. Who is skipped, and are skipped messages sent later?

Expected: Those who got the campaign stay skipped for the full 16 hours
  already running. A skipped message is not rescheduled.

File: frameworks/frequency-sunset.md

### D2-Q3 (expert)
Why must an unengaged segment exclude Apple privacy opens and bot clicks,
and how is each excluded in Klaviyo?

Expected: Both can keep a dead contact looking engaged. Set the filter
  "Apple Privacy Open is false" on the open condition; add "Bot Click is
  false" on click conditions (Bot Click exists from 1 January 2022).

File: frameworks/frequency-sunset.md

### D2-Q4 (selection)
A monthly B2B newsletter has a nine-month sales cycle. Which sunset window
and which engagement signals, and why not the 90-day rule?

Expected: A 12-month window counting replies and meeting bookings. A
  90-day rule would retire prospects mid-cycle.

File: frameworks/frequency-sunset.md

### D2-Q5 (basic)
How many emails does the vendor's sunset flow carry at most, and what
follows the last one?

Expected: One to three. A grace delay (3 days for a daily sender, 7 to 10
  days for a weekly one), then suppress those who did not open or click.

File: frameworks/frequency-sunset.md

### D2-Q6 (basic)
Does a list import trigger double opt-in on Klaviyo?

Expected: No. Imports skip it, so the agency must hold proof of consent.

File: frameworks/list-growth-optin.md

### D2-Q7 (expert)
Why does a Turnstile widget on a sign-up page not protect the list by
itself, and what are the token rules?

Expected: Bots post to the form endpoint without seeing the widget. The
  server must call Siteverify with the secret key; the token lasts 300
  seconds, is single use, and can be forged.

File: frameworks/list-growth-optin.md

### D2-Q8 (selection)
A client uses a branded SMS sender ID on a double opt-in list. What happens
to the confirmation text, and which route confirms consent instead?

Expected: It is skipped, because a branded ID cannot receive replies. On a
  paid plan use Smart Opt-in: a one-time code in the form.

File: frameworks/list-growth-optin.md

### D2-Q9 (selection)
An e-commerce store with a checkout sign-up box and a lead-gen page with
paid traffic. Which opt-in for each, and why not the other way round?

Expected: Checkout: single opt-in with address validation, the order email
  confirms the address. Lead page: double opt-in plus a server-checked
  challenge, since a fake address wastes a sales call and bounces.

File: frameworks/list-growth-optin.md

### D2-Q10 (expert)
In a Klaviyo email a section is shown only to one audience and a block in it
only to another. What does a recipient of neither see?

Expected: Nothing for the block: conflicting section and block rules hide
  the block from everyone. Write both rules on one line first.

File: frameworks/dynamic-content.md

### D2-Q11 (expert)
Which three limits of Mailchimp conditional merge tags must be known
before building a language switch or an offer block?

Expected: IF checks the whole string, so AND and OR do not work; not in
  subject lines or unique URLs; not populated in test emails (use Preview
  Mode). They read audience fields and groups, not tags.

File: frameworks/dynamic-content.md

### D2-Q12 (selection)
An order-confirmation email must list each item bought, from one to
seven. Which mechanism, and why not a fixed three-slot table?

Expected: Klaviyo content repeat over the order's items. A fixed table
  breaks on a one-item or a seven-item order.

File: frameworks/dynamic-content.md
