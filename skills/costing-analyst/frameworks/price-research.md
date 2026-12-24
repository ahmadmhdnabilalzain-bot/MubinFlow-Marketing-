# Price research: Van Westendorp, Gabor-Granger, conjoint

> Parked (4qq): no price study is run until the owner reopens pricing;
> only the two social packages have told prices (4ro).

Verified: 2026-12-13. Read when a package is to be sold to many buyers
and someone asks "what will the market pay", when tiers or variants are
being built, or when a client's own survey or a rival's price page has to
be read. The agency's price is the owner's fixed price, no discount
(4ml, 4bh) ([price rule](price-rule.md)). Research
here never sets the price. It answers three other questions: what
package shapes the market expects at a price, which feature drives the
choice, and whether the price the rule gives sits inside what buyers see
as fair. When it sits outside, the package changes, not the price.

Map: "What the study can change" first; "Where the data comes from";
then one section per method; "Choosing"; "Traps". The script is
`scripts/price-research.mjs`; the playbook is [run a price
study](../playbooks/run-a-price-study.md).

## What the study can change

- The scope of a variant: a client's fair-price range tops out below the
  full package's reference level; build a variant that lands inside
  the range.
- The tier names and steps ([price ladder and cuts](
  price-ladder-and-cuts.md)).
- Which feature to add or drop: conjoint shows what buyers trade off.
- What not to build: a package nobody values at its price.

Research never lowers a price below the owner's fixed price, adds a discount, or
raises the price above the owner's fixed price. A result below the rule price is
read as "the market sees this package as costlier than its worth": change the
package.

## Where the data comes from

The agency runs without people, so a study is only as good as the
respondents it can reach by automated means and without spend. In order of
cost:

1. **Win and loss log**: every proposal with its price, scope, sector and
   outcome. Free; biased to buyers who asked. Needs at least 30 outcomes
   per package type before a pattern means anything `[judgment]`.
2. **Public price pages** of rival agencies and platforms: read them with
   the web tools ([web tools](../tools.md)); record date and what each
   price includes; compare per deliverable, not per package.
3. **A client's own survey of its customers** where a client asks the
   question for its own product, or data a client already holds.
4. **Landing-page price tests**: show variants to ad traffic and count
   enquiries; follow the test statistics in the [measurement](
   ../../measurement/SKILL.md) pack. Real traffic spend belongs to a
   client or the company; the analyst never starts paid traffic.
5. **A paid panel of respondents**: needs the owner; named here, never
   bought by the analyst.

A study with fewer respondents than a method needs (below) is a prompt for
the managing director, not a finding.

## Van Westendorp price sensitivity meter

**What it is.** Four questions per respondent: at what price is the
product so cheap you doubt its quality, a bargain, getting expensive but
still considered, and too expensive to consider [S5824]. The answers
become four cumulative curves; where they cross gives a range of prices
buyers see as acceptable and named points inside it [S5828][S5829].
Sources name the crossing points differently; the arithmetic is the same
four crossings, and the script uses these: marginal cheapness (too cheap
x expensive), optimal price point (too cheap x too expensive),
indifference point (cheap x expensive), marginal expensiveness (cheap x
too expensive) [S5829][S5828].

**Rule.** Use it for a new or simple package with no price benchmark, to
find the range in which to place variants. Reads: the span from marginal
cheapness to marginal expensiveness is the range; the optimal point is
where the fewest people reject the price from either side [S5828].

**Starting point.**

1. Write the four questions in the respondent's language, one sentence of
   package description above them, and the price unit stated (a month, as an
   index of the reference level, no VAT line).
2. Collect at least 100 respondents `[judgment]`; below 50 the curves
   are noise.
3. Drop illogical rows (too cheap above cheap, or expensive below cheap):
   the script does it and reports how many.
4. Apply by reading: `scripts/price-research.mjs vw survey.csv`; read the range
   and note any inversion (marginal cheapness above marginal
   expensiveness means the questions were misread; rerun the wording).

