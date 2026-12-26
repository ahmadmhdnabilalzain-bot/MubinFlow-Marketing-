# D16 questions: test platforms, heuristics, funnels, forms (CRO)

Technical questions with keys (4gs). Core, expert, selection (4gx).

### D16-Q7 (core)
What scale does Nielsen use for severity, and when is it rated?

Expected answer: 0 to 4, rated after the hunt on the merged list, ideally by
three raters.
File: `playbooks/heuristic-evaluation.md`

### D16-Q8 (expert)
Why should a hamburger menu not always be logged as a defect?

Expected answer: It breaks recognition rather than recall but on a phone
is often the sensible trade; write the reason beside it and test the
choice with task-visitor runs.
File: `playbooks/heuristic-evaluation.md`

### D16-Q9 (selection)
Redesign proposal needing proof for a client: review or test?

Expected answer: Task-visitor runs (no recruiting): five users find most
problems, and a number needs 20 or more; a review alone does not fit.
File: `playbooks/heuristic-evaluation.md`

### D16-Q13 (core)
Give a case where a multi-step form fits, and how it opens and ends.

Expected answer: A long B2B demo request of nine fields: an easy first
step, phone or email last; fewer fields and enrichment after is the near
alternative.
File: `frameworks/form-design-evidence.md`

### D16-Q14 (expert)
How should vendor roundup evidence on field counts be graded?

Expected answer: Grade D: sample sizes were not stated; it is weak
evidence that fewer fields lift leads.
File: `frameworks/form-design-evidence.md`

### D16-Q16 (selection)
Under what condition would you keep more fields?

Expected answer: Regulated or high-value enquiries where qualified-lead rate
matters more than completions.
File: `frameworks/form-design-evidence.md`
