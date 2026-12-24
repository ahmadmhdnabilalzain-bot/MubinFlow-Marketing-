# Costing an AI-operated agency as a whole: cost per agent role

Verified: 2026-12-14

Each of the agency's roles runs playbooks; each run has a priced
cost. The agency-wide model adds them up, so the owner sees cost per
post, per client and per role, and the analyst can spot the role
that drifts. The FinOps framework calls this unit economics [S10409].

## Three meters

- Text and review roles: tokens in and out, counted in the
  [token budgets](../../frameworks/token-budgets.md).
- Generation roles: seconds, images, characters or credits, from
  the [rate card](../../frameworks/rate-card.md).
- Local tool roles (editing, grading, render): machine time or GPU
  hours ([GPU lines](../../frameworks/gpu-render-lines.md)).

Verified again 2026-12-14: the Claude rate the token budgets use,
Fable 5.2 USD 8 in and 40 out a million, is the page's rate [S10401].
The run figures below are at that rate, a worst-case ceiling: the
agents run the cheaper models of `org/runtime.json`
([agent work](../../frameworks/average-agent-work.md)).

## The model

1. Per role run: from the token budget (for example Copywriter
   captions USD 0.863, Film Editor rough cut USD 1.126).
2. Per post type: sum of the runs the post needs (picture USD 4.44,
   carousel 4.38, film 7.46 of text runs; month-level runs USD 4.55 a
   client) plus its generation lines.
3. Per client month: posts by type x their cost, plus the month
   runs, plus generation, plus allocated shared cost
   ([allocation](hosting-and-shared-allocation.md)).
4. Agency month: the sum over clients, plus fixed costs.
5. Unit costs: per post, per client, per role-run, and the share of
   each role in the total.

## Worked (invented agency, one month)

Five clients; 40 picture posts, 10 carousels, 8 films of 8 seconds:

- Text runs: 40 x 4.44 = 177.60; 10 x 4.38 = 43.80; 8 x 7.46 = 59.68;
  five month-level runs 5 x 4.55 = 22.75. Subtotal USD 303.83.
- Generation: film seconds 8 x 8 x 0.20 / 0.9 = USD 14.22 (stills
  and voice not counted in this illustration).
- Variable cost USD 318.05 over 58 posts: USD 5.48 a post.

Agency fixed costs (plans, hosting, monitoring) come after, from the
dated plan pages; hosting spend not already approved needs the
owner. Cost per post then includes the fixed share.

## Reading it

- Each role's share of text cost shows where a prompt or review
  step grew. A rise of 20% in one role's run cost in a month sets an
  [anomaly](forecast-and-anomalies.md) check.
- The model reconciles to the month's bills: sum of modelled cost
  against the vendor invoices; a gap above 10% means a role runs
  something the model does not count [judgment].

## Traps

- Counting a role's run twice (review inside a post and again at
  month level).
- Using last month's run counts for a new package.
- Forgetting that generation lines depend on rejects
  ([retries](../../frameworks/retries-and-rejects.md)).

## Choosing

- Per post-type model: fits pricing a package. Per role model:
  fits finding a drifting step; it does not price anything. Full
  agency model: fits the owner's monthly view.
- Near alternative: one blended cost per post. Not chosen: the
  film and picture mix differs by client.
