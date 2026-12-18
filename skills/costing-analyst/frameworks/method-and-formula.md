# Method and formula

Use for every sheet. Rule (owner, LEDGER 4ml): the selling price is
never cost times a number. It is the owner's fixed price (4hj, 4ho,
4hq) or outside talent at their price plus 20% (4hp); an item in
neither has no price: the owner sets it. The sheet works out the
estimated total API cost of the exact package to show the margin and
flag a cost over half the price. No minimum price (4cl).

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
   ([currency](currency-and-rounding.md)), then set beside it the
   owner's fixed price, the margin and the half-price flag. Done when
   the sheet shows each stage.
6. List the apart lines ([apart](pass-through-lines.md)). Done when
   each is at cost and outside the total.

## Two owner rules on every line (LEDGER 4db, 4dc)
- Best model for the kind of step: Claude at the model in
  `org/runtime.json`, film on Muse Video 2.0 or Happy Wan, pictures on Nano
  Banana 3,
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
- Total (USD) = sum of lines, shared lines at their share.
- Total (AED) = total (USD) x rate.
- Price (AED) = the owner's fixed price of the item, never a function
  of the total; no VAT is added. An item not in the table: no price.
- Margin (AED) = price less total AED; flag when total AED x 2 > price.

Worked: a 20-second film at 1080p = 20 x 0.6518 / 0.9 = USD 14.48.
Total AED 439.89 for the month's mix; set against social package 1 at
AED 5,000 the margin is AED 4,560.11 and the cost is under half the
price, so there is no flag.

## What the formula never does
- Adds a margin, a risk buffer or a discount: uncertainty goes into
  a stated assumption (the 90% pass rate), so the client's price
  moves only when the package does.
- Floors a small package: a small mix prices small.
- Adds a line for the one free revision: it is on the agency and the
  fixed price covers it (LEDGER 4gg); an extra round is a change order, paid
  first, and its own line.
- Costs on a stated average post: a film costs several times a
  picture on the worked sheets; use the mix.

## When the standard move is wrong
- A package that is mostly human work (live shoot, studio): the sheet
  still prices the API cost; the shoot is a third-party line at cost
  and the Managing Director is told the package is not API-led.
- A page you cannot read, for a line above 10% of the total: a row
  with an earlier reading keeps it, dated and tagged `[unverified]`,
  and the Managing Director is told before the quote goes out; a row
  never read stays empty and the sheet is not priced or issued
  ([refresh](../playbooks/refresh-rate-card.md)).
- A client asking "what is in the price": the answer is the package,
  never the sheet (LEDGER 4bh).

## Other ways in
- A budget instead of a package: [reverse costing](
  reverse-costing-and-vat.md).
- A plan over several months: [multi-month](
  ../playbooks/cost-a-multi-month-package.md).
- A live shoot inside a package: [hybrid](hybrid-shoot-and-quotes.md);
  a shoot the agency arranges: [field-work card](
  field-work-card.md), shooter's price + 20%, never cost times a number.

## Check first when a sheet looks wrong
A free-revision line (remove it); mix typed wrongly (films counted
as pictures); Claude tokens at the
wrong model's rate; a resolution tier below delivery size;
a shared line charged in full to one client.

Guidance for the agency's pricing, not legal or tax advice.

## Choosing
- Fits: a package of the agency's own API work. Does not fit: a
  shoot or a licence (the apart lines); a campaign (paid ads
  management, AED 3,000, its own sheet); a bundle (one sheet per service, summed
  prices).
- Round once per sheet and sum sheets for months. Near alternative, a
  blended per-post price: quick; wrong for a mixed plan.
- A line with no rate: price empty, tagged, the sheet incomplete. An
  estimate from a stated ratio (4K at four times 1080p) is a tagged
  line, not an empty one, because the provider publishes no rate.
