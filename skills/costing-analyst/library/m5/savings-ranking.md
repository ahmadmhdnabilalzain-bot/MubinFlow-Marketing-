# Cost reduction methods, ranked, with the quality risk

Verified: 2026-12-14

Savings are ranked by money saved per unit of risk. The owner's
rules close some doors: the best model for each kind of step, never
a cheap, fast or draft model (4db), and platform delivery size, never
4K without a brief (4dc). A saving that breaks a rule is listed so it
is refused, not forgotten.

## The ranking

1. Cache a stable pack. Cache hit on Fable 5.2 is USD 0.20 against
   8 a million input tokens (0.025x); a 50,000-token run with 40,000
   cached falls from USD 0.600 to 0.288, 52% [S10401]. Risk: none
   to quality; the cache lasts 5 minutes, or 1 hour at a 2x write.
   Condition: the same pack is sent twice inside the window.
2. Batch work nobody is waiting for. 50% off input and output
   [S10401]; Gemini batch and flex also 50% [S10403]. Risk: delay;
   no fast mode in batch. Fits overnight text and bulk checks.
3. Cut output, not input. Output costs 5x input (40 against 8). A
   template that returns 400 fewer tokens saves as much as 2,000
   input tokens. Risk: terse output; keep the quality gate's fields.
4. Cut rejects. A film second costs USD 0.6518 at 1080p
   ([rate card](../../frameworks/rate-card.md)); every reject repeats
   it. A brief checked before generation costs a text run. Risk:
   none. This often saves more than any rate.
5. Right-size the plan. Per credit, Ultra 3,000 annual is 0.0150 and
   Plus monthly 0.0492 [S10402]; savings only when credits are used
   ([generation](generation-pricing-per-vendor.md)). Risk: cash
   locked in; the owner decides.
6. Annual prepay on a stable service. 49% lower on Higgsfield Plus
   [S10402]. Risk: refunds not shown; needs the owner.
7. Reuse and parametrise. One locked prompt pack for a format
   ([learning curves](learning-curves.md)). Risk: sameness.

## Refused by rule

- A cheaper model on a quality step (4db). A lower resolution than
  the platform asks (720p at USD 0.2647 would save 59% but misses
  the delivery size, 4dc). Fast mode or priority tiers do not save;
  they cost more [S10401][S10403].

## Rule, start, depart, trap

- Rule: take savings 1 to 4 first; they need no owner decision.
- Start: measure the baseline from the run log, then change one.
- Depart: skip a saving whose quality gate fails twice in a row.
- Trap: counting a saving the price does not pass on. The price
  stays the owner's fixed price, so a cheaper sheet lowers the price; say so.

## Choosing

- Cache fits repeated long packs; batch fits non-urgent bulk;
  reject cutting fits film-heavy packages; plan changes fit a stable
  month-on-month volume. Each does not fit the others' cases.
- Near alternative: switching model family for price. Not chosen:
  quality rule.
