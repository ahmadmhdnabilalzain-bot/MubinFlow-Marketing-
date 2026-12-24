# Playbook: customer journey map and channel plan

Produces the channel section of `marketing-strategy`.

## Trigger

Objectives and KPI tree are agreed ([objectives](objectives-kpi-tree.md)).

## Inputs

Artifacts consumed: `research-dossier`, `client-brief`,
`measurement-plan` v1 where signed; the KPI tree in the strategy.

Target segments and entry points ([audience](audience-segmentation.md)),
positioning, baseline funnel, channel audit, budget, capacity.

## Steps

1. **Map the real journey.** From interviews and booking records, list
   the steps from trigger to repeat purchase for the primary segment:
   trigger, search or ask, shortlist, check proof, contact, decide,
   buy, use, return. Note the time between steps and where people drop.
   Done when each step has a duration, a drop rate or an estimate flag.
2. **Find the journey's weakest step.** Pick the one stage where fixing
   gives the largest revenue gain per dirham (rank by drop times
   volume times value). Done when you can state the leak in one line.
3. **Assign a job to each channel.** Each channel has one job at one
   stage: reach, capture demand, convince, convert, retain. Done when no
   channel has two jobs and no stage has none.
4. **Apply selection rules.** Include a channel only if: (a) the target
   segment is reachable there at a stated cost; (b) the budget funds
   enough volume to learn (see
   [test and learn](../frameworks/test-and-learn.md)); (c) the client can
   serve the leads it brings; (d) tracking can credit it. Fail any: it
   is out or deferred, and the reason is written. [judgment]
5. **Fix the foundations first.** Rank tracking, Business Profile, site
   speed and booking route above new media; money into leaking
   funnels is waste. Done when each foundation task is on the
   [roadmap](roadmap-90d.md) before launch.
6. **Split the budget.** Start from the
   [playbook shape](../frameworks/playbook-shapes.md) default, then
   adjust. Typical start for a small account: 60 to 80% to demand
   capture, 15 to 30% to reach, 10 to 15% to test
   (a new budget up to 20%). Done when the split
   sums to the budget and shows the monthly pacing. [judgment]
6b. **Borrowed ratio check.** A split borrowed from a study (60:40,
   a share for reach) is a benchmark, not a pack fact. Before it sets
   the split, work these steps
   ([brand and activation](../frameworks/brand-and-activation.md)).
   1. Name the study, market, years, sample and what it counted.
   2. Grade it benchmarked, never measured here.
   3. List the confounders it cannot rule out: entries chosen by who
      submits, category, budget size, period, how "activation" was
      defined.
   4. Keep the study's detail the study's: do not carry its second
      figures, labels or thresholds into this client's plan.
   5. Shift spend in stages with a test and a read date.
   Done when the split cites its study with the grade and the
   confounders, and the first shift has a test and a date. Worked
   case: [Khayal Furniture](../examples/borrowed-ratio-khayal-furniture.md).
7. **Set channel KPIs and the next test.** One leading and one lagging
   KPI each, with floor, target and stretch from the tree. Done when
   each channel's first test is named.
8. **Write the plan table** (channel, job, segment, message, KPI, budget,
   owner) and hand to the Performance Lead for review
   ([team briefing](team-briefing.md)). Done when the Performance Lead
   has answered in writing.

## Decision points

- Budget under AED 15,000 a month: run at most two paid channels plus
  owned; spreading thinner starves learning. [judgment]
- Demand is capacity-bound (home services): shift money from paid
  acquisition to retention and referral before the peak.
- Regulated claims limit creative (healthcare, tax): lean on search,
  reviews and education content; schedule approval time.
- The client insists on a channel the rules reject: include it as a
  capped test with a stop rule, not as a pillar.

## Quality gate

Every channel passes the four rules; every dirham is assigned; the
Performance Lead can run the plan without asking what it means.

## Failure modes

- Channel list copied from the last client. Detect: no segment named.
- "Always-on social" with no job. Fix: give it a stage and a KPI.
- Funding top-of-funnel while conversion is broken. Detect: site
  conversion below the shape's floor.
- Every channel gets a little. Fix: concentrate; fund below the
  learning threshold only as an explicit test.

## Effort

One to two days.
