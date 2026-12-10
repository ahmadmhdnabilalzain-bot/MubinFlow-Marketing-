# Method and formula

Use for every sheet. Rule: selling price = estimated total API cost of
the exact package x 5 (owner, LEDGER 4ch). No minimum price (4cl).

## The six steps
1. Take the package as offered: deliverables, counts, languages,
   sizes, durations, months. Done when each is a number.
2. Map each deliverable to the agents and paid services that make it
   ([map](deliverable-to-service-map.md)). Done when every post type
   has a call list.
3. Count attempts and rejected outputs
   ([retries](retries-and-rejects.md)). Done when each paid step has
   an attempts figure with its source or `[judgment]`.
4. Price every line from the [rate card](rate-card.md). Done when each
   line shows provider, model, unit, price, currency, date, source.
5. Total in USD, convert to AED at the stated rate and date
   ([currency](currency-and-rounding.md)), multiply by five, round up
   to the next AED 10. Done when the sheet shows each stage.
6. List the apart lines ([apart](pass-through-lines.md)). Done when
   each is at cost and outside the total.

## Two owner rules on every line (LEDGER 4db, 4dc)
- Best model for the kind of step: Claude at the model in
  `org/runtime.json`, film on Seedance 2.5, pictures on GPT Image 2.6,
  film reads on the top Gemini 4 model (Carbon), speech on Eleven v4.
  No Flash, Fast, Lite, Turbo or draft tier, and no "cheap test pass".
- Delivery size: price the platform's delivery size (1080 x 1920
  vertical for reels and stories). 4K only when the client's brief
  asks in writing; then the sheet names the brief line.

## Formula
- Line cost (USD) = quantity x attempts x unit price.
- Total (USD) = sum of lines, shared lines at their allocated share.
- Total (AED) = total (USD) x rate.
- Price (AED) = ceiling of (total AED x 5 / 10) x 10, VAT excluded.

Worked: total AED 273.49; x 5 = 1,367.45; rounded up to 1,370.

## What the formula never does
- Adds a margin, a risk buffer or a discount: uncertainty goes into
  an attempts figure or a stated assumption, so the client's price
  moves only when the package does.
- Floors a small package: a small mix prices small.
- Prices on a stated average post: a film and a picture differ by
  about three times [judgment from the worked sheets]; use the mix.

## When the standard move is wrong
- A package that is mostly human work (live shoot, studio): the sheet
  still prices the API cost; the shoot is a third-party line at cost
  and the Managing Director is told the package is not API-led.
- A rate you cannot read for a line above 10% of the total: do not
  guess a lower figure; use the highest figure seen and tag it.
- A client asking "what is in the price": the answer is the package,
  never the sheet (LEDGER 4bh).

## Check first when a sheet looks wrong
Mix typed wrongly (films counted as pictures); Claude tokens at the
wrong model's rate; seconds generated confused with seconds delivered;
a shared line charged in full to one client.

Guidance for the agency's pricing, not legal or tax advice.
