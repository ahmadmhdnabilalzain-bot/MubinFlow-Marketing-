# Questions: operations-manager, unit L5 (improvement methods)

A grader scores each answer against the file named. Tags: [core],
[expert] (a third of the set), [selection] (given a brief, which
approach and why not the others). Technical questions only.

### QL51 [core]
Q: What two clocks does a value-stream map count for each step?
Key: Process time (the work itself) and wait time (sitting in a queue); lead
time is their sum for one item. File: library/l5/lean-value-stream.md.

### QL52 [core]
Q: Where do the step times come from when mapping a stream?
Key: From the timestamps of about 10 real items in the work log, using medians,
not from what people say. File: library/l5/lean-value-stream.md.

### QL53 [core]
Q: How is flow efficiency computed and what does under 5 percent tell you?
Key: Total process time divided by lead time; queues dominate, so attack waits,
not skill. File: library/l5/lean-value-stream.md.

### QL54 [core]
Q: State Little's law as the pack uses it.
Key: Items in progress equal arrival rate times lead time; 6 a week at 3 weeks
means 18 open. File: library/l5/lean-value-stream.md.

### QL55 [core]
Q: What limits does an individuals chart use?
Key: Centre plus or minus 2.66 times the average moving range. File:
library/l5/spc.md.

### QL56 [core]
Q: What are Western Electric rules 1 and 4?
Key: 1: one point beyond a limit (about 1 in 370 by chance); 4: eight in a row
on one side of the centre. File: library/l5/spc.md.

### QL57 [expert]
Q: What minimum baseline does the script accept, and why that many?
Key: Eight points; fewer give limits that mean nothing. Twelve to twenty from a
quiet period is the aim. File: library/l5/spc.md; scripts/spc-chart.mjs.

### QL58 [core]
Q: What is a blameless review's first assumption?
Key: Everyone acted with good intent on the information they had; ask why the
system gave bad or incomplete information. File:
library/l5/service-management.md.

### QL59 [core]
Q: Name three triggers for an incident review.
Key: Client-visible error, wrong or unapproved send, client data leak; also a
missed contract date or a spend error over the cap. File:
library/l5/service-management.md.

### QL510 [core]
Q: How many objectives and key results does an OKR set hold, and what grade is
healthy?
Key: Three to five objectives, about three key results each; about 0.7 is
healthy, 1.0 always means too easy. File: library/l5/kpi-okr.md.

### QL511 [core]
Q: What fields must every KPI carry?
Key: Definition, owner, frequency, target, floor and the action that follows.
File: library/l5/kpi-okr.md.

### QL512 [core]
Q: When does a 5 Whys stop?
Key: When the answer is a process, rule, tool or missing check the agency
controls; five is not the point. File: library/l5/rca.md.

### QL513 [core]
Q: What does a Pareto count need first?
Key: A defect log with a cause code over 30 to 60 items. File:
library/l5/rca.md.

### QL514 [expert]
Q: The 48 hour reply promise sits above the chart's upper limit of 37.68. A 41
hour week is plotted. What is the correct reading and action?
Key: Beyond the process limit: a special cause even though inside the contract;
hunt it in the log (cover gap), do not alarm the client or change the promise.
File: library/l5/l5-example-spc.md.

### QL515 [expert]
Q: Why must limits be frozen from a clean baseline and not recomputed every
week?
Key: A spike widens recomputed limits and hides itself; recompute only after a
deliberate process change, logged. File: library/l5/spc.md.

### QL516 [expert]
Q: A team draws the client's 48 hour line as the control limit. What is wrong?
Key: A spec is not the process's voice; the control limit shows what the process
does. Mixing them hides instability and misreads Cpk. File: library/l5/spc.md.

### QL517 [expert]
Q: Cpk is 1.1 on a chart with a signal in week 5. What is the right order of
work?
Key: Fix stability first (cause hunt for the signal); Cpk is meaningless on an
unstable process; then judge against 1.33 for an existing process. File:
library/l5/spc.md.

