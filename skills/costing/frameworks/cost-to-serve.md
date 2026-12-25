# Cost to serve, client profitability and break-even

Verified: 2026-12-13. Read when a client's month ran over its sheet, when
the managing director asks which clients earn and which do not, when a
new service or tool needs a break-even, or when a sheet seems to miss
cost lines every month. The sheet estimates the direct cost of a package
before it is sold; cost to serve is what the client actually costs the
agency to serve, month by month. Pricing is parked (4qq): this file
measures cost only. A gap between the two changes the next sheet or
the scope.

Map: "Three measures" first; "Capacity rate and time equations" for the
method; "Client profitability"; "Break-even"; "What to do with a loss";
"Choosing".

## Three measures

1. **Sheet cost** S: the dated estimate for the package as sold.
2. **Cost to serve** C: S as actually spent, plus checks and reruns the
   package used, plus unbilled change work, plus the client's equal
   share of fixed and shared lines ([shared and fixed costs](
   shared-and-fixed-costs.md)).
3. **Overrun** C - S, shown as a share of S.

Example: a social package with a sheet S of USD 545 and an actual C
of USD 709 has an overrun of USD 164, 30% of the sheet. An overrun
over 20% of the sheet is flagged to the Operations Manager, who tells
the Managing Director.

## Capacity rate and time equations

Time-driven costing gives the two numbers an estimate needs: the cost of
supplying capacity per unit of time and the time an activity takes [S5827].

**Rule.** Unit cost of capacity = cost of capacity supplied / practical
capacity, with practical capacity set at about 80 to 85% of theoretical
[S5827]. Where a resource is rented, price its practical hour, not its
nominal hour.

**Starting point for this agency.**

1. Rented GPU time: cost an hour at the rental price divided by 0.8
   [S5827] `[judgment]`; a render that needs 3 hours on a USD 1.50 hour
   costs 3 x 1.50 / 0.8 = USD 5.63, not 4.50 ([GPU and render lines](
   gpu-render-lines.md)).
2. Model runs: the unit is a token; cost per run is tokens x the card's
   rate ([token counts](token-budgets.md)). The practical-capacity idea
   becomes the pass rate: a generation line carries 1 / 0.9 of its
   price ([pass rate](retries-and-rejects.md)).
3. Time equations become count equations. Write each activity as a base
   plus add-ons, as the method does for packaging time [S5827]:
   `review = base + per piece + per language + per film second`. Every
   add-on is a characteristic already on the order: pieces, languages,
   film length, platform, regulated sector.
4. Calibrate each quarter: compare the equation's prediction with the
   actual months; change the coefficient that is off, not the sheet in
   one client's favour.

**When to depart.** A model built for one service can be a template for
the next [S5827], but a new service with no actuals starts from analogy
(the closest sheet) and is marked as such until three months of actuals
exist.

**Trap.** Allocating overhead by revenue. A client that runs few
checks pays for the client that runs many. Allocate by the driver (runs,
checks, new orders), and show the driver on the line.

## Client profitability

Method, once the agency has 10 or more clients `[judgment]`:

1. For each client and month: P, S, C, from the variance check ([monthly
   variance check](../playbooks/monthly-variance-check.md)).
2. Contribution P - C and margin; rank clients by contribution.
3. Accumulate from the top: the share of total contribution reached by
   the first client, first two, and so on (the whale curve). A curve that
   peaks above 100% before falling means some clients subtract from
   the whole.
4. Flag each client with a margin below 60% for three months running, or
   contribution below zero in any month `[judgment]`.
5. For each flagged client find the driver: retries above 10% (the 90%
   pass rate), reviews above plan, unbilled change work, a sheet that
   missed a line.

Run the managing director's cost-to-serve sum for one package: the
agency-sums script's `cost-to-serve` command takes the sheet, checks,
reruns and pieces and prints the gap against the sheet.

## Break-even

**For a package line.** Packages needed to cover fixed monthly cost F = F /
(P - S) per package, where P is whatever the owner sets (parked here) and S
the sheet; this file holds no figure for P. The cost side is shown on its
own: in an invented example, fixed monthly lines of USD 11,400 (shared tools
and a share of the operator's cost) are spread over the packages actually
run, and the sheet shows each package's share.

**For a new tool or service.** Months to recover = outlay / monthly
contribution it adds. In an invented example, a tool that costs USD
980 a year
and saves two sheet hours a month is judged on those hours; a tool
that adds no sold package and saves no hours does not pay back at any
volume.

**For a discount.** See [discounts and ladders](discount-ladder.md): the
volume increase to repay a discount d at margin m is d / (m - d).

## What to do with a loss

1. Re-estimate the package with actual counts; if the equation was
   wrong, correct it for all clients.
2. If the client's behaviour made the cost (more changes asked), bill
   new orders from now; log the past ones.
3. If the package shape is wrong, offer a variant at the next renewal
   ([price ladder and cuts](price-ladder-and-cuts.md)).
4. Never end a client for cost alone (4gi). The decision is to
   re-scope and to fix the rule that let the overrun happen.

## Choosing

Fit the method to the question, not the other way round.

- **Monthly variance check** (sheet against actual): fits any month;
  cheap. Misfit: finding why a pattern repeats across clients.
- **Count equations (time-driven)**: fits many package types with
  variable counts. Misfit: fewer than five packages sold; use the
  variance check.
- **Full activity-based costing**: not used here; it needs a heavy
  interview and upkeep, which a time-driven model avoids by using a
  few equations `[judgment]`.
- **Whale curve**: fits 10 or more clients. Misfit: fewer; a table is
  clearer.
- **Break-even per package**: fits a new service or tool. Misfit: a
  one-off job.
