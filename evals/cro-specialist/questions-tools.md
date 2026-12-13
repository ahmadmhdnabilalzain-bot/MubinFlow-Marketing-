# Questions (tool mastery T4): cro-specialist

Answer from the pack alone. Each shows the expected answer and file.
Sourced to vendor pages dated 2026-12-13. Expert items are marked.

### Q1
What are Clarity's three masking modes and which is the default?

Expected: Strict masks all content; Balanced masks sensitive content such as
numbers and email addresses; Relaxed masks none. Default is Balanced. Inputs and
drop-downs are masked in every mode.

File: playbooks/clarity-settings.md 2

### Q2
Who can change masking and when does a change take effect?

Expected: Only project admins. It affects new recordings, can take up to an
hour, and is not retroactive.

File: playbooks/clarity-settings.md 2

### Q3
Which heatmap types does Clarity offer?

Expected: Click, scroll, area, conversion and attention maps.

File: playbooks/clarity-settings.md 5

### Q4
Is there a minimum traffic for a Clarity heatmap?

Expected: The tool has none, but read direction only from a few hundred
sessions; per device.

File: playbooks/clarity-settings.md 5

### Q5
What is Clarity's price?

Expected: Free, with no paid tier to upgrade to.

File: playbooks/clarity-settings.md 1

### Q6
Which call sets a custom tag and which marks an event?

Expected: clarity('set', key, value) sets a tag; clarity('event', name) marks an
event.

File: playbooks/clarity-settings.md 4

### Q7
A UAE client turns on Clarity's Consent Mode. What decides whether
Clarity sets cookies for a UAE visitor?

Expected: with Consent Mode on, Clarity sets cookies only after a valid
consent signal; for UAE visitors that signal comes from the client's
own consent banner and privacy notice, which the agency sets up with
the compliance pack.

File: playbooks/clarity-settings.md 3

### Q8
May you use a customer's phone number as the custom id?

Expected: No. Use a random id; personal data must not leave the site in a tag or
id.

File: playbooks/clarity-settings.md 4

### Q9
A clinic form page is in Relaxed mode. What do you do?

Expected: Switch to Strict at once; inputs stay masked, but page text can carry
names, and past recordings cannot be re-masked.

File: playbooks/clarity-settings.md 2

### Q10
Which default engine does GrowthBook use and what prior?

Expected: Bayesian, with an improper uninformative prior; frequentist is also
available.

File: playbooks/test-platform-statistics.md 1

### Q11
What is the peeking problem?

Expected: Checking a fixed-horizon test repeatedly and stopping at the first
significant result raises the false positive rate above alpha.

File: playbooks/test-platform-statistics.md 2

### Q12
What does sequential testing give and cost?

Expected: It allows looking at any time while keeping false positives under
alpha; it costs some power against one look at the end.

File: playbooks/test-platform-statistics.md 2

### Q13
What is CUPED and what gains are reported?

Expected: Variance reduction using pre-experiment data; about 40 percent
variance cut for some Netflix metrics, about 20 percent extra traffic equivalent
at Microsoft.

File: playbooks/test-platform-statistics.md 3

### Q14
When is CUPED useless?

Expected: When most visitors are new and have no history, as on most small UAE
sites.

File: playbooks/test-platform-statistics.md 3

### Q15
Why run whole weeks?

Expected: Each weekday must be seen equally; UAE weekends and pay days differ.

File: playbooks/test-platform-statistics.md 4

### Q16
What are the standard alpha and power in the sample size rule?

Expected: 5 percent and 80 percent, a judgment default; set the smallest effect
worth acting on first.

File: playbooks/test-platform-statistics.md 4

### Q17
When do you skip the A/B test?

Expected: When the sample needs more than 8 weeks; fix known faults and read
before and after, marked as such.

File: playbooks/test-platform-statistics.md 4

### Q18
What is an A/A test for?

Expected: To check assignment and tracking on a new platform or site before any
real test.

File: playbooks/test-platform-statistics.md 5
