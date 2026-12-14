# Quality plan, audits and defect trends

Verified: 2026-12-13

Read at the start of a project that has more than one reviewer, a
fixed launch or a regulated claim, and when the same kind of fault
comes back. The gate before delivery is in
[pre-delivery gate](../../playbooks/pre-delivery-gate.md); this file is
the plan around it: what quality means here, who checks, and how to
read the faults found.

## The plan, one page

1. Quality targets, as checks a person can pass or fail: spelling and
   language, numbers equal across documents, links resolve, claims have
   a source, files in the agreed formats and sizes, accessibility
   items, the approver named.
2. A definition of done per deliverable type. The Scrum Guide's
   definition is a formal description of the state of the work when it
   meets the quality measures required [S6502]. Write one per type:
   "Static post done = copy approved, image approved, Arabic reviewed,
   alt text added, scheduled, tracking tag set."
3. Who checks what: the maker checks its own work against the list; a
   second agent or person checks the gate; the quality reviewer samples
   after the fact.
4. Where the checks sit on the plan: each as a task with a duration,
   before the approval step, not after.
5. How faults are recorded: the defect log below.
6. The audit: a sample read of finished work for the rules, after
   launch, monthly in a retainer.

Starting point: five targets for the project, no more. A list of
thirty is ticked, not read.

Depart from it when the work is a one-off internal job with no client
approval: the maker's list is the plan.

Trap: a quality plan that checks only form. A post can pass every
format check and carry a wrong price. Put one check on meaning: the
figure, the date, the claim, against the source.

## Web quality targets with thresholds

For a website, use published thresholds, not feeling [S6509] [S6508]:

- Largest Contentful Paint within 2.5 seconds, Interaction to Next
  Paint 200 milliseconds or less, measured at the 75th percentile of
  page loads, mobile and desktop separately [S6509].
- WCAG 2.2 is the W3C Recommendation of 12 December 2024 [S6508];
  name the level you test to (AA is the usual target) and the pages
  tested ([website delivery](website-delivery.md)).

These are targets of the agency's plan; no claim of compliance or
certification is made to a client or a regulator.

## The defect log

One row per fault found: id; deliverable; where found (maker check,
gate, client, live); type (language, number, link, format, claim, tag,
design); severity (blocks launch, fix before launch, fix later);
found date; fixed date; cause tag; owner.

Severity rule [judgment]: blocks launch = wrong price, wrong claim,
broken tracking or link on the main path, missing permit number; fix
before launch = visible errors; fix later = polish.

## Reading the trend

Count per deliverable type per week. Three numbers:

- Defect density: faults found at the gate per deliverable.
- Escape rate: faults found by the client or live, divided by all
  faults found. Escapes measure the gate's misses.
- First-pass rate: deliverables that pass the gate with no fault.

Worked reading (invented): a retainer, four weeks, 20 posts a week.
Gate faults found: 9, 7, 6, 5. Escapes (client found): 1, 2, 3, 4.
Escape rate: 1/10, 2/9, 3/9, 4/9 = 10, 22, 33, 44 per cent. The gate
finds fewer faults and the client finds more: the gate is getting
weaker, not the work better. Action: sample ten finished posts, find
what the gate misses, add one check, re-measure next week.

Rules:

1. A falling gate count with a rising escape rate is a warning, not
   a success.
2. Counts under ten per week are noisy; state the count and an
   interval ([small numbers](../../playbooks/pre-delivery-gate.md)).
3. Group faults by cause tag, not by who made them. The top cause
   gets a fix in the template or checklist.
4. A fault that reached the client goes to the lessons register
   ([lessons register](lessons-register.md)).

Trap: counting only what the client reports. It makes the gate look
perfect.

## Choosing

- Fixed launch, many reviewers: full plan and defect log.
- Retainer: definition of done per type, monthly audit sample, escape
  rate each month.
- Regulated claim: add a claim check against the source and the
  licence record before any other check.
- Tiny job: maker's list only.

Why not the others: an audit alone finds faults after launch; a gate
alone has no memory; a full plan on a tiny job costs more than the
faults it finds.

Guidance for planning, not legal advice.
