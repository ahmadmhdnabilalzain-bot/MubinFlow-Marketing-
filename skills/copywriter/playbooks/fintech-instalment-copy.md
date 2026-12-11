# Playbook: instalment-payment (BNPL) copy in two languages

Verified: 2026-12-11

## Trigger

A buy-now-pay-later or instalment product: sign-up, eligibility,
checkout choice, plan confirmation, reminders, failed payment, the
store listing and the launch page. Inputs: the product facts (number
of instalments, period, fees, caps, how approval works), the
licence line the client's regulator requires, the approver, the frame
list. Finance claims are checked against the compliance pack; you do
not give financial advice and you never say a product is compliant.

## Facts that shape the work

- Short-term credit and instalment products in the UAE sit under the
  Central Bank's amended Finance Companies Regulation: agents of
  licensed banks or finance companies, or restricted-licence finance
  companies [S137]. Ask for the licence line and the licensed entity's
  name; do not write one from memory
  ([financial promotion](../../compliance/financial-promotion.md)).
- The fee and its cap are the client's facts; copy states them as
  given, in numbers, and the approver confirms them. The regulator's
  own cap on total fees is for counsel to confirm [unverified].
- "Interest" and "fee" are different words. "No interest" is true only
  if no interest is charged; "no fees" is false if a late fee exists.
- Approval is a decision, so copy never promises speed or yes.
- Arabic interface text is written in Arabic; only the brand name
  stays in Latin letters.

## Steps

1. **Take the frame list and the facts** and write the string table,
   one row per key: `signup.cta`, `elig.pending`, `checkout.plan`,
   `confirm.body`, `remind.d3`, `fail.card`, and so on. Done when
   every key has a frame, a character limit and a variables note.
2. **Show the cost at the point of choice.** The fee line sits in the
   checkout choice at the same size and weight as the benefit line, and
   again on the confirmation:
   - Choice: "3 payments of AED 200 over 8 weeks. One-time fee AED 12. No
     interest. A late fee of AED 20 applies to each missed payment,
     up to 20 per cent of your order."
   - Confirmation: "First payment AED 200 today. Then AED 200 on 11
     Feb and 11 Mar. Missed payment: AED 20 each time."
   Done when no fee appears only in the terms.
3. **Replace the speed promise.** "Approved in 30 seconds" becomes
   "A decision for each order" or "Most decisions come in seconds"
   only if the client holds the data and the date. Done when the
   claims log shows the evidence or the line is out.
4. **Write the reminder so a person is not shamed.** Date, amount and
   fee in numbers, a way to pay, a way to ask for help, and one
   reason sentence on why the fee exists:
   - T minus 3 days: "A payment of AED 200 is due on 11 Feb. Pay in the
     app or change the card. After 11 Feb a late fee of AED 20 applies."
   - Missed: "Your payment of AED 200 was due on 11 Feb and did not go
     through. A fee of AED 20 now applies. Pay now, or tell us if you
     need more time."
   The no-shame test: read it aloud to the reader as their friend
   would; no word describes the person ("overdue customer", "you
   forgot", "failed"), only the payment. Numbers make it friendly,
   because nothing is left to fear [judgment].
5. **Write the failed payment** as what happened and the next step:
   "Your card was declined, so the payment of AED 200 did not go
   through. Try another card or pay with Apple Pay. Nothing else has
   been charged." Never "Error 402". Done when it holds the reason, the
   amount and the next action.
6. **Give every string its states and plurals** (see
   [UX writing](../frameworks/ux-writing-and-content-design.md)):
   default, error, empty, loading, success, disabled reason; a plural
   key for each count ("1 payment left", "2 payments left" and the
   Arabic forms zero, one, two, few, many, other [S143]).
7. **Write the Arabic natively**: the product words in Arabic
   ("ادفع لاحقاً", "قسّط مشترياتك" style), the brand name in Latin.
   State the address once (a noun or neutral form for a mixed
   audience). Check each string for direction and digits
   ([bidi](../frameworks/ux-writing-and-content-design.md)). Gloss.
8. **Write the hero and the store listing.** The hero says the plan
   and the cost in one line; the listing is written to the store's
   limit (30 words in the brief; Apple's and Google's field limits
   are in [platform specs](../../platform-specs/SKILL.md)). Done when
   the fee is in the first half of the listing.
9. **Ask** the client for the licence line, the licensed entity, the
   approver of finance claims, the fee wording signed off and the
   date the terms were last changed.
10. **Hand over** with finance claims routed in plain text to
    [compliance](../../compliance/SKILL.md). Say "checked by
    automated readers", never "compliant".

## Decision points

- **"0% interest, no fees".** Out when a late fee exists. Replace:
  "No interest. A one-time fee of AED 12 and a late fee of AED 20
  apply." The number is what makes
  it friendly.
- **"Keep the reminder friendly, no numbers".** A reminder with no
  date, amount or fee is the unfriendly one: it hides the cost. Keep
  the tone, add the numbers.
- **Brand words in Arabic letters throughout.** Arabic words for the
  ideas; Latin for the brand name only.
- **The founder wants the cap left out.** The cap is the client's
  best reassurance; show it.

## Quality gate

Fee beside the benefit at the choice and on confirmation; reminder
holds date, amount, fee, a route to help; failed payment says what
happened and what next; every string has a key, a limit, states and
plurals; Arabic native with one numeral family and checked direction;
no speed or zero-fee promise; licence and approver asked for; no claim
of compliance.

## Output

`copy-deliverable`: the string table, hero, listing, the claims log,
the open items.

## Failure modes

- A fee that lives only in the terms.
- A reminder that blames the person.
- An Arabic string with the price flipped by direction.
- A plural that reads "1 payments".
- "Approved instantly" with no data.

## Effort

Fourteen strings with states, the hero and the listing: one day.

Guidance for marketers, not legal advice; confirm with the regulator
or counsel before acting.
