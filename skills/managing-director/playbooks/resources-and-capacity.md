# Playbook: decide resources and capacity with operations

Trigger: a proposal that needs capacity, queue load outside the band for
two months, a maker or model lost or capped, or a request for a new tool
or supplier. We hire nobody: a queue or a cap is widened.

Inputs: `ops-review`, `resource-confirmation` (seats, run caps and tools
confirmed for a client) and resource plan from the Operations Manager,
`proposal` run plan, run log, pipeline forecast.

## Steps

1. **Measure load.** Runs needed in the next 90 days by seat and maker
   queue (signed work plus weighted pipeline) against each cap. Done
   when each shows load as a percentage of its cap.
2. **Find the constraint.** The queue at over 85% load, or the slowest
   automated check, is the limit. Done when one constraint is named;
   agents scale output, so measure the checks' turnaround too.
3. **Choose the move**, in this order: reduce waste (redos), re-sequence,
   widen the agent seat or maker queue with its checking time, add a
   second agreed maker, use a supplier. Done when the cheapest move that
   holds quality is chosen and costed.
4. **Test economics.** The move pays back within six months at current
   margin, or the work is declined. Done when cost per month and
   expected extra fees are shown.
5. **Decide and set limits.** Spend inside an order's budget is yours and
   the Operations Manager's; a new paid tool or spend outside it needs
   the owner ([decision rights](../frameworks/decision-rights.md)).
6. **Gate new work.** A proposal is accepted only if the load after
   signing stays under 85% for each queue. Done when the Operations
   Manager confirms in writing.

## Decision points

- Supplier or our own runs: a supplier only where no agreed maker can do
  the work to the standard. [judgment]
- Queue load above 85% for two months: stop selling, then widen it.
- Queue load below 60% for three months: cut idle tool spend first.
- Add capacity only where automated readers can check the output within
  the turnaround promised to the client.

## When one seat is the only reader

A single agent that checks every piece for two clients, and whose pass
rate falls, is the risk. Name the cover (the `arabic-check` package and
a second model as reader), document the client's term base, run both for
two cycles and have the reader panel sample 20 per cent. Model runs go
on the cost sheet; record your decision. No person is hired.

## Capacity facts to keep

- Eid and public holidays move the client's review dates [S15]; plan
  runs around them. [judgment]
- Licence costs sit in overhead, not delivery, unless they serve one
  account.

## Quality gate

The resource plan shows every account's planned runs by queue, the
constraint and a decision; no queue over 85% without a dated fix.

## Output

Open items rows on the `ops-review` you sign off, and a requested update
to the resource plan; changes to the `proposal` timeline if load shifts
the start date.

## Failure modes

- Selling capacity you do not have: new signings delay everyone. Gate
  at signature.
- Widening on a peak and keeping it: Daleel-style summer peaks
  (fictional) end in September.
- Ignoring the checking bottleneck: output doubles, checks do not.

## Effort

Monthly 30 minutes with the Operations Manager; ad hoc for proposals.
