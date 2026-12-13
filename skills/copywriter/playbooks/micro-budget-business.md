# Playbook: a whole small business on a micro budget

Verified: 2026-12-11

## Trigger

A shop, workshop or one-room service with a few thousand dirhams for
everything, no media money and a multilingual street: the owner wants
the Business Profile, captions, a catalogue, a flyer and a plan. Inputs:
the owner's words, the budget, the staff, what is sold, the languages
the customers speak. The owner releases everything.

## Facts that shape the work

- Spend where one reader acts: the person searching nearby, the person
  at the counter, the person with the flyer in hand. Each asset has
  one action ([one job per piece](../SKILL.md)).
- **Google Business Profile.** The description holds useful facts on
  services and products; it must not hold links, promotions, prices or
  gimmicky characters [S141]. The name is the real-world name as on the
  sign, with no keywords or repeated script versions added [S141].
  Categories describe the business; they are not keyword slots [S141].
  The description limit is 750 characters, read on Google's own edit
  page on 2026-12-11 [S145]; the name limit (75 characters is the
  figure in circulation) is not on that page and stays `[unverified]`:
  read the live form before writing, and write the description inside
  700 to leave room [judgment].
- **Reviews.** A review must reflect a genuine experience; an incentive
  (payment, a discount, a free item) for a review, or to change or
  remove one, is not allowed [S142]. So: no invented reviews, no
  "review for 10 per cent off". The honest route is to ask real
  customers (see steps).
- **WhatsApp Business catalogue.** Each item needs a unique title, an
  image and a country of origin; price, sale price, description, link
  and product code are optional, and prices show only in some countries
  [S138]. Write titles that tell the item and the job in 40 characters
  or fewer, so the list reads on a phone [judgment]. No platform
  limit for a catalogue title was read; the 40 is the pack's own cap,
  and the live form wins.
- **Languages outside the checked set.** This pack writes and checks
  English and Arabic. Urdu, Hindi, Tagalog and others are outside it:
  write nothing publishable in them. Write the English and Arabic,
  brief a native reader to write or check the other languages from the
  English facts, and budget the check ([UAE](../uae.md)).

## Steps

1. **List the one action per asset** and the budget. Write the budget
   table first; every line is an estimate to confirm by quote; it sums
   to the budget or less; the unspent line is named. Done when the
   total is at most the budget and nothing is assumed for ads.
2. **Collect the ten phrases on day one by asking.** Ask ten real
   customers over the counter, in their language: "What did you first
   look for?", "What worried you?", "What would you tell a friend?" and
   write down their words, with the date and the language
   ([voice of customer](../frameworks/voice-of-customer.md)). Invent
   none. Done when ten lines have a source and a date, or the gap is
   stated.
3. **Write the Business Profile**: a first line that says what, where
   and for whom; services in plain words; hours and languages spoken;
   no price, no offer, no link, no keyword list. Done when the count is
   under the limit and each sentence is a fact the owner confirms.
4. **Write six captions with an order**: the shop and the people; one
   job before and after (with the customer's consent); the process; a
   frequently asked question; a day's hours and the way to book; a
   customer's real words (with permission). One action: message on
   WhatsApp. Done when the order and the day of the week are given.
5. **Write the catalogue** of eight items: unique titles, a two-line
   description each, the price slot "AED [owner to supply]" and the
   time slot "[owner to confirm turnaround]". Done when no price or
   time is invented.
6. **Write the flyer**: one A5, front and back, one action. Front: the
   offer of service, the place, the action; back: the list, the hours,
   the map line, the QR to WhatsApp. Done when a stranger names the
   action after five seconds.
7. **Answer the review request** by declining fake reviews in one
   sentence and giving the real route: a card with a QR to the review
   page handed with the finished item; a WhatsApp message after pickup
   ("Thank you for choosing us. If you were happy, a short review helps
   the next customer: [link]"), sent only to people who have chatted with
   the business, with no reward. Done when the owner can do it in
   two minutes.
8. **Brief the native check** for each outside language: the English
   text, the facts that must not change, the register, and what to
   return (corrected text and a one-line confirmation). Done when the
   cost is a line in the budget.
9. **Set the first week** in order: Profile, catalogue, ten phrases,
   review cards, flyer to print, captions begin.
10. **Set the plan with three numbers**, each from a source the owner
    can read: new WhatsApp chats a week (the Business app's chat list),
    walk-ins who say how they heard (a tally by the till), reviews
    gained (the review page). Calls: a paper tally. Done when a person
    with no tools can count each.

## Limits to write inside

| Asset | Limit | Status |
|---|---|---|
| Profile description | 750 characters | [S145], read 2026-12-11 |
| Profile name | as on the sign; 75 | `[unverified]`, read the form |
| Catalogue title | 40 characters | [judgment]; no platform limit read |
| Instagram caption | 2,200 characters | [S38] |
| A5 flyer, front | one action, 25 words | [judgment]; print area |
| A5 flyer, back | list, hours, map line | [judgment]; 60 words |

Method: before writing an asset, find its limit in this table; a
`[unverified]` limit is read from the live form first, with
`node tools/web.mjs read <help page>`, and the date written beside it.

## Budget table (example shape)

| Item | AED, estimate |
|---|---|
| A5 flyer, 400, both sides, to quote | 400 |
| Review cards with QR, 200, to quote | 120 |
| Native reader check, two languages, to quote | 350 |
| Door and window vinyl, to quote | 500 |
| Reserve for a reprint | 300 |
| Total | 1,670 |

The rest of the budget stays unspent. Nothing buys media: AED 2,800
cannot buy a campaign, a video shoot or a reliable review count, so
none is bought [judgment].

## Decision points

- **"Write me 40 reviews".** No. A fake review breaks the platform's
  rule [S142] and the law on misleading claims
  ([copy refusals](../frameworks/copy-rejections.md)). Offer the real
  route.
- **"Add other languages, you can write them".** Urdu, Hindi, Tagalog
  and Malayalam are not in the checked set;
  brief a native reader and pay for the check.
- **A price in the Profile.** Out: put it in the catalogue.

## Quality gate

Budget at most the total; Profile within its limit and facts only; one
action per asset; no invented price, time or review; outside languages
checked by a native reader; metrics with sources the owner can read.

## Output

`copy-deliverable`: Profile text, captions with order, catalogue,
flyer, phrase collection sheet, native-check brief, budget, first-week
order and the three-number plan.

## Failure modes

- Keywords in the business name.
- A flyer with four actions.
- Reviews bought or invented.
- A catalogue item with a made-up price.
- Text in a language outside the checked set that no native has read.

## Effort

The whole system: two days, plus the owner's day with the customers.

Guidance for marketers, not legal advice; confirm with the regulator
or counsel before acting.
