# Production budget structure: above and below the line

> Advice only: not a service we sell (no shoot, drone, talent, UGC
> or creator order until enough talent is registered; 4wc).

Verified: 2026-12-13

A shoot is priced on a sectioned form so that every dirham has one
home and a supplier quote can be matched to one line. The agency's cost
sheet covers API cost only; a shoot is a quote line apart, at its price
+ 20% to the client (4hp)
([pass-through](../../frameworks/pass-through-lines.md)).

## When to use, and when not

Use when a client wants live footage, photography with a crew, or a
hybrid film ([hybrid shoot](../../frameworks/hybrid-shoot-and-quotes.md)).
Do not use for generated film: that is the cost sheet. Do not use for
a phone-shot clip by the client's own staff: no crew line exists.

## The form (starting structure)

A sectioned bid form is the method; the sections below are the
pack's own starting order [judgment]. The agent gets UAE quotes
from production houses and fills each line from them. Starting
order:

1. Pre-production: producer, director prep, casting, scouting.
2. Crew (below the line): camera, lighting, sound, art, wardrobe,
   make-up, production assistants. Day rate x days x crew count.
3. Equipment and consumables: camera, lenses, lights, drone.
4. Location and permits: fee, security, parking, power ([rates](
   uae-crew-and-permit-rates.md)).
5. Talent (above the line): fee, fringes, handling, usage
   ([usage](talent-usage-and-buyouts.md)).
6. Travel, catering, insurance.
7. Post: edit, grade, sound, music licence, finishing.
8. Contingency, then the production fee.

## Rules: rule, start, depart, trap

1. **Fee base rule.** State what the fee is charged on. Start: fee
   on everything above it. Depart when the client wants talent
   outside the fee: break talent and its fringes out as their own
   lines. Trap: a fee quoted without
   a base, so two bids cannot be compared.
2. **Fringe rule.** Talent pay carries any payroll or agency
   handling as separate lines, never folded into the day fee.
   Start: ask the UAE production house or talent agency for the
   percentages in writing. Trap: assuming a percentage nobody
   quoted.
3. **Contingency rule.** This budget is kept apart from the agency's
   cost sheet, which carries no contingency (4ch). In it, contingency
   is a line above the fee base,
   sized by how open the scope is: 5% known, 10% mixed, 15% open
   [judgment]; the estimating-science unit sets the
   classes. Trap: spending contingency on a client
   change; there is no paid change beyond the
   included rounds (4qr, 5ba).
4. **Day-count rule.** Cost the day the crew is booked, with prep,
   shoot and wrap days each at their own rate. Start: a half day
   is billed as a half only if the supplier quotes it so. Trap:
   overtime on a long shoot day, which is the supplier's rule.
5. **Quote rule.** Every line is a supplier quote with date and
   validity, or `[unverified]` ([pass-through](
   ../../frameworks/pass-through-lines.md)).

Run here: the form is checked with
`node skills/costing-analyst/scripts/budget-check.mjs budget.json`
(contingency by scope, quote dates, usage end and territory).

## Choosing

- **Full sectioned bid**: fits a multi-day shoot with a crew and
  talent, because a client or production house compares lines.
  Why the nearest, a single day-rate quote, does not fit: it hides
  the fee base and the talent usage.
- **Single all-in quote**: fits one photographer for half a day,
  because there are no sections to compare. It does not fit a
  hybrid film: plates and generated seconds must be separable.
- **Cost-plus with an open book**: fits a client who wants to see
  invoices; it does not fit a fixed-price package.

## Quality gate

Every line has a supplier, a date and a validity; the fee base is
written; talent, usage and fringes are separate; contingency is
shown with its class; the script reports nothing.
