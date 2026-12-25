# Playbook: instalment-payment (BNPL) copy in two languages

Map: facts, line 18; steps, 35; which amount leads, 107; the legal
line on every asset, 129; quality gate, 161.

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
7. **Where the client chose Arabic (5bf), write it natively**: the
   product words in Arabic
   ("ادفع لاحقاً", "قسّط مشترياتك" style), the brand name in Latin.
   State the address once (a noun or neutral form for a mixed
   audience). Check each string for direction and digits
   ([bidi](../frameworks/ux-writing-and-content-design.md)). Gloss.
8. **Write the hero and the store listing** (the listing is advice
   only: not a service we sell). The hero says the plan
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

## Which amount leads: the one the customer receives

When a fee is taken from the amount (a plan of AED 3,000 pays out
AED 2,925), the headline figure is the amount the customer actually
has in hand, or the total they will repay, whichever the product
promises. Never lead with the plan size and leave the net figure to
the terms [judgment]. The rule is the omission test in
[consumer protection](../../compliance/consumer-protection.md): a true
headline with the condition hidden fails in practice.

1. Ask the client for four numbers: the plan amount, the fee, the
   amount received, the total repaid. Done when they reconcile
   (3,000 - 75 = 2,925; repaid 3,000 unless a fee is added).
2. Write the headline with the received amount, and the plan amount
   beside it: "Get AED 2,925 now. AED 3,000 plan, AED 75 fee." Done
   when the fee is in the first half of the first line, in numbers.
3. Keep one figure per sentence. Do not put the plan amount in the
   headline and the received amount in the footnote.
4. If the client insists on the plan amount as the lead, make the fee
   the same size and weight on the same line, and log the decision and
   who made it in the claims log. Done when the log row exists.

## One price, one legal line, on every asset

The legal line (licence line, fee and repayment wording the client's
approver signed off) is part of the price. It travels with it.

1. Make a table, one row per asset (video 6 s, story, display banner,
   search ad, email, landing page): price block, legal line, where it
   sits, whether it is visible without a tap. Done when no row has an
   empty cell.
2. The legal line sits in the same frame, panel or first line as the
   price. A warning only on an end card, or only after a tap, fails
   the "prominent" test in practice; put it in the first frame or the
   caption's first line, and in the creative itself for video
   ([financial promotion](../../compliance/financial-promotion.md)).
3. When a format cannot carry the full line (a 6 second video, a
   narrow banner), the short approved form goes beside the price and
   the full line on the next screen. Ask the approver for the short
   form in writing; never shorten it yourself. If no short form
   exists, the format does not run.
4. Check the pair in both languages: the same figures, the legal line
   in each, the digits in one family ([digits and bidi](
   ../../uae-market/digits-and-bidi.md)).
5. After export, open each final file and read the price and the line
   together. Done when every file shows both without scrolling.

Worked case (Hamra Pay, fictional): headline "Get AED 1,920 now", a
plan of AED 2,000 with an AED 80 fee. The 6 second video carries
"AED 1,920 now. AED 80 fee. Licence line" as a super in frames 1 to
72 and the full line on the end card; the story repeats the super on
frame 1; the banner holds both in the artwork, the line in the lower
band at the same size as the fee. The table shows 6 rows, 6 filled.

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

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
