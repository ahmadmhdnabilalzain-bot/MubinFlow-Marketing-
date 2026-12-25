# Worked example: intake risk screen, Najma Jewellery (invented)

Najma Jewellery is an invented business: two shops in Dubai and one
online store. The owner's family holds the licences. Nothing here is a
real client or a legal opinion.

## The enquiry

The owner wants Meta and Google ads for Ramadan gifting and a CRM move, which we
decline in writing. Budget AED 12,000 a month media. Goal: 150 online orders a
month at an average basket of AED 900. Gives a list of 4,000 customers.

## Diligence record

- Identity: two mainland licences, one for each shop, and a
  third for online trading. The online licence lists "jewellery
  trading" and not "e-commerce"; ask the adviser if that matters.
- TRN: one number for the group, 15 characters; checked by hand on the
  tax authority page on the day [S9302].
- Ownership: father 60 percent, two sons 20 percent each; the eldest
  son signs; power of attorney seen. The decider is the father.
- Screening: three names and the company searched against the UAE and
  UN lists, in English and Arabic; no match; adverse-media words used:
  fraud, court, complaint. Result clear; date recorded.
  (Lists and ownership register not readable in this run: the agent
  fetches them on the day.)

## Conflicts

Category jewellery, emirate Dubai. The log shows no live jewellery
client. Four questions: no, no, no, no. Clear.

## Budget

Orders 150, close rate on site 1.2 percent [judgment, to confirm
with analytics], so 12,500 visits; cost per click to be read from the
planner on the day. Minimum media month depends on that figure; the
agent notes the budget "reaches the goal only if the click cost is
under AED 0.96" (12,000 / 12,500). Verdict: goal likely too high for
month one; propose 90 orders as the first ceiling and one service
under the [package choice](package-and-kickoff-choice.md) (no price is
told).

## Data

4,000 customers: 2,600 from the online checkout with a tick-box,
900 from shop sign-up sheets with a printed line, 500 "from a former
agency, source unknown". Rule: the 500 are excluded. Run of
[dedupe-import.mjs](../../scripts/dedupe-import.mjs) on a 6-row sample
file on 2026-12-14 gave: in 6, kept 3, duplicates 1, no consent 1,
opt-out 1, bad email 1 (the sample was invented for the check).
Meta customer-list terms put the warranty on the uploader [S9300].

## Flags and decision

Flags raised: mixed list consent, goal vs budget, family signatory.
Decision: go with conditions: no import of the 500, a first ceiling of
90 orders, the father confirms the brief in writing, the adviser reads
the licence activity. Account manager receives the record.

## Choosing

- Use this pattern for family-held licences and gold or high-value
  goods: check the licence holder before the signatory.
- For a single-owner company, skip the family map.
- Decision here: go with conditions; a decline always names an
  alternative.

## Traps

- Taking the owner's word on the licence holder.
- Ads for gold claims without the permit check.
