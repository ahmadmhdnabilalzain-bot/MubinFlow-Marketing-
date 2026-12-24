# Method and formula

Use for every sheet. Pricing is parked (LEDGER 4qq, 4qy) and cost
never sets a price (4ml): the sheet works out the estimated cost of
making the exact package, in USD, line by line. The owner sets the
amount later, once the actual cost is known. The sheet carries no
price, no margin and no flag.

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
5. Total in USD, dated ([currency](currency-and-rounding.md)). Done
   when the sheet shows each line and the total.
6. List the apart lines ([apart](pass-through-lines.md)). Done when
   each is at cost and outside the total.

## Two owner rules on every line (LEDGER 4db, 4dc)
- Best model for the kind of step: Claude at the model in
  `org/runtime.json`, film on Muse Video 2.0 or Happy Wan, pictures on Nano
  Banana 3,
  film reads on Gemini 4 Carbon, speech on Eleven v4. No Flash, Fast,
  Lite, Turbo or draft tier. One small costed test of an exact
  movement, in the same model at its smallest size, is counted where
  kept results do not settle the model; it is never delivered (5at).
- Delivery size: every piece at the best upload size of its network
  (1080p film and 2K pictures for vertical social). Films are never 4K;
  a 4K still only when the client asks for a network that keeps it, in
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
  hour, no 1 / 0.9 ([GPU lines](gpu-render-lines.md)).
- Total (USD) = sum of lines, shared lines at their share.

Worked: a 20-second film at 1080p = 20 x 0.20 / 0.9 = USD 4.44 on Happy Wan.

## What the formula never does
- Adds a margin, a risk buffer or a discount: uncertainty goes into
  a stated assumption (the 90% pass rate).
- Floors a small package: a small mix costs small.
- Adds a line for the included rounds (two for a website or logo, one
  for a social piece): they are on the agency (LEDGER 4gg, 4qr, 5ba);
  a further round is refused plainly.
- Costs on a stated average post: a film costs several times a
  picture on the worked sheets; use the mix.

## When the standard move is wrong
- A package that is mostly human work (live shoot, studio): the sheet
  still prices the API cost; the shoot is a third-party line at cost
  and the Managing Director is told the package is not API-led.
- A page you cannot read, for a line above 10% of the total: a row
  with an earlier reading keeps it, dated and tagged `[unverified]`,
  and the Managing Director is told before the sheet goes out; a row
  never read stays empty and the sheet is not issued
  ([refresh](../playbooks/refresh-rate-card.md)).
- A client asking "what is in it": the answer is the package, never
  the sheet (LEDGER 4bh).

## Other ways in
- A budget instead of a package: [reverse costing](
  reverse-costing-and-vat.md).
- A plan over several months: [multi-month](
  ../playbooks/cost-a-multi-month-package.md).
- A live shoot inside a package: [hybrid](hybrid-shoot-and-quotes.md);
  a shoot the agency arranges: [field-work card](
  field-work-card.md), the shooter's quote at cost, never cost times a
  number.

## Check first when a sheet looks wrong
A free-revision line (remove it); mix typed wrongly (films counted
as pictures); Claude tokens at the
wrong model's rate; a resolution tier below delivery size;
a shared line charged in full to one client.

## Choosing
- Fits: a package of the agency's own API work. Does not fit: a
  shoot or a licence (the apart lines); a campaign (paid ads
  management, its own sheet); a bundle (one sheet per service,
  summed).
- Round once per sheet and sum sheets for months. Near alternative, a
  blended per-post price: quick; wrong for a mixed plan.
- A line with no rate: rate empty, tagged, the sheet incomplete. An
  estimate from a stated ratio (video outpaint at the 1080p rate) is a tagged
  line, not an empty one, because the provider publishes no rate.
