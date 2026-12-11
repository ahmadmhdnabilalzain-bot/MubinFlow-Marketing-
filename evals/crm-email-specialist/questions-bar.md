# Questions (bar): crm-email-specialist

Answer from the pack alone. Each shows the expected answer and file.

### Q1
How many private replies may a business send to one comment on an
Instagram post, and within how long?

Expected: one message per comment, within seven days of the comment; on a
Live only during the broadcast. Further messages need the person to
reply and must go within 24 hours of that reply.

File: frameworks/dm-platform-limits.md

### Q2
How many private replies an hour can an app send per Instagram account
to post and reel comments, and how long do 3,000 keyword comments take?

Expected: 750 an hour; four hours.

File: frameworks/dm-platform-limits.md

### Q3
Why is a comment with a keyword not consent to marketing?

Expected: it is a request for one item (the guide); promotion needs its
own recorded opt-in with wording and time.

File: playbooks/dm-funnels.md

### Q4
What does the pack say a DM funnel spec must name for hand-over?

Expected: the triggers (human word, two failed matches, price, refund,
complaint, medical), who answers, their hours, and the promised reply
time; the Human Agent window for answers beyond 24 hours.

File: playbooks/dm-funnels.md

### Q5
How does a Klaviyo CSV import record consent, and what happens to a
blank consent cell?

Expected: a consent column per channel plus a timestamp column; a blank
cell leaves consent unchanged; a timestamp with no status subscribes.

File: frameworks/platform-klaviyo-mailchimp.md

### Q6
What are Klaviyo's three re-entry choices and which flows use which?

Expected: no re-entry (welcome, legal notices); allow re-entry
(lifecycle, behaviour); allow re-entry after a period (retention,
winback).

File: frameworks/platform-klaviyo-mailchimp.md

### Q7
How many steps does a Mailchimp automation allow on Essentials and on
Standard?

Expected: four on Essentials; up to 200 on Standard or higher.

File: frameworks/platform-klaviyo-mailchimp.md

### Q8
Does Braze or MoEngage have a UAE data centre?

Expected: neither; Braze lists US, EU, Australia and Indonesia clusters;
MoEngage lists US, EU, India, Singapore (closed to new onboarding) and
Indonesia.

File: frameworks/platform-braze-moengage.md

### Q9
What is the maximum window for an SMS frequency cap in MoEngage and what
follows for a 30-day cap?

Expected: seven days; build the 30-day rule from a segment filter on
last-sent date or a counter attribute.

File: frameworks/platform-braze-moengage.md

### Q10
What is MoEngage's default for email opt-in and why does it matter on
an import?

Expected: single opt-in, which treats a created profile as eligible, so
an imported list is sendable; add double opt-in or a consent attribute
filter.

File: frameworks/platform-braze-moengage.md

### Q11
In Braze, which is applied first, rate limiting or frequency capping?

Expected: the rate limit first, then frequency capping.

File: frameworks/platform-braze-moengage.md

### Q12
How does the agent's build sheet reach a client's Klaviyo account?

Expected: through a person (client operator, agency operator in a named
seat, or a partner) working from the agent's written spec; the agent has
no connector and never logs in; evidence returns and is read back.

File: playbooks/platform-build-handoff.md

### Q13
What are the first four things done in a mis-send, in order?

Expected: pause the send and flows sharing the audience; cancel
scheduled sends; tell the performance lead and account manager in
writing; save evidence before any edit.

File: playbooks/incident-misend-deliverability.md

### Q14
When is a correction email sent after a mis-send?

Expected: only when people may act on the error or the client decides;
a harmless slip is not corrected by a second send.

File: playbooks/incident-misend-deliverability.md

### Q15
How long before a Gmail bulk sender with spam rate above 0.30 per cent
is eligible for mitigation again?

Expected: after seven consecutive days below 0.30 per cent, with
one-click unsubscribe working.

File: playbooks/incident-misend-deliverability.md

### Q16
What controls does the pack add to stop a wrong-audience send?

Expected: audience locked at approval with the live count within 2 per
cent of the signed count; staged send (10 per cent, 30 minutes) for lists
of 5,000 or more; time zone Asia/Dubai; automated reader.

File: playbooks/incident-misend-deliverability.md

### Q17
What exercise ends operator training, and what is the pass mark?

Expected: finding seeded faults in a prepared sheet; five of eight.

File: playbooks/mentoring-governance.md

### Q18
How many people must be able to pause every channel for a client account?

Expected: at least two.

File: checklists/governance-review.md

### Q19
Name four seed-test pass lines for an Arabic email build.

Expected: authentication passes and aligns; inbox placement recorded;
tokens show fallbacks; Arabic reads right to left with correct bullets
and AED amounts; links and UTMs right; unsubscribe one step and the
one-click header present.

File: frameworks/email-design.md
