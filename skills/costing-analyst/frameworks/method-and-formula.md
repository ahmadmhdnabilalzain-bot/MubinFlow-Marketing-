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
   step has a quantity and a unit. Add the free-revision line of
   each piece ([revision](retries-and-rejects.md)). Done when every
   piece type has one.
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
- Delivery size: every piece at the best upload size of its network
  (1080p film and 2K pictures for vertical social). 4K only when
  the client asks in writing for a network that keeps it, in
  practice YouTube; the sheet then names the line and its date
  ([resolution](resolution-and-resizes.md)).

## One piece, every platform (LEDGER 4df)
Cost one generation per piece plus each resize at its own published
unit price; a plain crop by the agency's own tools costs nothing.
The number of platforms never multiplies the generation lines.

## Formula
- Text line (USD) = counted input tokens x input price + counted
  output tokens x output price.
- Generation line (USD) = quantity x published unit price x 1 / 0.9.
- Film line (USD) = delivered seconds x class ratio (hero 3, people
  4, plates 2) x rate / 0.9, shown as a first-pass line and a
  coverage line ([coverage](coverage-and-film-seconds.md)).
- GPU line (USD) = frames x seconds a frame / 3,600 x price an
  hour, plus 20% [judgment], no 1 / 0.9
  ([GPU lines](gpu-render-lines.md)).
- Free-revision line (USD) = count x (the piece's costliest element:
  its text runs + its generations x 1 / 0.9), one per piece, no
  reshoot or field-work line.
- Total (USD) = sum of lines, shared lines at their share, the
  free-revision lines included.
- Total (AED) = total (USD) x rate.
- Price (AED) = ceiling of (total AED x 5 / 10) x 10, VAT excluded.

Worked: a 20-second film at 1080p = 20 x 0.6518 / 0.9 = USD 14.48;
its free revision 7.46 + 0.03 + 14.48 = 21.97. Package A: lines
119.05 + revisions 110.51 = USD 229.56; AED 843.06; x 5 = 4,215.30;
rounded up to 4,220.

## What the formula never does
- Adds a margin, a risk buffer or a discount: uncertainty goes into
  a stated assumption (the 90% pass rate), so the client's price
  moves only when the package does.
- Floors a small package: a small mix prices small.
- Leaves the free revision off, or counts a reshoot in it.
- Prices on a stated average post: a film costs about five times a
  picture on the worked sheets; use the mix.

## When the standard move is wrong
- A package that is mostly human work (live shoot, studio): the sheet
  still prices the API cost; the shoot is a third-party line at cost
  and the Managing Director is told the package is not API-led.
- A page you cannot read, for a line above 10% of the total: leave
  the price empty, tag it `[unverified]`, do not price or issue the
  sheet, and tell the Managing Director ([refresh](
  ../playbooks/refresh-rate-card.md)).
- A client asking "what is in the price": the answer is the package,
  never the sheet (LEDGER 4bh).

## Other ways in
- A budget instead of a package: [reverse costing](
  reverse-costing-and-vat.md).
- A plan over several months: [multi-month](
  ../playbooks/cost-a-multi-month-package.md).
- A live shoot inside a package: [hybrid](hybrid-shoot-and-quotes.md);
  a shoot the agency arranges: [field-work card](
  field-work-card.md), shooter's price + 20%, never x 5.

## Check first when a sheet looks wrong
Mix typed wrongly (films counted as pictures); Claude tokens at the
wrong model's rate; a resolution tier below delivery size;
a shared line charged in full to one client.

Guidance for the agency's pricing, not legal or tax advice.
