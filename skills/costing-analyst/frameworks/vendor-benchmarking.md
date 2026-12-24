# Vendor benchmarking, quote terms and savings ranking

Verified: 2026-12-13. Read when a provider's price changes, a rival
provider is proposed for a line, a supplier quote arrives (a voice
artist, a venue, a printer, a rented GPU), or someone asks where the
agency could spend less. Two standing rules bind it: the best model for
the kind of step (4db) and a rate card that proves itself (4cx, 4er).
A benchmark proposes; a new paid tool, plan or vendor goes to the owner,
and the managing director settles only spend inside an order's own budget
(4gi), because a cheaper vendor may be a weaker one. A saving on the sheet
lowers our cost, not the price (prices are the owner's, 4ml), so it is
margin; it counts as margin only once it is decided and dated ("a saving is
not margin" until then, see the managing director's agency economics).

Map: "Normalise first" for like-for-like; "Landed cost" for the number
to compare; "Quote terms" for what to read in a quote; "Savings
ranking" for where to look; "Choosing" last.

## Normalise first

Rule: compare two vendors only on the same output, to the same standard,
in the same unit.

1. **Unit of output, not unit of input.** A token price is not the cost
   of a task: cost per task = tokens a run needs x the rate, summed over
   its steps ([token counts](token-budgets.md)). A model with a lower
   price per million tokens that needs more tokens, or more retries, can
   cost more.
2. **Same quality gate.** Run both vendors through the same output check
   (the same Arabic read-back, brand-fit and artefact checks that the
   package uses). A vendor that fails the gate at the same price is not
   cheaper; it is unusable.
3. **Same conditions.** Output size (1080 x 1920 for vertical; films
   never 4K), clip length, language, licence for commercial
   use, region of the price (a provider's price page may be for customers
   in another region).
4. **Same date.** Read both prices today from the provider's page and
   record source, time and hash on the card ([refresh](
   ../playbooks/refresh-rate-card.md)); a price in a forum post is not a
   price.

## Landed cost

Landed cost per accepted unit = unit price / pass rate + review cost per
unit + integration cost per unit. Use 0.9 as the pass rate for
generation until the vendor's actual rate is measured ([pass rate](
retries-and-rejects.md)); a vendor with a measured 70% pass rate has a
landed cost 29% above the planned 90% case (1 / 0.7 against 1 / 0.9).
Review cost: the model time a check takes at its token count. Integration:
the one-off work of a new vendor, spread over expected volume for 12
months.

Worked case (fictional numbers): vendor A film seconds at USD 0.65,
measured pass rate 90%; vendor B at USD 0.45, pass rate 60% on
Arabic-text scenes. Landed A 0.65 / 0.9 = 0.72; landed B 0.45 / 0.6 =
0.75. B looks 31% cheaper and costs 4% more. B may still be the better
choice for scenes without text, where its pass rate is higher: benchmark
per kind of scene, not per vendor.

## Quote terms

Read these in every supplier quote and write each on the comparison
sheet. A missing term is a question, not a blank.

1. **Price basis**: per unit, per day, per project; what is included
   (crew, kit, travel, edit) and what is extra.
2. **Currency and FX**: USD quotes convert at the sheet's fixed rate
   ([currency](currency-and-rounding.md)); a quote in another currency
   states the date of its rate.
3. **Validity**: until when the price holds (a quote expires; the sheet
   carries the expiry).
4. **VAT**: shown apart; a foreign vendor's invoice may carry reverse
   charge, for the tax adviser to confirm [unverified].
5. **Minimum and commitment**: minimum spend, minimum term, expiry of
   unused credits, auto-renewal.
6. **Cancellation and change**: fees, notice, rescheduling.
7. **Rights**: licence scope, term, territory, media; who owns output;
   data use and training on the agency's inputs.
8. **Performance**: rate limits, queue times, uptime, support hours.
9. **Price-change notice**: how much notice, and whether a committed
   price is protected.

Compare on a sheet with one row per term and one column per vendor, and
mark each cell "meets", "differs" or "unknown". A quote is accepted
only when no cell is unknown that affects cost.

## Negotiating with vendors

- Commit only to what the floor of recent monthly usage supports: not
  above 70% of the lowest of the last three months `[judgment]`. A
  commitment above use is a prepaid loss.
- Ask for the committed-use or volume price in writing, with its expiry
  and the price-protection clause. A first offer anchors the exchange
  [S5820]: open with the usage figure, not with a discount ask.
- Trade term for price only where the vendor's own price page offers a
  tier for it; a verbal promise is not a price ([rate card](rate-card.md)).
- Never place an order or sign: the analyst prepares the comparison. A
  new paid tool, plan or vendor is the owner's decision; the managing
  director settles only spend inside an order's own budget (4gi).

## Savings ranking

Method, run quarterly and when the managing director asks "where can we
spend less":

1. List every cost line of the last three months with its spend (from
   the variance checks and invoices).
2. For each line, estimate the avoidable share (a cheaper vendor passing
   the same gate; a waste found; an unused tool) and a certainty of 0.3,
   0.6 or 0.9 for guess, tested, proven.
3. Annual saving = spend x 4 x avoidable share x certainty.
4. Effort in analyst-days (one to five). Rank by annual saving / effort.
5. Label each line "beside the gap" until decided and dated; the
   managing director moves it to "decided" with a date.

Trap: ranking by size alone. The largest line (a model) may be the
worst place to cut, because the owner rule keeps the best model (4db);
the best saving is often waste: unused tools, reruns above plan,
generations that failed review.

## Choosing

- **Benchmark per task**: fits a model or generation line with several
  rivals. Misfit: a bespoke production quote; compare scope instead.
- **Quote grid**: fits any supplier quote. Misfit: a vendor with a
  public fixed price page; read the page.
- **Commit and negotiate**: fits a stable usage over three months.
  Misfit: a new service; no floor to commit against.
- **Switch the vendor**: fits where the gate passes at a lower landed
  cost; a new paid vendor needs the owner. Misfit: where the owner's
  best-model rule applies and the gate result is only equal.
- **Do nothing**: right when the line is under 2% of annual spend.
