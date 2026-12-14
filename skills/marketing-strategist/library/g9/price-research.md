# Price research and price architecture

Use when a client asks "what should we charge" or needs tiers. Not for
live offers and sale timing (read
[offer pricing](../../frameworks/offer-pricing.md)).

Decision rule: set the research method by the question: a band
(price meter), the best mix of features (conjoint), a ranking (MaxDiff),
or behaviour (a test). A client with under 100 buyers gets
interviews and a trial, not conjoint.

## Methods

1. Van Westendorp price meter: four questions (too cheap, a bargain,
   getting expensive, too expensive) plotted as cumulative curves; the
   crossings give a range [S6401]. Runs on 100 or more respondents.
   Own run on 2026-12-13: `node scripts/price-meter.mjs` on an
   invented 10-person set printed a range of AED 180 to 220 with the
   indifference point at 190. Ten is a demonstration, not a study.
2. Gabor-Granger: ask yes or no at a series of prices, one price per
   person or in sequence; build a demand curve [judgment]. Needs 150 or
   more; people overstate willingness when told no price is real.
3. Conjoint: respondents choose between products built from attributes
   and levels; the analysis gives the value of each [S6402]. Choice
   designs handle price well; keep to 4 to 6 attributes and 3 or 4
   levels, or respondents tire. 200 or more respondents. Paid software
   is common; needs the owner. Hierarchical Bayes gives individual
   values for segments [S6402].
4. MaxDiff: show sets of items; respondents pick best and worst; the
   spread ranks features or messages [S6403]. Good to rank 12 to 20
   items; it does not give price.
5. A/B or pilot price test: the strongest evidence; see
   [new offer stage-gate](new-offer-stage-gate.md).
6. Interviews on value: what they pay now and why.

## Price architecture

1. Tiers: three is common; the middle carries the volume; check that
   the gap between tiers reflects a step in value the buyer can name.
2. Anchors: show the top tier first only when it is a real offer that
   some buyers take; a decoy nobody can buy misleads. Consumer prices
   are shown as the client's adviser confirms (VAT inclusive where it
   applies).
3. Floors: price must beat cost plus a margin line from the cost sheet.
4. Round: AED figures a buyer can say aloud.
5. Trap: a price meter range that ignores cost; the range says what is
   tolerated, not what is profitable.

## Choosing

- Price meter: fits a new service with a mass of buyers; does not fit
  a niche B2B offer with 20 buyers.
- Conjoint: fits a product with trade-offs (speed, size, brand);
  does not fit a service sold on trust.
- MaxDiff: fits ranking benefits to feature; not price.
- Interviews plus a trial: fits a small client with few buyers.
Why not the others: stated prices run high or low; the trial shows
behaviour.
