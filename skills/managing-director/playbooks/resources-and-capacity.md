# Playbook: decide resources and capacity with operations

Trigger: a proposal that needs capacity, utilisation outside the band for
two months, a vacancy, or a request for a freelancer or a new tool.

Inputs: `ops-review`, `resource-confirmation` (people, hours and tools
confirmed for a client) and resource plan from the Operations Manager,
`proposal` hours,
hours plan from the proposal, time-tracking data, pipeline forecast.

## Steps

1. **Measure load.** Hours needed in the next 90 days by role (signed
   work plus weighted pipeline) against available hours. Done when
   each role shows load as a percentage of capacity, with human and AI
   agent capacity listed separately.
2. **Find the constraint.** The role at over 85% load, or the slowest automated
   check, is the limit. Done when one constraint is named; AI
   agents scale output, so measure the checks' turnaround too.
3. **Choose the move**, in this order: reduce waste (rework, meetings),
   re-sequence, add AI agent capacity with its review time, use a
   freelancer, hire. Done when the cheapest move that holds quality is
   chosen and costed.
4. **Test economics.** The move pays back within six months at current
   margin, or the work is declined. Done when cost per month and
   expected extra fees are shown.
5. **Decide and set limits.** You decide freelancer engagements over 90
   days and the Operations Manager short ones, inside order budgets; a
   hire or other new paid spend needs the owner ([decision rights](
   ../frameworks/decision-rights.md)).
6. **Gate new work.** A proposal is accepted only if the load after
   signing stays under 85% for each role. Done when the Operations
   Manager confirms in writing.

## Decision points

- Hire versus freelancer: hire when a role is needed above 60% of a full
  week for six months or more; otherwise freelancer. [judgment]
- Utilisation above 85% for two months: stop selling, then add
  capacity; a team at that level makes errors and leaves.
- Utilisation below 60% for three months: fill with the pipeline, cut
  freelancers first, then review headcount.
- AI agents: add capacity only where automated readers can
  check the output within the turnaround promised to the client.

## When one seat is the only reader

A single agent that checks every piece for two clients, and whose pass
rate falls, is the risk. Name the cover (the `arabic-check` package and
a second model as reader), document the client's term base, run both for
two cycles and have the reader panel sample 20 per cent. Model runs go
on the cost sheet; record your decision. No person is hired.

## Capacity facts to keep

- Ramadan 2026 cut private-sector working hours by two hours a day;
  the decision is made each year [S15]. Summer leave
  clusters in July to August; plan cover. [judgment]
- Contractor and licence costs sit in overhead, not delivery, unless
  they serve one account.

## Quality gate

The resource plan shows every account's planned hours by role, the
constraint and a decision; no role over 85% without a dated fix.

## Output

Open items rows on the `ops-review` you sign off, and a requested update
to the resource plan; changes to the `proposal` timeline if load shifts
the start date.

## Failure modes

- Selling capacity you do not have: new signings delay everyone. Gate
  at signature.
- Hiring on a peak: Daleel-style summer peaks (fictional) end in
  September; use contractors for seasonal peaks.
- Ignoring the checking bottleneck: output doubles, checks do not.

## Effort

Monthly 30 minutes with the Operations Manager; ad hoc for proposals.
