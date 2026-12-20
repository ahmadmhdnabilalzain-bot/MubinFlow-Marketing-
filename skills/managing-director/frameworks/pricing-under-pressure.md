# Pricing under pressure

> Parked (LEDGER 4qq, 4qs, 4qy): pricing is parked. Any price below is
> held data, never quoted to a client; the amount is set later by the
> owner, paid in full in advance with no deposit, and nobody sets or
> adjusts a price by hand.

Verified: 2026-12-13

Use when a client or rival pushes the price, when a fee is tied to a
share of revenue, or when a ladder of tiers is built. The agency's price
rule stands in every case: price is the owner's fixed price (never cost times a
number, 4ml); no minimum package price; no
discount, margin test, fee review or retention offer changes it. This
file adds no other rule. When you need
X, read from: a cheaper rival, section 1; other numbers in the brief,
1b; hold or concede, section 2; revenue share with a seasonal base,
section 3; a tier ladder, section 4.

## 1. A cheaper rival, run by bots or not

1. Ask for the rival's written scope. Compare line by line: pieces,
   languages, rounds, reports, reviews, who is accountable. A price with
   no scope beside it is not a quote.
2. Ask the Costing Analyst for a dated sheet of the package as it
   stands, and two or three reduced variants (fewer pieces, one
   language, lighter reports). Each variant is priced at the owner's fixed
   price.
3. No cut is given and no test line is computed: the price of each variant
   is its own fixed price, nothing else.
4. Reply with a trade, never a bare cut and never a lower price:
   the full package at its price, or a smaller package at its own price.
   Say what fell (drafting time) and what did not (review, brand and
   legal checks, accountability).
5. Settle it yourself: the price is the owner's fixed price; record the
   decision in four lines (decision, reason, who is told, reversal
   trigger).

## 1b. When the brief carries other numbers

Open section 2b of [AI agency pricing](ai-agency-pricing.md). In short:
- Human hours or rates in the brief: quote the owner's fixed price, state the
  gap and record it as evidence; the human figure is never a price.
- A rival under the rule: test what it omits, say the agency cannot meet
  it, record it, build no tier to reach it.
- Exclusivity asked: no premium; decline, or settle it on the forgone gross
  profit as a costed
  decision on record.
- A rise to restore a margin: not a target; show the cost of waiting and
  record it.
A test line is a test of the sheet, never a price input ([agency economics](
agency-economics.md)).

Worked case (fictional): a dental-supply buyer asks for exclusivity in
its category. The agency holds 12 clients, AED 4.0m of fees; two are in
the category (AED 0.7m) at 58% gross margin. Forgone gross profit:
0.7m x 0.58 = AED 406,000 a year, plus category work not taken. No
premium is priced. Settle it: decline, with AED 406,000 a year on the
record as the cost of saying yes. [judgment]

## 2. Hold or concede, against a churn threat

First test the threat. It is real when it is written, has a deadline,
comes from procurement or the economic buyer, and names a rival. A
spoken "we may leave" is a signal, not a decision.

Break-even, in the client's own numbers (F annual fee, d the cut asked):
- Cost of conceding for a year: d x F, all of it margin.
- Cost of losing: the account's contribution until the revenue is
  replaced. Contribution = F x delivery margin; replacement time T in
  months, three to six for work of the same size [judgment].
  Loss = F x margin x T / 12.
- Either way no discount is given and no retention offer is made: the
  price stays the owner's fixed price. Offer a smaller package at its own sheet
  price, and let a tender run if it comes.
- **Walk-away chance (break-even churn).** Find the chance of losing the
  client at which
  giving the cut and holding cost the same. Let p be that chance and C
  the annual cost to serve. Giving the cut leaves F x (1 - d) - C.
  Holding leaves (1 - p) x (F - C). Setting them equal:
  p = 1 - (F x (1 - d) - C) / (F - C). Run
  `node scripts/agency-sums.mjs break-even-churn --fee F --cut d
  --cost C`; the script puts p back into both sides and shows them
  equal. Done when both sides print the same figure.
- The answer is evidence only; no cut is given (4ml). It tells you how
  likely the loss must be before a cut would pay, and the usual reply
  is that the client's own chance is lower: hold.

