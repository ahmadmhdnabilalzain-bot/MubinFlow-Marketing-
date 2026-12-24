# A report that answers the brief

Verified: 2026-12-10

Use before you write or hand off a weekly, monthly or launch report.
Read with the [client report template](../templates/client-report.md).

## Every KPI, by market

1. List the KPIs in the brief's own words. Make a table: one row per
   KPI, one column per emirate or line the brief names, plus total.
2. Fill each cell with a result, or "Not known: asked" and who is
   asked. No KPI is dropped because it is hard to read.
3. Add the plan's target in the same table, and the status.
4. Blended return on all media sits beside each platform's own figure.
5. Done when the brief's KPI list and the table rows match one for one.

## The test the plan promised

- Read the plan's break-even rule and report it: cost per incremental
  result, its figure, the week it was read, the allowable it is
  tested against. A report with only cost per install or per click has
  not run the test.
- Every proposed move of money shows the marginal cost of the next
  dirhams, not the platform average, and the share likely to have come
  anyway (brand search, retargeting).
- Cut by operating system, language and platform when the plan did.

## Pacing, worded truthfully

- Spend to date against the plan's spend to the same date, by phase and
  platform, in one tie-out table. Say the gap in AED.
- Behind is behind. Below the plan is "behind plan by AED x (y per
  cent)", never "on track" or "slightly ahead".
- A modelled figure is marked modelled. A report never grades itself
  on track against the model that made it.
- State spend drift against the plan and the approval it needed.

## Minimum sample for a learning

A test result is "Adopt" only with a stated sample: conversions per
cell (test sample sums in the PPC pack (
`../../ppc-specialist/SKILL.md`)), the dates
and the gap. Nine posts or a thousand impressions is "Not learnt".
Compare like with like: five against five, not five against one.

## Currency, tax and clock basis

A report covering two markets states, once, near the top: the
reporting currency and the peg used, ex or inc VAT, the time zone of
each market, and the weekend of each. Revenue per AED of spend is
worked on ex-VAT revenue; the table shows both markets and the blend.
Details and arithmetic: [UAE specifics](../uae.md).

## Numbers that must derive

Show the arithmetic for each total in a footnote or appendix. A figure
that cannot be rebuilt from the sheet is not reported. Cross-check
with the tie-out checklist of the performance lead (
`../../performance-lead/SKILL.md`).

## Done when

The brief's KPIs, the promised test, pacing and sample rules are each
answered in the report, or marked "Not known" with an owner.

## Methods (sourced and run 2026-12-14)
1. **Coverage check in code.** Put the brief's KPI list in one file and
   the report's table rows in another; a short `node` script lists KPIs
   with no row and rows with no KPI. Run today on an invented list of
   six KPIs against five rows it printed the one missing KPI. Done when
   both lists are empty. Trap: matching by words instead of by the
   brief's own KPI names.
2. **Pacing sentence from a rule.** Compute the gap in AED and per cent
   and fill one sentence form: "behind plan by AED x (y per cent)",
   "ahead of plan by AED x (y per cent)" or "on plan within z per cent";
   the word "on track" is allowed only inside the tolerance the plan
   states. Trap: grading the report by the model that produced it.
3. **Headline first.** The first lines give the result against the
   brief's goal; NN/G's inverted pyramid puts the most important point
   first so a reader who stops early still has it [S14111].
4. **One page per question,** with length and position as the encodings
   so the reader can compare [S14112].
5. **Rebuild test.** Pick three totals at random and rebuild each from
   the sheet; any that fails stops the report.

## Decision rules
1. A KPI is never dropped; it is "Not known: asked" with an owner and
   date.
2. A modelled figure carries the word modelled and the model's date.
3. The same figure on two pages comes from one cell.
4. A learning is "Adopt" only above the sample floor; below it, "Not
   learnt".
5. Currency, tax basis and clock stated once at the top.

## Traps
- A report that answers the questions the analyst liked.
- Blended return shown without each platform's own figure beside it.
- "On track" for a spend gap beyond the tolerance.
- Two markets or emirates blended with no split.
- A footnote that cannot be rebuilt.

## Choosing
- KPI-by-line table: fits a brief with several emirates or lines; a
  single KPI strip fits one line.
- Arithmetic appendix: fits a client who audits; a rebuild test is the
  minimum for all.
- Full pacing section: fits a plan with a budget and phases; a one-line
  status fits a package with a flat spend.
Choose by how the brief was written and who will check the numbers.

Sources: [S14111], [S14112].
