# Playbook: quote a shoot, brief to signed estimate

Advice only: not a service we sell (until talent signs up).

Verified: 2026-12-14. Covers T16, T17, T20, T21, T25, T64. No UAE
price is held here; every amount comes from a dated quote. For the
licence and usage lines, use the `costing-analyst` pack, library/g5,
"Cost a shoot and its licences".

## When to use, and when not

Use when a client wants a price for a shoot or a hybrid film. Not for a
fully generated film (attempt budget) or a phone tier job.

## Brief to hand-in

1. **Scope the brief.** Length, versions, languages, platforms,
   people, places, dates, usage (term, UAE only). Use
   `../../playbooks/scope-a-brief-to-the-estimate.md`.
2. **Route.** Shoot, generate or hybrid, with why; if hybrid, say
   which shots are real.
3. **Schedule.** Back-plan with `schedule-and-float.md`; note
   permits and the fallback (`drone-and-permit-lead-times.md`).
4. **Days and crew.** List roles per day from the hierarchy
   (`crew-and-vendors.md`); choose the month and hours
   (`uae-shoot-windows.md`).
5. **Quotes.** Ask two houses; fill `uae-rate-table.md`; ask talent
   agents for fee and usage terms (`talent-and-buyout-terms.md`).
6. **Build the cost report** (`budget-lines.md`), with the
   reserve and insurance lines (`contingency-and-insurance.md`).
7. **Price** with `scripts/price-lines.mjs`; no tax line (4ru).
8. **Terms.** Full payment before work (no client deposit), no
   cancellation, supplier kill-fee steps, overage rate, what the reserve
   covers, what a change costs, validity of the quote.
9. **Plan check.** Run `../../checklists/plan-check.md`.
10. **Send** with the choice of two options (full and lean) and the
    reason for each.

## Quality gate

- Every line has a quote reference and a date.
- The top sheet adds up to the lines; the base of the reserve is
  right.
- Each person in the film has a usage term; name any supplier deposit.
- The permits have owners, dates and fallbacks.
- The kill fee is in the estimate.
- No figure is from memory; no foreign market figure is used.

## Choosing

- **Two options (full and lean)** fits a client with a range. It
  does not fit a client with a fixed number; give that number and
  the scope it buys.
- **Fixed price with new orders** fits a closed scope. It does not
  fit an open number of versions.
- **Estimate with a range** fits an early stage. It does not fit a
  signed order.
- **Quote by line** fits a finance team. It does not fit a client
  who wants one number; give the sum and keep the lines on file.

## Worked example (invented)

Sahaab Skin Clinic asks for a half-day clinic shoot and four
cut-downs. Two houses quote; the lower omits the sound recordist, the
producer adds it and compares again. The full option has a reserve;
the lean option drops the second location. The supplier kill fee has
three dated steps. Our price carries no tax line (4ru).

## Run here

`scripts/price-lines.mjs` was run on a four-line file (see
`budget-lines.md`); the by-kind totals added to the grand total.
