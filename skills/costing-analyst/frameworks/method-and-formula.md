# Method and formula

Use for every sheet. Rule: selling price = estimated total API cost of
the exact package x 5 (owner, LEDGER 4ch). No minimum price (4cl).

## The six steps
1. Take the package as offered: deliverables, counts, languages,
   sizes, durations, months. Done when each is a number.
2. Map each deliverable to the agents and paid services that make it
   ([map](deliverable-to-service-map.md)). Done when every post type
   has a call list.
3. Count: text runs from their playbook steps
   ([counts](token-budgets.md)); generations at the 90% first-time
   rate ([pass rate](retries-and-rejects.md)). Done when each paid
   step has a quantity and a unit.
4. Price every line at the published unit price on the
   [rate card](rate-card.md): provider, model, unit, price, currency,
   date, source. Done when no line lacks one.
5. Total in USD, convert to AED at the stated rate and date
   ([currency](currency-and-rounding.md)), multiply by five, round up
   to the next AED 10. Done when the sheet shows each stage.
6. List the apart lines ([apart](pass-through-lines.md)). Done when
   each is at cost and outside the total.

## Two owner rules on every line (LEDGER 4db, 4dc)
- Best model for the kind of step: Claude at the model in
  `org/runtime.json`, film on Seedance 2.5, pictures on GPT Image 2.6,
  film reads on Gemini 4 Carbon, speech on Eleven v4. No Flash, Fast,
  Lite, Turbo or draft tier, and no trial pass.
- Delivery size: 1080p film and 2K pictures for vertical social. 4K
  only when the client's brief asks in writing; the sheet then names
  the brief line.

## One piece, every platform (LEDGER 4df)
Cost one generation per piece plus each resize at its own published
unit price; a plain crop by the agency's own tools costs nothing.
The number of platforms never multiplies the generation lines.

## Formula
- Text line (USD) = counted input tokens x input price + counted
  output tokens x output price.
- Generation line (USD) = quantity x published unit price x 1 / 0.9.
- Total (USD) = sum of lines, shared lines at their share.
- Total (AED) = total (USD) x rate.
- Price (AED) = ceiling of (total AED x 5 / 10) x 10, VAT excluded.

Worked: a 20-second film at 1080p = 20 x 0.6518 / 0.9 = USD 14.48.
Total AED 439.88; x 5 = 2,199.40; rounded up to 2,200.

## What the formula never does
- Adds a margin, a risk buffer or a discount: uncertainty goes into
  a stated assumption (the 90% pass rate), so the client's price
  moves only when the package does.
- Floors a small package: a small mix prices small.
- Prices on a stated average post: a film costs about five times a
  picture on the worked sheets; use the mix.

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
wrong model's rate; a resolution tier below delivery size;
a shared line charged in full to one client.

Guidance for the agency's pricing, not legal or tax advice.
