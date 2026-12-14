# Cross-checking the claims on a page against each other

Use in an audit before judging copy or trust, when a page makes numbers
and promises (price, free, slots, hours, ratings, years, guarantees),
and whenever the footer, form, terms, ad or Arabic version might say
something different.

Decision rule: list every claim with each place it appears; a claim must
match itself everywhere and match its record. Report a mismatch with
both quotations and the record; report a claim with no record as "to
verify", never as false.

Map: lists and steps below; what to do with each type from "Classify";
routing from "Route".

## Steps

1. **Inventory.** One row per claim: the claim in the page's words, its
   kind (price, free, scarcity, rating, time, quantity, guarantee,
   credential), and every place it appears. Done when the first
   screen, offer box, form, footer, terms, confirmation page, the ad
   that brought the visit, structured data and the other language are
   all read.
2. **Compare in pairs.** Same claim in two places; English against
   Arabic; page against ad; page against form and confirmation; page
   against its record: the price list, the booking calendar, the
   reviews profile, the licence register. Done when each row has a
   verdict.
3. **Classify** each row:
   - contradiction: two places give different values;
   - hidden condition: the claim holds only with a condition shown
     elsewhere (a fee, a deposit, a minimum, a deadline);
   - no record: nothing the client can show backs it;
   - stale: true once, undated now;
   - missing: the page needs a fact (hours, price basis) and has none.
4. **Write each finding** with: the quotation and place of both sides,
   the record, what a visitor would do on reading it, the fix, and the
   owner. Evidence rule: a finding with no quotation and place is a
   hypothesis. [judgment]
5. **Rank by the visitor's cost**: a hidden fee at the last step and a
   scarcity count that does not move rank above a stale year.

## Worked case (invented)

Hilal Dental's page says "free consultation" in the hero, the form asks
for a booking deposit, and the terms call it refundable after the
consultation. Hero against form: hidden condition. The Arabic page omits the
deposit line: contradiction between languages. "Only 10 slots left"
appears with no calendar behind it: no record. "4.9 from 2,000 reviews"
against a profile showing 4.4 from 212: contradiction with the record.
The deposit and the rating go first because they change what a visitor
pays or believes.

## Route

- Free, scarcity, ratings and dated claims: [offers and dark
  patterns](offers-and-dark-patterns.md), [trust and proof](
  trust-and-social-proof.md), and the compliance pack's files on free,
  stock and dated claims, and on endorsements ([compliance](
  ../../compliance/SKILL.md)).
- Any change to a claim, price or legal wording goes to the client's
  named signer through the account manager before it enters the plan.
- A property or health claim also needs the permit or licence the
  signer holds; no figure is invented to fill a gap.

## Choosing

The record each claim is checked against decides the method; the
pick by brief is [judgment].

- Price or "free" claim: pick page against form, terms and the ad; not page
  copy alone. Hidden conditions sit in the form and terms.
- Bilingual site: pick english against Arabic, row by row; not spot check of
  one language. Contradictions between languages are common.
- Rating or review count: pick the live reviews profile; not the client's
  memory. The record is public and can be quoted.
- Scarcity or slots: pick the booking calendar or stock record; not asking for
  a rating. No record means "to verify", never "false".
- Advertised price or discount: pick the price list plus the compliance pack;
  not a legal opinion here. The portal says misleading prices are an offence
  [S18102].

Read 2026-12-14: the UAE government portal says suppliers who
advertise misleading prices or false data on goods and services face
imprisonment of up to two years and a fine not exceeding AED 2
million, and that consumers have the right to obtain goods at the
declared price [S18102]. That is a reason to rank price mismatches
first, not a finding of breach; legal reading goes to the client's
named signer.

## Failure modes

- Checking the English page only.
- Calling an unsupported claim false: say "no record seen, asked for".
- Fixing the page and leaving the ad, the structured data or the
  confirmation message saying the old thing.
