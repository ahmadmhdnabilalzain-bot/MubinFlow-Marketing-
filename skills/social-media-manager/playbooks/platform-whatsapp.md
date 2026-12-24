# Playbook: WhatsApp Channels (and the WhatsApp Business Platform)

Both parts are advice only: not a service we sell. The client runs its
Channel; we send no campaign or bulk message and answer no client chats.

Verified: 2026-12-14

## Trigger

A client wants a one-way broadcast to opted-in followers (offers,
roast days, service tips) or runs customer service on WhatsApp.
Most UAE small businesses already take bookings there (Sahaab,
Daleel). Keep the two products apart.

## Channels

- Admins post text, images, video, stickers, links, audio and polls;
  followers react or vote and cannot message. [S76]
- Analytics cover 30-day growth, reach, top regions and reactions.
  [S76]
- Meta's Business Platform overview lists messaging, calling, group,
  account-management and marketing-message APIs and no Channel
  publishing endpoint. [S141] The one Channels API found is the Meta
  Content Library, which only reads updates from the last 30 days and
  is for approved researchers. [S142][S6] Post to a Channel from the
  app, released by the client.

## Inputs

`content-pillars`, `copy-deliverable`, `community-rules`,
`access-checklist` (business number and admin access).

## Steps (Channels)

1. Create the Channel from the business number; name it by benefit,
   not brand only. Done when the link is on bio and site.
2. Post one to three times a week [judgment]: a tip, a drop, a
   reminder. Done when scheduled by hand with a reminder.
3. Do not mix customer support into the Channel; use the business
   inbox.
4. Log posts.

## Business Platform rules that affect you

- Outside a 24-hour window from the customer's last message, only
  approved templates can be sent; opt-in is required. [S75]
- Pricing is per delivered message by category (marketing, utility,
  authentication) and country, since 1 July 2025. [S74] Meta's pricing
  page reflects updates effective 1 October 2026, and prices change
  only on 1 January, 1 April, 1 July or 1 October. [S149]
- Since 1 October 2026 each business phone number gets 1,000 free
  service (free-form, inside the 24-hour window) messages a month,
  billed at the country rate from the 1,001st; the allowance does not
  roll over. [S149] Read 14 Dec 2026 on the UAE card: service AED
  0.0576 a delivered message, utility 0.0576, marketing 0.2115,
  unchanged on 1 January 2027 [S16901][S16902]. Record the date read
  and keep the rate a symbol in the cost line. The developer page and
  the card agree that service is charged; the consumer site lags
  [S16900][S16903]. See
  [WhatsApp specs](../../platform-specs/organic/whatsapp.md).
- Utility messages sent inside an open service window were free from
  1 July 2025; Meta has resumed charging for them. Messages in a free
  entry window are not charged. [S149]
- Entry from a Click-to-WhatsApp ad opens a free window of up to
  7 days (not 72 hours; that is the consumer site's older figure).
  [S16900]
- The Business Solution Terms bar AI providers from using the platform
  to offer AI technology as the primary function, as Meta decides.
  [S150] A business's own assistant for its customers is not that.
  [judgment]
- Meta's own business agent is priced per million tokens on Meta's own
  page; read the UAE price on the day. [S149] With no payment method, service
  messages are delivered only within the free 1,000. [S149] The economics
  sit in the community manager's WhatsApp pricing framework.
- Rule of thumb: design replies to land inside the 24-hour window and
  inside the free allowance; send a template only when the window has
  closed [judgment].
Handling and handoffs are in [inbox and DMs](inbox-and-dms.md);
legal rules on marketing messages sit in the compliance pack.

## Failure modes

- Treating a Channel like a list you can message: followers cannot be
  pushed templates.
- Posting daily: people leave; test weekly first.

## Effort

One hour a week.

## Arabic and dialect: what the platform says (checked 2026-12-11)

- WhatsApp Business templates are written per language. Arabic is
  `ar`; regional codes such as `ar_AE` exist and are separate
  templates (Infobip and Telesign provider docs, 2026-12-11; Meta's
  own list not read; check it before submitting).
- Meta advice on dialect in templates: not found.

Arabic register and dialect: see
[arabic register](../frameworks/arabic-register.md).

## Advanced method: the window and allowance plan

For a client with a service inbox, count conversations a month and
average messages per conversation. Design the flow so a reply lands
inside the 24-hour window and the free allowance [S149]; list which
flows need a template (reminders, follow-ups after the window) and
price only those, with the rate kept as a symbol and dated. A flow
that cannot land inside the window is redesigned or dropped, not
funded by default.

## Traps

- Mixing support into a Channel: followers cannot message and the
  thread is public.
- Promising posting to a Channel from a tool; there is no publishing
  endpoint in the Business Platform [S141].
- A rate printed in a quote that changes on the next quarter day [S149].
- Using an AI assistant that breaches the AI provider terms [S150].
- Sending marketing templates to people who never opted in [S75].

## Choosing

- One-way tips and drops to opted-in followers: a Channel. Not the
  Business Platform.
- Bookings and service questions: the Business Platform and inbox.
  Not a Channel.
- Reminders after the window: an approved utility template, priced on
  the day. Not free text.
- A client with under 1,000 service messages a month: the free
  allowance covers it. Not a paid plan.
