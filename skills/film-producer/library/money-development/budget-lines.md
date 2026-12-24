# Budget lines: the full cost report for a shoot or a film

Advice only: not a service we sell (until talent signs up).

Verified: 2026-12-14. T16. No UAE price table is held here; every
amount comes from a written UAE quote. Costing of shoots and licences
in more depth is in the `costing-analyst` pack (library/g5, "Budget
structure" and "Cost a shoot and its licences"): name it, do not
repeat it.

## When to use, and when not

Use when a client approves a shoot or a hybrid film and the plan
needs a cost report a client finance team can read line by line. Do
not use for a fully generated film: that is priced by attempts, see
`../../frameworks/takes-and-attempt-budget.md`.

## The layout

A cost report has one top sheet and detail pages that add up to it.
The layout is a convention of commercial producers, not a law
[judgment].

1. **Top sheet.** One row per section, one total, then the fee and
   the contingency as their own rows; our price has no tax line.
2. **Sections, in the order a shoot happens:**
   - A. Development and treatment (writer, designer, test).
   - B. Pre-production labour (producer, director, line producer,
     casting, recce).
   - C. Shoot crew by department (camera, lighting and grip, sound,
     art, wardrobe, make-up, DIT, safety).
   - D. Talent and buy-outs (fees, usage, kill fees).
   - E. Locations, permits, transport, catering, accommodation.
   - F. Equipment hire (camera, lenses, lights, drone, vehicles).
   - G. Art, props, wardrobe and make-up purchases.
   - H. Post (offline, grade, mix, subtitles, versions, QC).
   - I. Licences (music, fonts) and generated-media cost.
   - J. Insurance, then contingency, then production fee.
3. **Each detail line has five cells:** description, quantity,
   unit (day, hour, item), rate, total. A line with a lump sum and
   no quantity cannot be checked; refuse it.
4. **Above and below the line.** "Above" is the people who give the
   film its idea (writer, director, producer, talent); "below" is the
   making. Say which side a line is on, because a talent change moves
   the total in a different way from a crew change [judgment].
5. **On-costs.** A crew rate may be quoted as the person's rate or
   with the production house's own employer costs on top. Ask which;
   a quote that does not say is read as the lower one and checked
   [judgment].

## Rules: rule, starting point, depart, trap

1. **Quote rule.** Every amount is from a written quote with a date
   and a validity period. Start: attach the quote reference to the
   line. Depart: never for a number the client will pay. Trap: an
   "about" figure from memory; it is invented. Where only an outside
   source exists, teach the method, tag [judgment], and tell the
   agent to get UAE quotes.
2. **Days rule.** Price crew in shoot days plus travel, prep and
   wrap days; a day has a stated length, with overtime named.
   Start: ask each supplier for its day length and overtime terms
   in writing. Trap: a day rate quoted for a different day length.
3. **Prep and wrap rule.** Camera hire and crew are priced for the
   shoot days only unless the quote says prep. Start: one prep day for
   every department with a technical test. Trap: pricing hire for
   the shoot day alone when the kit must be tested.
4. **Fee rule.** The agency's fee follows `SKILL.md` and
   `scripts/price-lines.mjs` (shoot lines at cost plus 20%,
   pass-through at cost). Do not add a second margin inside a line.
5. **Tax rule.** Supplier quotes are read as stated. Our price carries
   no tax line (LEDGER 4ru).
6. **Adds-up rule.** Apply by reading `scripts/price-lines.mjs` on the lines and
   compare the total with the top sheet. A sheet that does not add up
   is not sent.

## Choosing

- **Full cost report** fits a shoot with a crew, a client finance
  team or a broadcaster asking for a breakdown. It does not fit a
  phone shoot by the client's own staff, where the tiers in
  `video-production/budgets-and-roles.md` are enough.
- **Top sheet only** fits an early range for a client deciding
  whether to proceed. It does not fit a signed estimate, because
  nothing can be checked.
- **Cost per finished second** fits a sanity check between two
  similar films from the same house. It does not fit a quote, because
  a second of night work and a second of studio work cost different
  amounts.
- **Fixed price** fits a scope that is closed. It does not fit one
  with an open number of versions: price the versions as units.

## Trap

A budget where contingency is calculated on a total that already
holds insurance and the fee. See `contingency-and-insurance.md` for
the base.

## Worked example (invented)

Najd Date Co. wants a 30 s film, one location, two days, two
actors. The cost report has sections B to J filled from three
quotes; the top sheet shows the fee and the contingency row.
Section D holds fees, a usage row and a kill-fee row marked "not
spent unless the day is cancelled". The finance team reads section
D first; the usage row has the term and the platforms next to it.

## Run here

`scripts/price-lines.mjs` was run on a four-line file (sheet 100,
generated 90, shoot 1,000 for 2, pass-through 300): by-kind totals
500, 500, 2,400 and 300 added up to the grand total of 3,700.