### QL518 [expert]
Q: Stream flow efficiency is 8 percent, and the longest wait and the highest
rework are at one step. What does that suggest?
Key: That step is the constraint: fix the wait and rework there first, before
the others (theory of constraints). File: library/l5/lean-value-stream.md.

### QL519 [expert]
Q: A promise of 99.9 percent is set but the chart shows 94. What does the
error-budget policy say to do?
Key: Do not keep the promise as written; set it from the measured process, and
while budget is spent pause non-urgent change and fix reliability. File:
library/l5/service-management.md.

### QL520 [expert]
Q: Why does the pack refuse to tie OKR grades to pay?
Key: People sandbag key results; KPIs run the business, OKRs stretch it; pay on
grades kills the stretch. File: library/l5/kpi-okr.md.

### QL521 [expert]
Q: First-pass approval rises after the team sends fewer drafts. Which trap is
this and what is the fix?
Key: Goodhart: the measure became the target. Pair each KPI with a check number
such as a quality sample. File: library/l5/kpi-okr.md.

### QL522 [expert]
Q: A blameless review ends with 14 actions. What is wrong?
Key: Too many for owners to hold; pick 3 that remove the cause, each with owner,
date and a proof check. File: library/l5/service-management.md.

### QL523 [expert]
Q: The clock on a request may pause. When, and what must be written?
Key: Only while waiting on the client, with the pause recorded in the ticket;
never for internal waits. File: library/l5/service-management.md.

### QL524 [expert]
Q: When does Cpk's one-sided form fit, and what is it?
Key: For a limit on one side (turnaround under 48 hours): (limit minus mean)
over three standard deviations. File: library/l5/spc.md.

### QL525 [selection]
Q: Brief: a client complains campaigns are 'slow'; delivery varies 12 to 30 days
with no known cause. Which method first, and why not the others?
Key: Value-stream map from the log to see the waits. Not 5 Whys (no single
event), not a Pareto (no defect log), not a control chart yet (the stream is not
defined). File: library/l5/lean-value-stream.md.

### QL526 [selection]
Q: Brief: one live post went out with last year's date. Which cause tool, and
why not the others?
Key: 5 Whys: one event, one chain. Not a fishbone (no disputed causes), not
Pareto (a single defect), not a chart. File: library/l5/rca.md.

### QL527 [selection]
Q: Brief: rework has many repeat types and the budget fixes one. Which tool?
Key: Pareto on a coded defect log, then 5 Whys on the top cause; a fishbone
would list causes without ranking them. File: library/l5/rca.md.

### QL528 [selection]
Q: Brief: weekly cost per piece drifts upward over two months with no event.
Which approach?
Key: Control chart: a drift has no single event for 5 Whys; a stream map would
not show the shift; a threshold alert would miss it. File: library/l5/spc.md.

### QL529 [selection]
Q: Brief: a new service launches with no history. KPIs or OKRs?
Key: OKR key results for the quarter until a baseline exists; a KPI tree needs
history and a target based on a chart. File: library/l5/kpi-okr.md.

### QL530 [selection]
Q: Brief: a three-week outage of the client's inbound reporting. Which routine
and why not a stream map?
Key: Blameless review with timeline, then known-error log; the stream map is for
repeat work flow, not an event. File: library/l5/service-management.md.

### QL531 [selection]
Q: Brief: client requests arrive by chat, email and call with disputed clocks.
Fix?
Key: A service catalogue with request types and clock rules in one queue per
client; not another dashboard and not a full ITIL adoption. File:
library/l5/service-management.md.

### QL532 [selection]
Q: Brief: a one-off project overran. Chart, stream map or plan?
Key: Neither: with under 12 points a chart fails and a one-off is not a stream;
use a review and the plan and risk list. File: library/l5/spc.md.

### QL533 [selection]
Q: Brief: fewer than 10 items a quarter in a stream. How is it mapped?
Key: Once on a whiteboard from the log, skipping the percent-complete column; do
not build a chart. File: library/l5/lean-value-stream.md.

### QL534 [selection]
Q: Brief: the same fault appears for the third time in a month. Routine?
Key: Promote it in the known-error log to a problem with an owner and a fix
slot; not another incident review of the same event. File:
library/l5/service-management.md.
