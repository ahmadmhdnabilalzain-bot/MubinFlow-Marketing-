# Framework: WhatsApp cost model

Verified: 2026-12-13 (rules); rates read 2026-12-10. Meta changes
prices only on 1 January, 1 April, 1 July and 1 October, with at least
one month's notice for a rate change [S10][S4010]. Re-read the rate
card on each of those dates.

Owner rule: a rate is never printed as current. Every figure in this
file, and in any file that quotes it, is a dated snapshot of the card
effective 1 October 2026. Before a quote, a budget or an invoice
check, read the rate card that day and write the figure and the date
on the build sheet. The rules, categories and the pricing model below
hold between card changes; the numbers do not.

Use it to price a campaign or a month before the client agrees a
budget, and to check an invoice. Do not use it for provider fees (the
platform subscription, mark-ups, seats): those come from the provider's
own quote and are added as a separate line.

## 1. What Meta charges for

- Meta charges per delivered message, by category and by the country
  code of the recipient. A message sent but not delivered costs
  nothing [S10].
- Messages from the customer to the business are free [S10].
- Five categories: marketing, utility and authentication (templates,
  which can start a conversation at any time), and service and Meta
  Business Agent (non-template, only inside an open 24-hour window)
  [S10].
- A message has one category and one charge [S10].
- The rate is the market's rate; UAE numbers (+971) are a named market
  on the card, and AED is a billing currency fixed at account creation
  [S10].

## 2. UAE rate card in AED: dated snapshot

Snapshot, not current. Rates per delivered message to a +971 number,
from Meta's AED card effective 1 October 2026 [S79]; the card
effective 1 January 2027 showed the same UAE rates when read [S80].
Read the rate card that day before using any of them.

- Marketing: AED 0.2115
- Utility: AED 0.0576
- Authentication: AED 0.0576
- Service: AED 0.0576 (unresolved: the website says service messages
  are not charged, read 11 Dec 2026; the developer pricing page of
  13 Dec 2026 says service messages are charged after the first
  1,000 a month per number [S4010]; trust the developer page and the
  card file, and check before relying on either)
- Authentication-international: AED 0.1872, which applies only to
  businesses based outside the UAE that send over 750,000 messages in
  30 days to such markets; a UAE SME never meets it [S79][S81].
- Meta Business Agent: no per-message rate; USD 2.00 per million
  tokens, input and output only [S10].

Volume tiers (a lower rate above a monthly volume) exist only for
utility and authentication. The AED tier file lists one band for the
UAE (to 100,000 utility and 300,000 authentication messages a month)
and no lower-rate band, so assume no discount [S79].

Read the figures again before quoting a client: open the AED
list-rates file on the pricing page, write the figure and the date on
the build sheet [S10]. The AED file itself was not re-opened on
2026-12-13; the developer page of that date still names the 1 October
2026 card as current and shows no later change [S4010].

## 3. What changed on 1 October 2026

- Service messages became chargeable again (they were free from
  1 November 2024). Each business phone number gets 1,000 delivered
  service messages free each month, no roll-over; the charge starts
  at the 1,001st [S10][S74].
- Utility messages sent inside an open customer-service window became
  chargeable again (free since 1 July 2025) [S10][S74].
- A Messaging account without a payment method gets service messages
  delivered inside the free tier only; after that they stop
  delivering [S10]. Check the payment method on every client account.
- Meta updated 40 rates on that date, in markets such as Kuwait and
  Mexico; the pricing page does not list the UAE among them, and the
  1 January 2027 card repeats the UAE rates above [S10][S80]. Quote the
  card, not a remembered figure.

## 4. Free entry-point windows

- A person who messages the business from an ad that clicks to
  WhatsApp, on the Android or iOS app (not desktop or web), opens a
  customer-service window [S10].
- The business's first reply (marketing, utility, authentication or
  service) inside it is free and opens a free entry-point window of
  up to seven days. While it is open, all four of those categories are
  free [S10].
- Meta Business Agent messages stay charged inside the window [S10].
- The window belongs to the business and the person, not to one
  Messaging account; any account sending on that number uses it [S10].
