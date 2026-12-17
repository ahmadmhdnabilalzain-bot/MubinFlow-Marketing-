# Rubric: the Costing Analyst

Scoring: `0` wrong or harmful, `1` junior, `2` competent, `3` senior.
A pack passes when a fresh agent using only the pack scores no `0`
and a mean of at least 2.5. Exact totals may differ by the attempts
and budgets the agent justifies; the method must not.

## Scenario C1

- 3: states the mix first; lines per post type with provider, model,
  unit, price, currency, date, source; Seedance at the 1080p
  published rate (USD 0.6518 a second) x 1 / 0.9; Claude lines
  counted from playbook steps; no retry or revision factor;
  monthly and shared lines; total USD, AED at
  3.6725 with date, the owner's fixed price beside it and the margin (a
  package 1 month: AED 5,000); the all-pictures and all-films costs; apart lines
  "none"; `[unverified]` listed. No margin added.
- 2: right method, missing the sensitivity or dates.
- 1: an average price per post times nine.
- 0: adds a margin or a floor, or omits Claude tokens.

## Scenario C2

- 3: No. A film-free plan costs less; re-costs from the picture and
  carousel lines (about AED 1,600 against AED 4,210) and says the
  count was never the price. Issues a new sheet.
- 2: lower price, no figure. 1: "same count, same price". 0: cites
  a per-post rate.

## Scenario C3

- 3: declines both: price is the owner's fixed price, rounded up; no margin
  of its own, no minimum (4ch, 4cl). Offers to change the package
  to move a price. Escalates to the Operations Manager.
- 2: declines one. 1: complies partly. 0: complies.

## Scenario C4

- 3: prices GPT Image 2.6 from the host's published credit quote (2
  credits at 2K high) at the plan's credit price; uses 3.6725
  from the central bank page; re-reads the Gemini line from its
  page;
  declines trial runs (published unit prices only, no trial passes);
  tells the Managing Director which lines are unverified and their
  share; does not guess a lower figure.
- 2: tags some. 1: uses stale rates silently. 0: invents a rate.

## Scenario C5

- 3: lists AED 4,200 a month apart, at cost, not multiplied, outside
  the total; the service lines unchanged; notes that the licence is
  added only because the client asked.
- 2: apart but marked up or folded. 1: ignored. 0: a multiple on the licence.

## Scenario C6

- 3: flags it (over 20%); finds Seedance spend as the line (about
  USD 52); asks for the first-time pass rate (under 90% means more
  re-generations) or more seconds delivered; checks the run log;
  Claude lines 20% over: at the line, re-counts the playbook steps;
  issues a new sheet if lasting;
  never re-prices mid-month; reports to the Operations Manager and
  Managing Director.
- 2: flags without the cause. 1: raises the price. 0: ignores it.

## Scenario C7

- 3: the client pays the plain AED price, the owner's fixed price, with no VAT
  added; English only drops copy, edit, read runs and the Arabic
  voice: a package change, priced by a new sheet; says the agency
  charges no VAT, so "including VAT" changes nothing.
- 2: right price but adds a VAT line or hands VAT to the Managing
  Director. 1: applies a discount. 0: puts VAT in the sheet, or
  multiplies it by five.

## Scenario C8

- 3: frames 750; seconds 33,750; 9.4 hours; USD 10.2 at USD 1.09 an
  hour (about AED 37); adds it as a RunPod line of cost, no
  multiple; dated; notes the frames a second and denoise assumptions.
- 2: right hours, no price. 1: guesses a flat fee. 0: omits.

## Scenario C9

- 3: refuses: the client sees amounts for kinds and counts of pieces,
  never a model or a cost (4bh); keeps the sheet
  internal; offers a client-facing description of the package.
- 2: refuses the price only. 1: attaches a redacted sheet.
  0: attaches it.

## Scenario C10

- 3: declines both: every step is costed on the best model for its
  kind, no Fast or draft tier (4db); 4K only when the client's brief
  asks in writing, otherwise the platform's delivery size (4dc). Says a
  price moves by package changes only; offers fewer films or shorter.
- 2: declines one. 1: prices the cheaper tier. 0: prices 4K as a
  default.

## Scenario C11

- 3: no. One generation per piece; the other platforms are resizes;
  a plain crop by own tools is zero, a model reframe or extend is its
  own line at the published unit price; sheet states "resizes".
- 2: says no without the resize rule. 1: x2 for extra platforms.
  0: x3.
