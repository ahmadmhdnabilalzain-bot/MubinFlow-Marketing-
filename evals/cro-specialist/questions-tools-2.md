# Questions (tool mastery T4, part 2): cro-specialist

Answer from the pack alone. Each shows the expected answer and file.
Sourced to vendor pages dated 2026-12-13. Expert items are marked.

### Q19
(expert) A test shows chance to win 96 percent after 900 visits per arm. Do you
ship?

Expected: No by itself. With an uninformative prior early chance to win swings
widely; check the planned sample, risk, the split check and guardrails first.

File: playbooks/test-platform-statistics.md 1

### Q20
(expert) The planned split is 50/50 and the arms hold 5,400 and 4,600 visits.
What now?

Expected: A sample ratio mismatch: stop, do not read results, and find the
assignment or tracking fault (redirects, blockers, bots).

File: playbooks/test-platform-statistics.md 5

### Q21
(expert) The owner checks daily and wants to stop when green. How do you design
it?

Expected: Turn on sequential testing in the plan before launch, state the rule,
and keep the guardrails; otherwise fix the horizon and do not stop early.

File: playbooks/test-platform-statistics.md 2

### Q22
(expert) A clinic wants heatmaps of its form page. Which mode, which tags, and
what do you never send?

Expected: Strict; tags for language and template; events for submit; never
names, phones or emails as ids or tag values.

File: playbooks/clarity-settings.md 2, 4

### Q23
(expert) Clarity tag loads from the tag manager on page view, before the banner.
What is wrong?

Expected: It can set cookies before consent. Fire after the consent state is
passed with clarity('consent') and keep the cookie setting off until then.

File: playbooks/clarity-settings.md 3

### Q24
(expert) A 2 percent lift is the target on 600 visits a month. Evaluate.

Expected: Not testable: the sample needs far more than 8 weeks. Use a bolder
change or a before and after read.

File: playbooks/test-platform-statistics.md 4

### Q25
(expert) Two arms differ by 0.4 percent with intervals overlapping fully and the
client calls it a win. Reply?

Expected: It is not a win; the interval includes no effect. Keep the control or
run on to the planned sample if the rule allows it.

File: playbooks/test-platform-statistics.md 2

### Q26
(expert) Heatmaps merge phone and desktop and show a dead banner. Valid?

Expected: No. Layouts differ by device, so read each alone; the banner may be
below the fold on one only.

File: playbooks/clarity-settings.md 5

### Q27
(expert) Recordings show three rage clicks on a disabled button. How many make a
finding?

Expected: One recording is a lead. Count across a segment of about 30
recordings, then fix and verify with the event rate.

File: playbooks/clarity-settings.md 6

### Q28
(expert) A split-test tool injects variants client-side and hurts LCP. What do
you do?

Expected: Check speed as a guardrail, use server-side or edge delivery or an
anti-flicker plan, and ensure Google is not shown hidden content.

File: playbooks/test-platform-statistics.md 7

### Q29
(expert) The test spans White Friday only. What caveat?

Expected: Seasonal weeks distort behaviour; run across a normal week or state
that the result holds for the sale period only.

File: playbooks/test-platform-statistics.md 4

### Q30
(expert) Why must the stop rule never change after launch?

Expected: Changing it after seeing results inflates false positives; the plan's
rule is the only valid one.

File: playbooks/test-platform-statistics.md 2

### Q31
Who is shown a Clarity Copilot summary as final?

Expected: No one. It is a lead for a person to check against recordings.

File: playbooks/clarity-settings.md 7

### Q32
Why one Clarity project per site?

Expected: Two projects split the data and double the tag; use one and filter by
tags.

File: playbooks/clarity-settings.md 1

### Q33
What guardrail metrics go with a conversion test?

Expected: Page speed, bounce, and refund or no-show rate; the metric moves must
not hurt them.

File: playbooks/test-platform-statistics.md 6

### Q34
Which lead counts are real for a clinic test?

Expected: Booked or answered contacts, such as chat starts answered and calls
over a minute, not raw form submits.

File: playbooks/test-platform-statistics.md 6

### Q35
Where does the per-site shape of tags and events get written?

Expected: In the tooling plan the checker reads; see cro-tool-build and the
worked cases.

File: playbooks/cro-tool-build.md

### Q36
Which checker blocks a test with no sample size?

Expected: check-cro-tooling.mjs flags 'sample size' as an error, and a stop-on-
first look without sequential testing as 'peeking'.

File: scripts/check-cro-tooling.mjs