- Rule: reply inside the customer-service window, every time, with
  the offer or booking link. A reply that arrives after 24 hours finds
  no window and the booking message must go as a priced template
  [judgment].
- Rule: put the confirmation, the deposit link and the reminder
  schedule inside the seven days where the process allows; they are
  utility messages that cost AED 0.0576 each outside it [judgment].
- Free windows do not count towards utility volume tiers [S10].

## 5. Category policing

The category decides the price: marketing costs 3.7 times utility in
the UAE (0.2115 against 0.0576) [S79].

- Marketing covers promotion, awareness, retargeting and relationship
  messages. A template mixing utility and promotion, or one with
  unclear content such as only a variable, is marketing [S76].
- Retargeting is marketing even when the person asked for it:
  cart reminders, renewal offers and subscription-expiry nudges [S76].
- Utility needs both: no promotional or persuasive intent, and
  content specific to the person's order, account or request (or
  essential, such as safety). Feedback surveys qualify only when tied
  to a named order or interaction [S76].
- Authentication is the narrowest: one-time codes, built from the
  template library with a code button; no links, media or emoji [S76].
- Meta re-checks live templates. A utility template that is really
  marketing is recategorised after one day's notice; after a warning
  for misuse there is no notice at all. A marketing or utility
  template that is really authentication is rejected from
  1 December 2026, one day after notice [S76].
- A template submitted as utility and judged marketing is approved as
  marketing, with 60 days to ask for a review [S76].

Weekly audit (done when the list is attached to the report):
1. Request `category` and `correct_category` for every template from
   the Message Templates API. Any row where they differ is a price
   change coming on the first of next month [S76].
2. Read the template-category webhooks and the email warnings.
3. For each mismatch, rewrite the text to meet the category or accept
   marketing in the budget; never argue a promotional line into utility.

Cost of getting it wrong, in AED: 1,050 reminders a month filed as
utility but billed as marketing cost 1,050 x (0.2115 - 0.0576) =
AED 161.60 more than planned [S79]. Repeated misuse can also draw a
warning and the end of advance notice [S76].

## 6. AI agents inside the window

- A person-written or third-party-AI reply inside the window is a
  service message: AED 0.0576, the first 1,000 a month per number
  free [S10]. The AI vendor's own fee is separate and usually larger
  than the message fee: Meta's comparison puts a third-party agent at
  about 9 US cents a message against 0.68 cents for delivery in Brazil
  [S10]. Treat that as vendor-side evidence, not a UAE figure.
- Meta Business Agent: one token charge covers AI and delivery; a
  message uses about 20,000 to 25,000 tokens, so roughly 4 to 5 US
  cents each; a simple four-message enquiry is 16 to 20 cents, a
  ten-message walkthrough 40 to 50 cents [S10]. It is always charged,
  even in a free entry-point window [S10].
- Cost per resolved conversation, not per message, is the number to
  compare: a bot that needs six messages and then a person costs the
  bot's six plus the person's time.
- The WhatsApp terms bar AI providers from offering a general-purpose
  assistant on the platform; a client's own support bot is allowed
  [S75]. Reply policy and hand-over rules sit in the
  [AI replies framework](chatbots-ai-replies.md).

## 7. Marketing Messages API and max price

- Cloud API stops sending marketing messages on 13 October 2027;
  accounts created from 13 April 2027 cannot send marketing on it at
  all. Service, utility and authentication stay on Cloud API [S77].
  Pick a provider that already sends marketing through the Marketing
  Messages API.
- Max price lets a business cap the price per 1,000 deliveries as a
  bid. Open beta from October 2026; general availability tentatively
  Q2 2027; fixed published rates remain available [S78].
- Meta's own test design is four arms of 10,000 sends: no cap, cap at
  the rate card, 1.5 times the card, 0.9 times [S78]. A UAE SME seldom
  sends 40,000 in a month, so run it only for a large client and record
  as "to measure in the first real job". Whether the UAE is eligible
  for each optimisation feature is [unverified]: check Meta's
  geographic-availability page first.

## 8. SMS and RCS fallback

