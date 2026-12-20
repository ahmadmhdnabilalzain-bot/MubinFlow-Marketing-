# Playbook: price and package services

> Parked (LEDGER 4qq, 4qs, 4qy): pricing is parked. Any price below is
> held data, never quoted to a client; the amount is set later by the
> owner, paid in full in advance with no deposit, and nobody sets or
> adjusts a price by hand.

Verified: 2026-12-14 against [S15500] (blameless review), [S15501] (update
time and templates) and [S15502] (risk against appetite).

Trigger: a new catalogue item, a proposal that needs a price, an annual
price review, or a client asking for a discount.

Inputs: the Costing Analyst's cost sheet for the exact package,
client brief and baseline, `proposal` draft; `request-routing` when the
Account Manager asks you to sign off a change to scope, price or dates.

The price rule (4ml): a price is never cost times a number. You quote
the owner's fixed prices (4hj, 4ho, 4hq) and outside talent at their
price plus 20% (4hp); anything else has no price: the owner sets it.
The Costing Analyst's total API cost for the exact package is shown
with the margin and a flag over half the price. You set no margin of
your own. Models and failure modes:
[pricing models](../frameworks/pricing-models.md); agent packages:
[AI agency pricing](../frameworks/ai-agency-pricing.md).

## Steps

1. **Fix the package.** Pieces by kind and count (posts, films with
   a length, reports), languages, platforms, periods. Done when the
   Costing Analyst can cost it without asking.
2. **Get the cost sheet.** Done when a dated sheet returns with its
   total in AED.
3. **Take the price** from the owner's fixed table. An item not in it
   has no price: ask the owner. Done when the figure is written beside
   the draft with the sheet date and the margin.
4. **List apart** permits, third-party licences and printing, at cost,
   not marked up. Ad spend is the client's own and is not listed on
   the quotation; the planned budget may be stated as information,
   outside every total. Done when each is a line or "none".
5. **Estimate client value.** What a booked job, patient or qualified
   lead is worth (from the brief) times the expected volume. Done when
   the fee is shown as a share of expected value; above 25% of
   incremental contribution, expect resistance and offer fewer pieces
   (a new sheet), not a lower price. [judgment]
6. **Choose the model.** Use the table in [pricing models](
   ../frameworks/pricing-models.md); default to a package with a
   three-period minimum.
7. **Offer the two social-media packages** at their fixed prices
   (LEDGER 4hi, 4hj): package 1, 16 pieces in the period, AED 5,000; package
   2, 24 pieces, AED 8,000; no VAT charged. You do not work out a price
   per client for these; a discount or a change to the fixed price is
   the owner's. Done when the
   client sees pieces and counts only, never a model, provider or
   tool.
8. **Set payment terms.** Monthly in advance for packages; 50% at start
   for projects under AED 60,000; milestones above. [judgment]
9. **Add the change clause.** A new sheet when a rate or the package
   changes, priced at the owner's fixed price and paid in advance. [judgment]
10. **Sign off.** You sign non-standard terms; all else the Account
    Manager issues from the catalogue. You settle the price move on a
    new sheet and record the decision in four lines.
11. **Price the services and the two all-in-one packages.** See the
    section below. Done when each package is the sum of its services
    at the owner's fixed prices, and campaign work is paid ads
    management at AED 3,000.

## Decision points

- A discount request: no discount (4ml). Remove scope (a new sheet),
  lengthen the term or take payment in advance only as terms the sheet
  already prices; never a lower price. [judgment]
- A brief with human-hour costs, a rival price, an exclusivity request
  or a repricing request: [AI agency pricing](
  ../frameworks/ai-agency-pricing.md) section 2b, then [pricing under
  pressure](../frameworks/pricing-under-pressure.md).
- A client wants to pay by results only: see the performance rules in
  the pricing file; require a base fee from the sheet.
- Competitor undercut: do not match; restate scope difference. Walk away
  if the client will not discuss scope.
- Work that is mainly a person's time (strategy, advice): ask the
  Costing Analyst for the sheet and take the owner's fixed price; where the
  sheet cannot cost it, say so in the internal note. [judgment]

## Services and the two all-in-one packages (4gq, 4gr)

The catalogue lists scheduling as its own service: the agency posts a
client's content through a posting-only Connect (no deeper rights),
at the UAE peak times for each platform, priced at the owner's fixed price. It
sits between the content package (a zip; the agency does not post) and
the campaigns package.

Two packages sit above the services:
- **All in one**: SEO, website, scheduling, content, campaigns.
- **All in one plus full rework**: all in one, plus the logo and brand
  identity (a full rebrand with social media). The largest offer.

Rules for both:
1. Each package is the sum of its services at their own fixed prices.
   No bundle discount (4ml). Done when each service line shows its own
   sheet date and margin.
2. Campaign work (audit, build, launch, optimise, report) is paid ads
   management at AED 3,000 for the period (4hq). Content the campaigns use
   is the content package at its own fixed price.
3. Ad spend is the client's own money on the client's own ad account
   and never on the agency's invoice. Done when the invoice shows
   none.
