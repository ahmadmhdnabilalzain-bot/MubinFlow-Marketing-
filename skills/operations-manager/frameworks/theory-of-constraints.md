# Theory of constraints

Verified: 2026-12-06

Use when many stages look slow and you must choose where to act.
Do not use when the whole system is under-loaded (no stage has a
queue): then the constraint is demand, and the issue is sales or
marketing, not operations.

## The five focusing steps

1. **Identify** the constraint [S3]. In a creative line it is the
   stage with the largest queue in front of it and the lowest rate of
   finishing, not the stage people complain about most. Done when you
   can show queue age and throughput per stage.
2. **Exploit** it: get more from what exists [S3]. Keep it working only
   on valid work, remove interruptions, never starve it, never let it
   do work a cheaper stage could do. Done when its hands-on share of
   the day is measured and has risen.
3. **Subordinate** everything else to it [S3]. Upstream stages release
   work at the constraint's pace; downstream stages clear its output
   first. Done when WIP in front of the constraint is capped.
4. **Elevate** it: bigger changes or spend [S3]. Add a person, an agent,
   a freelancer or a tool. Only after steps 2 and 3. Done when the
   spend is approved and throughput is re-measured.
5. **Repeat** when the constraint moves, and watch for habits that
   have become the new limit [S3]. Done when the review names the
   current constraint.

Optimising a stage that is not the constraint brings little benefit
[S3]. Most real constraints in an agency are policies, not machines
or people [S3]: a rule that every asset needs the founder's approval;
a batch review on Thursdays; a sequential hand-off that could run in
parallel.

## Finding the constraint in a creative workflow

Typical stages: brief, strategy, copy, design, creative review, client
approval, build, QA, publish. For each stage compute, from the log:
queue age (median days waiting to start), stage cycle time, and
output per week. The constraint is the stage whose queue grows while
the stages after it are idle at times.

Tells: downstream people say "waiting for X" most often; the queue in
front of it is the oldest; it is at or above 90 per cent load; items
bunch at its door and thin out after it.

## Typical agency constraints and exploit moves

- **Creative Director review** (one reviewer for all assets): batch by
  client twice daily; review at the brief stage so fewer assets
  return; delegate low-risk formats to a written checklist.
- **Client approval:** state the rule in the onboarding pack (social 48
  hours of silence with a reminder at 24; video script 2 UAE working
  days; other approvals an email every 24 hours, no calls; about a month
  of silence closes the case).
- **Web developer:** protect from small requests; bundle them into
  a weekly release; give a template library for repeat page types.
- **Medical or legal sign-off at the client:** ask for it earlier, on
  the brief and claims list, not on finished assets.

## Worked mini-example

Per week, a stage log shows: copy finishes 9 items, design 6, review
10, build 8. Queue before design is 11 items (oldest 6 days); before
the others it is under 3 items. Design is the constraint at 6 per
week. Exploit: strip design of resizing work (move to a template and
an agent): design now finishes 8. Subordinate: copy releases 8 a week
to design, not 9. Elevate later if demand needs more than 8.

## When the standard move is wrong

- If the constraint is a person on a client side, you cannot elevate
  it; you can only exploit (ask earlier, smaller asks) and subordinate
  (plan around its real pace).
- Do not hold the whole line to the constraint's pace if the
  constraint is deliberately slow for quality (medical review). Plan
  its pace as a fixed input and fill the gaps with other clients'
  work.

## Choosing

Use it when one step limits the whole flow [judgment].

- Fits a pipeline where work waits at one signer or one agent. Find
  the constraint by where the queue grows, then protect it.
- Does not fit a system with no queue: improve the weakest quality
  step instead.
- Near alternative: speed up every step. Why not: gains elsewhere only
  grow the queue at the constraint.
- Trap: moving the constraint without noticing. Re-find it after each
  change.
