# Production budget structure: above and below the line

Verified: 2026-12-13

A shoot is priced on a sectioned form so that every dirham has one
home and a supplier quote can be matched to one line. The pack's
own price rule (cost x 5) covers API cost only; a shoot is a quote
line apart ([pass-through](../../frameworks/pass-through-lines.md)).

## When to use, and when not

Use when a client wants live footage, photography with a crew, or a
hybrid film ([hybrid shoot](../../frameworks/hybrid-shoot-and-quotes.md)).
Do not use for generated film: that is the cost sheet. Do not use for
a phone-shot clip by the client's own staff: no crew line exists.

## The form (starting structure)

The commercial bid form is sectioned; the profession's own guide
holds the section list [S6001]. A worked bid shows talent fringes
and handling as lines of their own, and the production fee as a
percentage of the costs above it [S6002]. Starting order:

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
   lines, as the bid form does [S6002]. Trap: a fee quoted without
   a base, so two bids cannot be compared.
2. **Fringe rule.** Talent pay carries payroll taxes and handling
   as separate lines, never folded into the day fee. Start: ask
   the production house for the fringe percentage in writing; the
   worked bid used 18% payroll and 23.5% on principal pay, which
   are United States union figures, not UAE ones [S6002]. Trap:
   copying a foreign percentage into a UAE budget.
3. **Contingency rule.** Contingency is a line above the fee base,
   sized by how open the scope is: 5% known, 10% mixed, 15% open
   [judgment]; the estimating-science unit sets the
   classes. Trap: spending contingency on a client
   change; a change is priced as a change.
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
