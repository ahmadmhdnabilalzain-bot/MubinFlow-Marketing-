# G3 index: price research, discounts, cost to serve, vendors, rises

Verified: 2026-12-13.

Read for: the way in to everything added by unit G3 (4gs, 4gt, 4gx).
Each method has a rule, a starting point, when to depart and the trap,
and each file ends with a "Choosing" part: which brief the option fits,
which it does not, and why. The price rule is fixed (the owner's fixed price,
rounded up to AED 10, no discount); research and cost work change the package,
never the price. Methods are described as practice and checked
against the source of the day; the client's or agency's adviser confirms.

## Start here

- [Run a price study](playbooks/run-a-price-study.md): question to
  hand-in, with a quality gate.
- [Worked case](examples/price-study-gulf-clinic.md): a clinic package,
  a range, two variants and a term ladder.

## Methods

- [Price research](frameworks/price-research.md): Van Westendorp,
  Gabor-Granger, conjoint, win and loss logs; where the data comes from.
- [Discounts and ladders](frameworks/discount-ladder.md): break-even
  lift, ladders from the cost curve, disguised discounts.
- [Cost to serve](frameworks/cost-to-serve.md): capacity rate, count
  equations, client profitability, break-even.
- [Vendor benchmarking](frameworks/vendor-benchmarking.md): like for
  like, landed cost, quote terms, savings ranking.
- [Price rises](frameworks/price-rises.md): pass-through sum, notice,
  allowed rises.

## Script

`scripts/price-research.mjs` with `scripts/price-research.test.mjs`:
`vw` (Van Westendorp crossings), `gg` (Gabor-Granger revenue and profit
peaks), `breakeven` (volume needed to repay a discount), `term-cost`
(payment terms as a percentage). Run `node --test
skills/costing-analyst/scripts/price-research.test.mjs`.

## Shared

The contract side (terms, negotiation, collections, value test) is in the
managing director's own G3 index; ask for it by artifact, not by link.