Worked case (fictional): a Dubai fitness studio, F = AED 144,000, C =
AED 72,000, d = 15%. Giving the cut leaves 122,400 - 72,000 = AED
50,400. Break-even p = 1 - 50,400 / 72,000 = 30%. Holding leaves 0.7 x
72,000 = AED 50,400: equal. The studio has named no rival and set no
deadline, so the chance it leaves is under 30%: hold, offer a smaller
package on its own sheet, record the decision.

Worked case (fictional): Najm Retail, F = AED 600,000, margin 55%, d =
15%. Concede: 0.15 x 600,000 = AED 90,000 a year. Lose: 600,000 x 0.55 x
4 / 12 = AED 110,000. A cut looks cheaper by AED 20,000 on paper,
but none is given: it breaks the price rule and resets the anchor for
renewal and for the next client who asks. Offer the scope trade only.
If the account is above 20% of fee revenue, start a reduction plan
whichever way it goes
([agency economics](agency-economics.md)). Next step: sheets from the
Costing Analyst by Friday; your recorded decision before Monday.

## 3. A fee tied to a revenue share, with a seasonal base

A pure share of revenue is refused. Offer the sheet price as the base,
plus a capped bonus on a result both sides can read in the client's own
system ([pricing models](pricing-models.md)).

1. Define the base revenue: net of VAT and returns, one source.
2. Take last year by month. The bonus baseline is the same month last
   year, not a flat average; a flat average pays a bonus for the
   season, not for us.
3. Cash test: the share in the quietest month against the monthly cost
   of serving. Where the share falls under cost, the base must cover it.
4. Cap the bonus (30% of base is the figure already in the
   [AI package pricing](../playbooks/ai-package-pricing.md) playbook) and set a
   window of at least 90 days.

Worked case (fictional): 6% of AED 18m online revenue, 40% falling in
three months. Peak month 2.4m x 6% = AED 144,000; other months about
1.2m x 6% = AED 72,000; a summer month at 0.8m gives AED 48,000. Cost
of serving is level, say AED 60,000, so summer loses AED 12,000. Base
from the sheet covers it; the bonus pays only on growth over each
month's own baseline. Next step: ask the client for revenue by month
for two years, by Thursday.

## 4. Coherence of a tiered price ladder

1. Price each tier at the owner's price for its contents. A tier
   priced to look tidy breaks the rule; change the contents, not the
   price.
2. Compute the price per piece for each tier. It should fall or hold as
   tiers grow, unless a service is added (film, a second language).
3. Check the steps. A step much smaller than the extra work it buys
   makes the lower tier a decoy; a step far larger than the extra work
   makes the upper tier a trap. Where a step buys one extra piece for
   a large jump, reshape the tier.
4. Check that no tier undercuts a richer tier's per-piece price by so
   much that clients split into the lower one, and that tier names and
   counts agree in the proposal.
5. Done when each tier has a dated sheet, a per-piece price, and a
   line saying who the tier is for.

Worked case (fictional): Bronze 8 posts AED 4,900 (613 a post), Silver
12 posts AED 5,200 (433), Gold 16 posts and a film AED 12,000. Silver
adds four posts for AED 300: Bronze is a decoy. Re-cost both from their
sheets and rebuild Bronze's contents. Next step: new sheets by Friday.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Four pressures come up; each has its own answer. The price stays the
the owner's fixed price whichever you choose (4ml, 4cl) [judgment].

- **"A rival is cheaper"**: Re-cost the same result and show what the rival
  leaves out. Why not the others: Matching a figure resets the anchor.
- **"We must cut by a fifth"**: Offer a smaller package by a new sheet. Why
  not the others: A lower price is a discount.
- **"We will leave"**: Offer the term or scope trade, in the same reply. Why
  not the others: Silence loses the client; a discount loses the price.
- **A revenue-share fee**: Base from the sheet plus a capped bonus. Why not
  the others: A share alone has no floor in a weak season.

- Hold fits a client who compares unlike things; the sheet shows the
  difference line by line. It does not fit a client who has changed
  the scope: then cost the new scope.
- Trade scope fits a real budget limit. It does not fit a client who
  wants the same result for less: say plainly the result changes.
- Never decline without an alternative (4gi): every refusal of a
  figure names the nearest workable package in the same reply.
- Trap: conceding "just this once". The next renewal starts from it.
