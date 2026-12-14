# Questions: crm-email-specialist, unit G6 (1 of 2)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### G6-Q1 (basic)
At what daily volume to Gmail do the bulk-sender rules apply, and what
are the two spam-rate figures Gmail names?

Expected: Over 5,000 messages a day. Stay under 0.10 per cent and never
reach 0.30 per cent.

File: library/g6/bulk-sender-thresholds.md

### G6-Q2 (basic)
Which two headers make a marketing email one-click unsubscribe?

Expected: List-Unsubscribe with an HTTPS address, and
List-Unsubscribe-Post: List-Unsubscribe=One-Click, DKIM-signed.

File: library/g6/bulk-sender-thresholds.md

### G6-Q3 (expert)
Outlook rejects a bulk sender's mail. What error text names it, and
what happens before the rejection stage?

Expected: 550 5.7.515 access denied, sending domain does not meet the
required authentication level. Non-compliant mail first goes to Junk.

File: library/g6/bulk-sender-thresholds.md

### G6-Q4 (basic)
Which Outlook client draws email with a word-processor engine, and
which three CSS features does it not support?

Expected: Outlook for Windows (desktop). Not flex, grid, border-radius
(also background-image and rem units).

File: library/g6/email-client-rendering.md

### G6-Q5 (expert)
A designer wants a CSS grid layout. Your send log shows Outlook for
Windows 9 per cent and the Gmail apps 41 per cent. What do you build and
why?

Expected: A hybrid table layout. Grid is unsupported in Outlook for
Windows and only partly in the Gmail apps, so one buyer in eleven and
many app readers would see a broken layout.

File: library/g6/email-client-rendering.md

### G6-Q6 (basic)
What licence does MJML carry, and what does the compiled output hold
that the source does not?

Expected: MIT. Nested tables, conditional comments and inline styles for
email clients.

File: library/g6/mjml-build.md

### G6-Q7 (expert)
You compile `<mjml dir="rtl" lang="ar">` and the text sits left in its
cell. Why, and what two settings fix it?

Expected: The page and wrapper get dir=rtl but sections and columns keep
direction:ltr and text-align left or centre. Set direction="rtl" on
mj-section and align="right" on mj-text; check the compiled output.

File: library/g6/rtl-email-build.md

### G6-Q8 (basic)
Where must direction be set in an Arabic email?

Expected: Page, wrapper and each cell (dir plus text-align), not only
on the html element.

File: library/g6/rtl-email-build.md

### G6-Q9 (expert)
A Latin discount code sits inside an Arabic sentence and prints
backwards. What is the fix?

Expected: Isolate the run with a span dir=ltr or bdi, following the
Arabic editor's mixed-direction rule.

File: library/g6/rtl-email-build.md

### G6-Q10 (basic)
What are the WCAG text-contrast minimum and the large-text minimum?

Expected: 4.5 to 1, and 3 to 1 for large text.

File: library/g6/accessible-email.md

### G6-Q11 (expert)
An email shows an image-only coupon. Name two accessibility and one
delivery reasons to replace it with live text.

Expected: Screen readers cannot read it and images are often off; it
cannot be copied. Image-heavy mail with little text also scores worse
in content filters.

File: library/g6/accessible-email.md

### G6-Q12 (basic)
Why is a placement test only a sample?

Expected: Seed mailboxes have no history with the sender, so they behave
unlike real subscribers.

File: library/g6/inbox-placement-tests.md

### G6-Q13 (expert)
A seed test shows "inbox" at Gmail but the headers show DKIM failing.
What do you conclude?

Expected: The placement will not last; authentication is the first layer
and the failure must be fixed before reading folders.

File: library/g6/inbox-placement-tests.md

### G6-Q14 (basic)
What is SpamAssassin's default required_score?

Expected: 5.

File: library/g6/spam-filter-model.md

### G6-Q15 (expert)
Mail lands in spam, authentication passes, and the complaint rate is
rising. Is it a copy problem?

Expected: No: it is a list and frequency problem; diagnose top down and
fix the audience, not the subject line.

File: library/g6/spam-filter-model.md

### G6-Q16 (basic)
How long does a dedicated IP warm-up take, by SES's page?

Expected: About two to six weeks depending on the provider, starting with
the most active users.

File: library/g6/esp-and-ip-choice.md

### G6-Q17 (expert)
Why leave DKIM on the ESP's default domain a fault for a client?

Expected: Reputation then belongs to the ESP's domain, not the client's;
set custom DKIM and return-path on the client's own domain.

File: library/g6/esp-and-ip-choice.md

### G6-Q18 (basic)
Why is open time a poor signal for choosing a send hour?

Expected: Apple Mail Privacy Protection fetches images on delivery, so
opens do not show when a person looked; use clicks or revenue.

File: library/g6/send-time-method.md
