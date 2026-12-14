# Questions J8 part 1: cro-specialist unit J8

Answer from the pack alone. Each shows the expected answer and the file.
Sources are dated 2026-12-14. Expert items are marked (expert).
Selection items are marked (selection).

### Q1
What are the two outputs of a Bayesian readout, and which one decides?

Expected: Chance that B beats A and expected loss of choosing B. The loss, in
  points of the metric, decides; chance alone never does.

File: library/j8/bayesian-reading.md What the numbers mean

### Q2
What does a flat Beta(1,1) prior do to each arm's posterior?

Expected: Each arm's rate is Beta with conversions plus 1 and misses plus 1.

File: library/j8/bayesian-reading.md What the numbers mean

### Q3 (expert)
With 5.0% against 5.5% and 10,000 visitors an arm, what is the chance B
  beats A, and what is the loss if B is chosen?

Expected: About 94.3% and about 0.008 point. At 2,000 an arm it is 76.0% and
  0.100 point.

File: library/j8/bayesian-reading.md Worked table

### Q4 (expert)
A team stops a Bayesian A/A test at the first chance above 95% or below 5%
  over ten looks. How often does it declare a winner?

Expected: About 32% (10% at the 99% bar) in the own run. Bayesian reads
  inflate with peeking as p-values do.

File: library/j8/bayesian-reading.md Bayesian does not remove peeking

### Q5 (selection)
A client wants a fixed yes or no for a contract on a checkout change. Which
  readout, and why not Bayesian chance to win?

Expected: Fixed horizon with an interval. Bayesian outputs depend on a prior
  and stopping rule that must be written, and are harder to audit.

File: library/j8/bayesian-reading.md Choosing

### Q6
What must be written before a Bayesian readout is allowed?

Expected: Stopping rule, prior and loss threshold, in the experiment plan
  before launch.

File: library/j8/bayesian-reading.md Decision rule

### Q7
How many false winners does looking five times produce in an A/A test, and
  ten times?

Expected: About 12.9% for five looks and 19.5% for ten, against 5% nominal.

File: library/j8/sequential-testing.md The cost of looking

### Q8
State Miller's counting rule.

Expected: Fix N successes. Stop with a win when treatment successes minus
  control successes reach 2 x sqrt(N); stop with no winner when T plus C
  reaches N. Failures are ignored.

File: library/j8/sequential-testing.md Method A

### Q9 (expert)
For N = 400 what is the boundary, and what did the run show for a true +20%
  lift on a 5% base?

Expected: Boundary 40. About 51% of runs found it, using about 340 successes on
  average; null false winners 3.7%.

File: library/j8/sequential-testing.md Method A

### Q10 (selection)
Rate 3% on a small site, no platform support, expected effect 40%. Which
  stopping method, and why not a tool's confidence sequence?

Expected: Miller's rule: cheap, safe at low rates, suits large effects. No
  platform means the sequence is not available.

File: library/j8/sequential-testing.md Choosing

### Q11 (expert)
What is the cost of a sequential confidence sequence against a fixed test?

Expected: Wider intervals, so a given lift needs more traffic to show;
  the gain is that looking is allowed.

File: library/j8/sequential-testing.md Method B

### Q12 (expert)
Why must Miller's rule not be used for revenue per visitor?

Expected: It is one-sided and counts successes only; it suits low-rate
  conversions, not two-sided or continuous metrics.

File: library/j8/sequential-testing.md Choosing

### Q13
When is CUPED worth using?

Expected: When the same units were measured before on the same metric and
  correlation is at least 0.3; fix covariate and window in the plan.

File: library/j8/cuped-worked.md Decision rule

### Q14
What fraction of variance is left at r 0.7, and how many units are saved?

Expected: About 0.51 left (0.52 in the run); roughly half the units.

File: library/j8/cuped-worked.md Own run

### Q15 (expert)
The invented cafe group has r 0.62. What happens to the detectable lift?

Expected: Variance left 0.62; the detectable lift falls from 4.8% to about
  3.8%, equal to 61% more customers.

File: library/j8/cuped-worked.md Worked case

### Q16 (selection)
A landing page for first-time visitors and a loyalty-app spend test: which
  suits CUPED, and why not the other?

Expected: The loyalty test. First visitors have no history, so r is near 0
  and the gain is nothing.

File: library/j8/cuped-worked.md Choosing

### Q17
Why must the covariate come from before assignment?

Expected: The arm could move a later covariate and bias the lift.

File: library/j8/cuped-worked.md Trap

### Q18
Raw and adjusted differences disagree by more than the interval. What do you
  do?

Expected: Stop and look for a pre-period imbalance; do not call the adjusted
  number more significant.

File: library/j8/cuped-worked.md Trap

### Q19
State the three bands of the sample-ratio check.

Expected: Below 0.001 do not read; 0.001 to 0.01 read as provisional after a
  cause is named; 0.01 or above carry on.

File: library/j8/sample-ratio-diagnosis.md Decision rule

### Q20 (expert)
A 51/49 split passes at 4,000 and fails at 40,000. Give the p-values.

Expected: 2,040 / 1,960 gives p 0.206; 20,400 / 19,600 gives p 0.00006.
  Large tests catch small leaks.

File: library/j8/sample-ratio-diagnosis.md The check
