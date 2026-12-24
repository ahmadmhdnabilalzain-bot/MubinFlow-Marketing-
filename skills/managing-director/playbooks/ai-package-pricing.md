# Playbook: price an output package or hybrid fee

Trigger: a service delivered mainly by agents needs a price; a client
says "AI made it cheaper"; a client or prospect asks for fees tied to
results.

Inputs: the Costing Analyst's cost sheet for the exact package,
`proposal` draft, client baseline. Method: [pricing for an AI agency](
../frameworks/ai-agency-pricing.md).

Also read: [AI agency pricing](../frameworks/ai-agency-pricing.md),
sections 2b (a brief with other costs) and 3b (cost to serve).

## Steps

1. **Score the service** on repeatability and measurability (section
   1 of the framework). Done when both scores are written beside the
   draft.
2. **Ask for the cost sheet.** Send the Costing Analyst the package as
   offered (pieces, counts, languages, sizes, lengths, months). Done
   when a dated sheet comes back with its total in AED.
3. **Take the price.** Price = the owner's fixed price, rounded up to the
   nearest AED 10. Do not add or remove margin. Done when the figure
   and the sheet date sit in the internal note.
4. **Write the package**: pieces by kind and count, approval
   definition (one free round on a social piece, never quoted as a
   line), lapse rule. Done when each piece type
   is counted and no model, provider or tool is named.
5. **List apart** permits, third-party licences and printing, at cost
   and not multiplied. The client's ad spend is their own, on no line
   or total of ours. Done when each is a separate line or marked
   "none".
6. **Decide on a variable fee.** Only if measurability is 3, the
   sector allows it and the agency controls most of the result. Done
   when metric, source, window, baseline and cap are written.
7. **Answer a discount request** using section 4 of the framework.
   Done when the reply trades output, not the price.
8. **Check media and honesty.** Bonus not based on spend; fees and
   media on separate lines. Done when [proposal checks](
   ../checklists/proposal-checks.md) pass.
9. **Check cost to serve: run it for every package** in the brief,
   not only the one called a problem. For each, run
   `node scripts/agency-sums.mjs cost-to-serve --sheet S --checks K
   --reruns R --pieces N` (S the sheet cost; K and R the automated
   checks and re-runs the package triggers). Output: price (the owner's fixed
   price, up to AED 10), cost to serve, gap per month and per piece. No human
   reviewer rate. A gap means a smaller new sheet (framework section
   3b), never a fee or a higher price. Done when each package has
   its three figures, or "none" for a zero gap.
10. **Settle and record.** You settle the price and contract terms
   under the price rule and write the four-line decision record
   (decision, reason, who is told, reversal trigger). Done when the
   sheet is attached to the internal note.

Worked (invented; for a service other than the two fixed-price
social-media packages of 4hi and 4hj): a Dubai fitness studio asks
about three packages.
Ask "which of these packages loses money?" and run all three.
| Package | Sheet | Price | Checks+re-runs | Cost | Gap/month |
|---|---|---|---|---|---|
| Starter, 12 | 420 | 2,100 | 310 | 730 | 0 |
| Growth, 20 | 960 | 4,800 | 700 | 1,660 | 0 |
| Bilingual, 20 | 1,350 | 6,750 | 7,100 | 8,450 | 1,700 |
The Bilingual package is review-heavy: gap AED 1,700 per period, AED 85 a
piece. Reply: Starter and Growth hold at their prices; for Bilingual
ask the Costing Analyst for a new sheet at 14 pieces (a smaller
package), priced at its own fixed price. No fee for checks, no higher
price.

## Decision points

- Client wants results-only pay: refuse; offer the sheet price as
  base plus a capped bonus.
- Approval rate under 70% for two months: pause price promises, fix
  briefs or review before quoting new volume. [judgment]
- Actual spend over the sheet by more than 20%: the Operations
  Manager flags it; ask for a new sheet before the next proposal.
  [judgment]

## Quality gate

Sheet attached and dated; arithmetic re-run by the cost-sheet check, not
the author; no bonus on spend; regulated-sector rule applied;
"approved" defined.

## Output

Package and fee section of `proposal`; one line on `agency-scorecard`.

## Failure modes

Setting a margin of your own; pricing from a margin test, a rival or a human
hour rate; cutting the price to win; pricing per draft; a bonus
without a locked data source.

## Effort

One hour per package once the sheet is back; thirty minutes per
discount reply.

## Choosing

Verified: 2026-12-14. Price is the owner's fixed price (4ml); the rest
is house judgment [judgment]. Publishing what a package contains
sets what the client expects of it, so state counts and the meaning
of "approved" [S15504].

- Output the agents make in a fixed count (posts, videos): package
  at the owner's fixed price, counts and revision rounds stated.
- Work whose size is unknown (a site, a research job): sheet by
  phase, each priced at the owner's fixed price, approved before the next.
- Client wants a result-linked fee: sheet price as the base, plus a
  capped bonus on a locked data source, never on media spend.
- Client says "AI made it cheaper": the sheet already shows it; the
  price follows the sheet, not the old human-hour rate.
- Approval under 70% for two months: fix briefs before quoting
  volume.

## Traps

- Cutting the price to win: it leaves no margin for rework.
- Pricing per draft: drafts cost the same as final pieces.
- "Approved" undefined: define who approves, in what time, and that a third
  round is refused plainly.
- A bonus on a number the client controls (their own price cut).
- An old sheet: re-run after any model or tool change.