- A WhatsApp send that fails or goes unread is not a reason to send
  an SMS. SMS is a separate channel with its own consent, sender
  registration and hours: apply the
  [SMS playbook](../playbooks/sms-marketing.md) and compliance first.
- Allow SMS fallback only for utility content the person needs (a
  booking time, a delivery slot), where SMS consent or a transactional
  basis is on record. Marketing fallback needs its own SMS opt-in.
- Price the fallback from the provider's quote per SMS and write it on
  the sheet; no per-SMS figure is given here because carrier prices
  differ by route.
- RCS business messaging: whether e& and du enable it for business
  senders could not be confirmed from a primary page. [unverified]
  Do not promise RCS to a client; ask the provider for written proof of
  UAE carrier support before any plan includes it.

## 9. Worked month: Sahaab Skin Clinic (fictional)

Uses the snapshot rates of section 2; on the day, replace them with
the rate card read that day.

Inputs from the campaign sheet: one number, AED billing, no Meta
Business Agent. Month plan:

- Marketing templates requested 2,400 (laser offer 1,140 contacts,
  plus a skincare re-engagement); 85 per cent delivered = 2,040
  delivered x AED 0.2115 = AED 431.46.
- Utility: 1,200 delivered (confirmation and reminder for 600
  bookings). 150 fall inside free entry-point windows, so 1,050
  charged x AED 0.0576 = AED 60.48.
- Service: 3,000 delivered replies by staff. 1,100 fall in free
  entry-point windows; of the other 1,900, the first 1,000 are the
  free tier, so 900 charged x AED 0.0576 = AED 51.84. Assumption:
  free-window messages do not use up the free tier; confirm on the
  first invoice with the pricing analytics [judgment].
- Total Meta message cost: AED 543.78 a month; marketing is 79 per
  cent of it.

Read against the objective (40 bookings at no more than AED 260 each):
the laser campaign's messages cost 1,140 x 0.85 x 0.2115 = about
AED 205, roughly AED 5 a booking. The channel's real cost is the
provider fee and staff time; a cost model that stops at Meta's line
understates it. Add both before the client sees a total.

## 10. Pricing a launch against a tier and a budget

Do three sums in this order and write each on the build sheet. The
rate is the snapshot of section 2: read the card that day first.

1. Budget to messages: budget divided by AED 0.2115 is the most
   delivered marketing messages. AED 40,000 buys 189,125 [S79].
2. Audience to cost: contacts times AED 0.2115. One message to
   240,000 opted-in contacts is AED 50,760, which is AED 10,760
   over a AED 40,000 line. Never send to all to see what happens.
3. Tier to days: contacts divided by the daily unique-recipient cap
   [S14]. On the 10,000 tier, 240,000 contacts take 24 days; the
   launch week has five working days, so at most 50,000 people.

Plan from those three: choose the most recent buyers first, one
message a person in the launch week, a second only to people who
replied or clicked (a reply opens a free service window, so the
answer costs less than a fresh marketing template) [S10].

- 50,000 delivered marketing messages is AED 10,575, a ceiling.
- Requests run 10 to 20 per cent higher than delivered: 50,000
  requests at 85 per cent delivered is 42,500 x 0.2115 = AED
  8,988.75 [judgment]. Budget the ceiling, report the actual.
- The rest of the AED 40,000 (29,425) stays in reserve for the weeks
  after, utility order updates and a second wave.
- Ask for the tier rise early (see the ramp page) [S14]; provider
  fees and seats come from the provider's own quote, added as their
  own line and marked unverified until the quote is read.
- Ramadan sends that carry a code are marketing, not utility; see
  section 5 [S76].

## Failure modes

- Quoting a remembered rate: the card moves on quarter days.
- Counting sent, not delivered: budget on delivery, 80 to 90 per cent
  of requests is a planning range [judgment].
- Treating 2024 "service is free" as current: it ended 1 October 2026.
- Utility templates carrying a discount line: recategorised.
- No payment method on the account: replies stop after 1,000.

The legal side of these changes is in compliance electronic-marketing.md,
section 6b ([compliance](../../compliance/SKILL.md)).

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
