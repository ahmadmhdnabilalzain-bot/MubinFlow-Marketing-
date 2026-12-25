# Customer service norms

Verified: 2026-12-14. Read when setting service levels, WhatsApp
support or return handling for a store. The client's own staff answer
its WhatsApp chats; our agency does not. Our ads service answers
comments and DMs on Meta channels only, from the client's reply
sheet, within 15 minutes.

## Norms

- Shoppers in the UAE expect service on WhatsApp, in Arabic and
  English, often in the evening. [judgment]
- Targets (judgment, adjust to team size): first reply within 15
  minutes in business hours and within 2 hours outside; resolution
  within one business day for delivery questions and three for
  returns; a handover to the client's own staff whenever the shopper
  asks. [judgment]
- Publish hours and the channel list on the contact page, in the
  order confirmation and in the footer.

## WhatsApp costs and rules

- Meta charges per delivered message from the business, by category
  (marketing, utility, authentication, service) and market; it does not
  charge for messages from users to a business. Per-message billing
  began on 1 July 2025. Rates change on a schedule Meta sets (a
  quarter's first day at the latest read), so the card read on the day
  of quoting is the only source. [S13]
- Non-template replies are allowed only inside the 24-hour customer
  service window that opens with each user message; outside it, use an
  approved template. [S13]
- Service messages were free until 30 September 2026. Meta resumed
  charging for them on 1 October 2026 and gives each business phone
  number 1,000 free service messages a month, charged from the 1,001st;
  the allowance does not roll over. Without a payment method on the
  account, messages past the free tier are not delivered. [S13]
  Read 14 Dec 2026: the developer page and the AED card agree on the
  charge. UAE rates, AED per delivered message: marketing 0.2115,
  utility 0.0576, service 0.0576, unchanged on 1 January 2027
  [S16900][S16901][S16902]. The consumer site (free service, 72 hours)
  lags [S16903]. Keep R_msg as the symbol in a quote, with the date.
- Cost model: messages sent x R_msg for the category, by market, read
  from the rate card on the day. Quote a client a range tied to the
  card's read date, never a single remembered figure. [judgment]
- Ads that click to WhatsApp open a free entry point window, up to 7
  days, in which marketing, utility, authentication and service
  messages are not charged; reply within the service window to open it.
  [S13]
- Always get opt-in consent for promotional messages. See
  [compliance](../compliance/SKILL.md).

## Re-read 2026-12-14 [S14462]

Meta's pricing page now states the position without the earlier
conflict. Charges are per delivered message from the business by
category and market; there are now five categories (marketing,
utility, authentication, service and, from 1 July 2026, Meta Business
Agent). Service messages are charged again from 1 October 2026, after
the first 1,000 per business phone number each month, which reset and do
not roll over. The free entry point window opens when a person messages
from an ad that clicks to WhatsApp: marketing, utility, authentication
and service messages are free in it, Meta Business Agent messages stay
charged. The page also lists rate updates effective 1 January 2027, and
47 markets on the rate card. The UAE row did not change [S16902]; read
the card on the day before quoting.

## Playbook for the first line

1. Greet with the shopper's name and the order number if known.
2. Look the order up before asking questions.
3. Offer one fix, not three. Escalate refunds above a stated limit to
   the owner.
4. Close the loop: confirm resolution and ask for a rating.
5. Done when the ticket has a reason code and a resolution time.

## Reason codes to track

Where is my order, wrong or missing item, damaged, quality, return,
refund status, payment failed, address change. Review the top three
monthly: they are the fixes for the product, site and carrier.

## Handover and automation

- Automation answers order status, delivery windows and policy
  questions; the client's own staff take complaints, damage and
  anything emotional.
- Do not use a bot to refuse a legal return right ([delivery and
  returns](delivery-returns.md)).
- Keep an after-hours auto-reply stating when the team returns.

## Failure modes

- Messages from the shopper left unread over the weekend and the
  holidays; staff the Eid days.
- Mixing marketing sends into the support thread, which draws
  opt-outs.
- Giving refunds by hand without logging them.

## Rimal Roastery example

Omar's team gets 40 messages a day (invented for this example).
Reasons: 38 per cent order status, 21 per cent late delivery, 14 per
cent COD confirmation. Fix: send an
automatic dispatch message with the tracking link and a COD
confirmation request before dispatch.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Template map.** List each flow's messages as utility or marketing
   templates; a template with promotional content is billed as
   marketing even when sent after an order [judgment; Meta decides
   the category].
2. **Cost per resolved ticket.** Messages per ticket x R_msg plus
   staff minutes; compare with the cost of a call back.
3. **Service-window discipline.** The client's staff reply inside the 24
   hours; after it, a template is needed, and each template may be
   charged.
4. **Intent routing.** Classify first messages by reason code; send
   status questions to automation and escalations to staff.

## Choosing
- Under 1,000 service messages a month per number: no service
  charges; plan only template costs.
- Ad-driven enquiries: click-to-WhatsApp promotions; replies inside the free
  entry point window avoid charges.
- Large store: a bot for status and policy, the client's staff for
  complaints;
  not a bot for refusing returns.

## Traps
- Quoting a per-message rate from a blog; read the rate card.
- Sending marketing through a utility template to save cost.
- Having no payment method on the account; messages past the free tier
  are not delivered.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S13]
[S14462].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