**When to depart.** For an established product, monadic questions and
conjoint are usually better for an optimal price [S5824]. The method
tells acceptability, not demand: it does not say how many would buy
[S5828].

**Trap.** Respondents read "too cheap" as "cheapest" and answer low;
have a fresh reader agent read the wording first. A second trap: treating the
optimal point as the price to charge. Here it is a check on the rule
price, nothing more.

**Ran here.** On a fictional 12-respondent file for a monthly social
package as an index, the script returned marginal cheapness 50,
optimal point 50, indifference 68, marginal expensiveness 71; the sample
is far below 100 and the numbers only prove the arithmetic.

## Gabor-Granger

**What it is.** Each respondent sees one price at a time and says yes or
no to buying; the highest accepted price per person builds a demand curve
and, times price, a revenue curve [S5826][S5823].

**Rule.** Use it for an established package where the question is
whether to move within a band. Use 8 to 15 price levels [S5823]; about 100
participants show roughly where the peak sits and about 300 give a result
to be confident in [S5826].

**Starting point.**

1. Choose levels around the rule price, say the owner's fixed price less 30% to
   plus 30%, at even steps `[judgment]`.
2. Ask the follow-on question (higher after yes, lower after no) so each
   respondent's ceiling is found; file `max_price` per respondent.
3. Apply by reading `scripts/price-research.mjs gg survey.csv --cost N`, with N
   the sheet cost in the same unit. The script gives demand, revenue and
   profit at each price, and flags a peak at the edge of the tested range
   (extend the range and run again).

**Depart.** The most profitable price sits above the revenue peak when
extra customers cost something [S5826]. The agency's customer has a sheet
cost, so read the profit column. On the fictional file with a sheet cost
of 2.5 the revenue peak was 10 and the profit peak 12: price rose with
cost counted.

**Trap.** Respondents who see that a price is being set may understate
what they would pay [S5823]; show the price as one of several details,
not the question. Stated intent also exceeds real purchase; shade the
demand column down by a stated factor and say which `[judgment]`.

## Conjoint (choice-based)

**What it is.** Respondents choose among packages that differ in features
and price; analysis of the choices values each feature and simulates
demand for any configuration [S5825].

**Rule.** Use it to design tiers: which features justify a step in price
and which are free to drop. It is the method for a many-feature package
sold to many buyers.

**Starting point.** Four to six features, three levels each, price as
one feature; 12 choice tasks per respondent; at least 200 respondents
`[judgment]`. Analysis needs choice-modelling software; paid tools are
named and marked needs the owner (Sawtooth's tools are quote-only
[S5825]; hosted tools charge per study). Open-source choice-model
packages exist; check the licence and upkeep before use. [unverified]

**Depart.** Conjoint is overbuilt for a bespoke enterprise deal or a
niche package with under 100 possible buyers; use the managing
director's value test there (the client's expected gain against the
price).

**Trap.** Features that cannot be sold separately in practice (a review
step the agency always runs) must stay out of the design; do not ask
buyers to trade away a check the agency will not drop.

## Choosing

Reference methods are ideas; the brief decides. Write why the method
fits and why the near ones do not.

- **Win and loss log**: fits any package already quoted 30 or more
  times. Misfit: a new package; there is nothing to log.
- **Van Westendorp**: fits a new package whose range is unknown and
  respondents are available (100 or more). Misfit: a package with
  several rivals' prices known; read those instead. Misfit: forecasting
  demand.
- **Gabor-Granger**: fits an existing package and a question of "up or
  down a step". Misfit: a package with no price history to centre the
  levels on; run Van Westendorp first.
- **Conjoint**: fits tier design with several features and a large
  respondent base. Misfit: small samples; costly.
- **Landing-page test**: fits a standard package with ad traffic. Misfit:
  low traffic; the test never finishes (see the measurement pack for
  sample size).
- **None; value test**: fits a one-off enterprise deal.

## Traps

- Reporting an optimal price without the sample size and the date.
- Mixing currencies or VAT-inclusive and exclusive answers in one file.
- Using a client survey about the client's product as if it priced the
  agency's package.
- Letting a study start a discount. The rule stands.
