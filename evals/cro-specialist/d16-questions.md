# D16 questions: test platforms, heuristics, funnels, forms (CRO)

Technical questions with keys (4gs). Core, expert, selection (4gx).

### D16-Q1 (core)
Where does Optimizely say the snippet goes, and how should it be delivered?

Expected answer: First script in the head after charset, meta and CSS, before
analytics code; in the server response, not via a tag manager; synchronous and
self-hosted.
File: `library/m14/test-platform-reference.md`

### D16-Q2 (expert)
Convert Standard preset: which Test Type does it set, and what must you check?

Expected answer: One-tailed (Automatic), which behaves like two-tailed at
twice the significance level; check and set the Test Type before the
experience starts.
File: `library/m14/test-platform-reference.md`

### D16-Q3 (expert)
What does a 5 per cent false positive rate mean for the call threshold in
Wingify SmartStats?

Expected answer: The rate is split in two, so a decision is made at 97.5 per
cent probability of improvement.
File: `library/m14/test-platform-reference.md`

### D16-Q4 (selection)
A client wants daily peeks and early decisions on a visual-editor test. Which
setting fits, and which does not?

Expected answer: A sequential type (Convert Sequential, Wingify Sequential) or
a Bayesian read with a written threshold; not a fixed-horizon read checked
daily.
File: `library/m14/test-platform-reference.md`

### D16-Q5 (selection)
A hero test where a flash is unacceptable. Which delivery fits?

Expected answer: A synchronous head snippet served in the response, or a
server-side split; not async via a tag manager.
File: `library/m14/test-platform-reference.md`

### D16-Q6 (core)
Which of the Unbounce and Webflow help pages could be read, and what follows?

Expected answer: Neither help centre could be read (403 bot check); only the
Webflow product page; no settings are claimed and the agent opens the page on
the day.
File: `library/m14/test-platform-reference.md`

### D16-Q7 (core)
What scale does Nielsen use for severity, and when is it rated?

Expected answer: 0 to 4, rated after the hunt on the merged list, ideally by
three raters.
File: `playbooks/heuristic-evaluation.md`

### D16-Q8 (expert)
Why should a hamburger menu not always be logged as a defect?

Expected answer: It breaks recognition rather than recall but on a phone is
often the right trade; write the reason and test with users.
File: `playbooks/heuristic-evaluation.md`

### D16-Q9 (selection)
Redesign proposal needing proof for a client: review or test?

Expected answer: Blind task-visitor runs (no recruiting); five-user and 20-user
figures come from research with people; a review alone cannot replace research.
File: `playbooks/heuristic-evaluation.md`

### D16-Q10 (core)
In a GA4 closed funnel, who is counted?

Expected answer: Only users who enter at step 1 and complete steps in order; a
user enters once per date range.
File: `playbooks/funnel-analysis.md`

### D16-Q11 (expert)
A visitor starts on a phone and finishes on a laptop. How does a device
breakdown count them?

Expected answer: As mobile in every step, because the breakdown attributes the
first value seen.
File: `playbooks/funnel-analysis.md`

### D16-Q12 (selection)
Need to know why people leave a form: more funnel cuts or recordings?

Expected answer: Recordings plus a field report; funnels show where, not why.
File: `playbooks/funnel-analysis.md`

### D16-Q13 (core)
Name one rule for the first screen of a long multi-step form.

Expected answer: Multi-step helps most when the form has six or more fields,
the first step is easy and phone or email comes last.
File: `frameworks/form-design-evidence.md`

### D16-Q14 (expert)
How should the grade of roundup evidence on field counts be treated?

Expected answer: Grade D; an A/B test on the client traffic outranks it.
File: `frameworks/form-design-evidence.md`

### D16-Q15 (selection)
Home-service form with 14 fields: wizard or cut?

Expected answer: Cut to the first-call fields; a wizard does not fix length.
File: `frameworks/form-design-evidence.md`

### D16-Q16 (selection)
Under what condition would you keep more fields?

Expected answer: Regulated or high-value enquiries where qualified-lead rate
matters more than completions.
File: `frameworks/form-design-evidence.md`