4. Real-world work inside a package is charged as stated (a shoot is
   the shooter's lines + 20%), not cost times a number.

Worked (per period): SEO AED 1,500, website AED 2,000, scheduling AED
800, content (social package 1) AED 5,000 and campaigns (paid ads
management) AED 3,000. All in one: AED 12,300, ad spend excluded. All
in one plus full rework adds the logo and identity at AED 1,500 on
top, itemised: AED 13,800.

## Internal sheet

Keep the working in a separate note, never in the proposal: the cost
sheet and its date, the owner's fixed price, concentration after the win,
capacity check, gate scores, pitch hours. Fictional example: a sheet
total of AED 3,700 gives a fee of AED 18,500; concentration 6%.

## Sign off a request-routing

Run the gate in [quality governance](../frameworks/quality-governance.md):
the new sheet at the revised scope, no matching of a
competitor, extra work
counted and priced by the owner, media kept off the fee and with the
client, dates and capacity confirmed, liability and terms unchanged. Your
Sign-off line goes on the `request-routing`; each defect is an Open items
row. The Account Manager then prepares it for release to the client; a
price or contract term is never automatic.

## The small-client ladder

Same craft, honesty and margin at any budget. Say yes at full price to
a smaller scope; never cut the price, start free or make a claim
the agency cannot stand behind.

1. **List the wish list** and get each part's sheet. Price the whole
   list: the owner's fixed price. If it is three times the budget, say so and
   show it as "later", not "no".
2. **Offer three options** from separate sheets, each with cash by
   period: a core (one steady package), a starter (a heavier
   first period to set up), and the whole list as a later stage.
3. **Cash by period**: fee plus media plus anything at cost, for each
   of the first three periods, against the budget. Show what remains
   for creators or extras at cost.
4. **Round**: the owner's fixed price. Show VAT at 5% on its
   own line only if the client is registered or has asked; do not
   assume it.
5. **Media**: ads run from an account in the client's name and are
   paid direct. Never the agency's card.
6. **Start**: hold the start until a signed contract and any licence
   the product needs are seen. First period billed in advance. Release
   level 0 for the first 30 days; AI-use statement in the contract.

Worked (fictional juice maker): the core is social package 1, AED
5,000 a period. The starter adds scheduling: AED 5,800. The whole list
is package 2 at AED 8,000, SEO 1,500, scheduling 800 and paid ads
management 3,000: AED 13,300 for the period. With a budget of AED 12,000 a
period: core plus AED 3,000 of media is 8,000 a period, 24,000 over
three periods, AED 4,000 for the period left for creators at cost; or starter
with AED 2,000 of media in period one (7,800), then the core with AED
3,000 (8,000). No VAT is charged (4io). Method: the owner's fixed
price; add media; compare with the budget period by period.

### Equity for fees

Never accept equity or revenue share in place of the fee. You decline
and record it: it brings no cash, no control and a value nobody can
state. Claim no value for it. The nearest workable alternative is the
sheet-times-five base fee; if the client still wants equity involved,
it is a separate, lawyer-drafted matter outside the fee.

### Food and health claims at small scale

A food or wellness product does not escape the rules by being small.
"Detoxes your liver" or "dietitian approved" is a health claim
needing evidence, the compliance checks and, in the UAE, the rules
for food and health claims in [compliance](
../../compliance/SKILL.md). Offer true claims instead: origin,
harvest date, how it is made. Check the food licence before the
start. Never promise an order count; give a range with assumptions
after 30 days of data.

### The reply

Warm, plain, under 200 words: what can be done well in the days
available, what the options cost by period, and "not in this budget"
for the rest, without apology.

## Quality gate

Sheet attached and dated, price = the owner's fixed price; media shown
separately; every deliverable counted; VAT
on its own line; term and notice stated; AED currency; arithmetic re-run
by the cost-sheet check, not the author.

## Output

Priced `proposal` (fee section), updated price list (the owner's fixed price);
Sign-off on any `request-routing`.

## Failure modes

- Pricing from the client's budget, not from the work: you will
  under-deliver or lose money. Fix: price the scope, then tell the
  client what the budget buys.
- A stale sheet: a rate moved and the price did not. Fix: re-estimate
  when a rate or the package changes.
- Setting your own margin on top of the sheet: the price is the owner's.

## Effort

One hour per proposal; half a day for the annual review.

## Choosing

Pick the package shape by the client's brief; the figure is the owner's
price whichever shape you choose (4cl, 4gq) [judgment].

- One service on its own (UGC, website, SEO) fits a client who knows
  the job and buys it once. It does not fit one who needs social media
  and campaigns together: a bundle is cheaper to run and to explain.
- An all-in-one package fits a client without a marketing team. It
  does not fit one who already has a strong agency for a part of it:
  sell the missing part alone.
- The small-client ladder fits a founder with a small first spend. It
  does not fit a client who wants the top rung's result at the first
  rung's cost: show the sheet for the result, then the rung that fits.
- Campaign work is paid ads management at the owner's AED 3,000
  (4hq), its cost lines shown for the margin; the client's ad spend stays on the
  client's card and never enters the sheet. Mixing them overstates the cost.
- Near alternative: a quote built line by line. Why not: it invites
  haggling over lines; a package fixes counts and a new order moves
  them.
- Trap: a package with no count of revisions or pieces. Without a
  count, the first request beyond it becomes an argument.
