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

### D2-Q13 (basic)
On Klaviyo, what makes a campaign A/B result "statistically significant"?

Expected: More than 50 delivered per variation and a win probability above
  90 per cent. 75 to 90 is "promising".

File: frameworks/testing-small-lists.md

### D2-Q14 (expert)
Why is a ">90 per cent win probability" label weak evidence on a list of
2,000 and how often does it fire with no real difference?

Expected: It fires on about 1 test in 5 with no difference at all (18.5 per
  cent at 1,000 per arm, simulated), and a real 40 per cent lift crosses
  it only about 45 per cent of the time at 1,000 per arm. Treat the label
  as a prompt to repeat the test.

File: frameworks/testing-small-lists.md

### D2-Q15 (expert)
What are the flow-test conditions on Klaviyo and which one a small branch
rarely meets?

Expected: Over 500 delivered per variation, at least 10 who did the winning
  action, win probability above 90 per cent, range overlap under 10 per
  cent. A small branch rarely reaches 500 per variation.

File: frameworks/testing-small-lists.md

### D2-Q16 (selection)
A store has 2,400 sendable contacts and wants to know whether a free-gift
subject beats a discount subject. Split test or not, and why?

Expected: No split: the list cannot supply the sample. Send the change to
  everyone and read the click trend, or run the same test on the next two
  sends and pool.

File: frameworks/testing-small-lists.md

### D2-Q17 (basic)
From which date does Klaviyo flag Apple Privacy Opens, and what does False
mean?

Expected: 20 November 2021. False means not identified as an automatic
  open; it does not prove a person read the email.

File: frameworks/metrics-after-mpp.md

### D2-Q18 (expert)
How can a bot click harm a report although it costs nothing and does not
change Active on Site conversions?

Expected: If it is the last click before a conversion it can take the
  attribution. Read Active on Site rate instead of click rate, or filter
  Bot Click equals false.

File: frameworks/metrics-after-mpp.md

### D2-Q19 (expert)
Build the segment of "unengaged Apple openers": which three conditions and
which rule about the window?

Expected: At least one MPP open ever; zero non-MPP opens (flag false) in the
  window; zero clicks in the same window, which matches the send rhythm.

File: frameworks/metrics-after-mpp.md

### D2-Q20 (selection)
A subject-line test on a list where 62 per cent of opens come from Apple
Mail. Which metric decides and why not opens?

Expected: Clicks or revenue per recipient. Opens are inflated by automatic
  loads; use them only as a tie-breaker on the non-Apple segment.

File: frameworks/metrics-after-mpp.md

### D2-Q21 (expert)
When does HubSpot's default graymail suppression exclude a contact, and what
does it need to turn it off by default?

Expected: Never engaged and skipped the last 11 marketing emails, or engaged
  before but skipped the last 16 (open or click). Marketing Hub Starter,
  Professional or Enterprise. To resend, clone the email, turn it off, and
  send to a segment of them.

File: frameworks/frequency-sunset.md
