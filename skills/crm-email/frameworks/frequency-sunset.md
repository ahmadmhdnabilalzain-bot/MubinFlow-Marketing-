# Framework: frequency, fatigue and the sunset policy

Verified: 2026-12-14. Use to cap sends and to retire inactive
contacts. Numbers are [judgment] unless tagged. Vendor settings were
read from the vendor's own help pages on the date above [S12100 to S12102,
S12104 to S12106].

## Frequency caps

- Marketing email: no more than 3 a week for engaged, 1 a week for
  low-engagement; flows count towards the cap.
- WhatsApp marketing: 1 to 2 a week at most; the platform also applies
  an unpublished per-user cap [S15].
- SMS marketing: 2 a month.
- Priority: transactional ignores caps; service recovery next; then
  sales; then promotion.

Where the cap lives (check each on the client's platform):
- Klaviyo: Smart Sending skips a profile who got a marketing message
  inside a window. Defaults: email 16 hours, SMS 24 hours, push 24
  hours, each channel on its own clock. It is a per-message switch: a
  message with it off goes out regardless. A changed window does not
  shorten countdowns already running. Skipped messages are not
  rescheduled, and transactional messages are never skipped nor start
  a window [S12104]. It is a collision guard, not a weekly cap: 16
  hours still allows a daily send.
- HubSpot: no frequency cap was read. Its own rule is graymail
  suppression: the email setting "Don't send to unengaged contacts" is
  on by default and can be switched off per email. A contact counts as
  unengaged if they never engaged and skipped the last 11 marketing
  emails, or engaged once but skipped the last 16; engagement is an
  open or click, counted in the "Sends since last engagement"
  property. Turning it off by default for new emails needs a
  Marketing Hub Starter, Professional or Enterprise subscription. To
  email excluded contacts, clone the email, switch it off and send the
  clone to a segment of them [S12125]. Opens count, so Apple's
  automatic opens can hold a dead contact in; add a click-based
  segment as a second guard [judgment].
- Braze (read 2026-12-14 [S16208]): Settings > Frequency Capping
  Rules, on by default for new campaigns. A rule names a channel
  (or any channel), a tag or a prioritisation category, a count and
  a window of minutes, days or weeks, up to 30 days; up to 15 rules
  per workspace, each allowing up to 100 messages; rules are joined
  by AND, so "1 push a day and 3 a week" works. It counts dispatches,
  not variants or devices, and a multichannel dispatch counts once
  per rule. Windows of a day or more run on the user's calendar day
  in their time zone, so 11 pm and 12:05 am are two days. In-app
  messages, Content Cards and Banners are not capped. Checked before
  quiet hours: a user already at cap is skipped, not held. A capped
  Message step still lets the user move on, so a flow does not stall
  but loses the message. API or transactional sends use
  `override_frequency_capping`; transactional campaigns are never
  capped. Aborted messages do not count. Trap: tag caps look at only
  the 500 latest tagged messages per tag.
- A hand-kept cap: a suppression segment "received marketing in the
  last 3 days", excluded from every promotion, works on any platform.

## Flow spacing: the vendor's own starting delays

Klaviyo publishes a recommended delay table for its own prebuilt
flows [S12100]. Use it as the starting point, then test:

| Flow | Delay before each message |
| --- | --- |
| Welcome | immediately, then 4 days |
| Abandoned cart | 4 hours, then 1 day |
| Browse abandonment | 2 hours |
| Post purchase | immediately, 3 days, 1 week |
| Win back | 2 months, then 3 months |
| Anniversary | 1 year |
| Sunset | 1 day, 1 week, 2 weeks |

Test a delay by a random-sample split (50 per cent) with identical
emails on both paths, then compare conversion, not opens [S12100].
Depart: a replenishment product with a known cycle (coffee, 14 days)
sets the delay from the cycle, not from the table.

## Fatigue signals

Unsubscribe rate above 0.5 per cent a send; complaint above 0.1 per
cent; click rate falling for three sends; WhatsApp blocks rising.
Response: cut frequency for the segment before changing content.
Gmail's published line is a user-reported spam rate under 0.30 per cent
in Postmaster Tools, with 0.10 per cent as the aim [S1]; Gmail may not
pass every complaint back to the platform, so the platform's own
complaint count under-reads [S12105]. The bulk-sender rules are in
[bulk-sender-thresholds](../library/g6/bulk-sender-thresholds.md).

## Sunset policy

1. Define engagement as click, purchase, reply, booking or site visit,
   not opens (see [metrics](metrics-after-mpp.md)).
2. Review point: no engagement in 90 days is a common review trigger,
   with the window set by the business [S30]. Purchases and web
   activity count [S30].
3. Re-engagement: a short series (2 to 3 messages) not one email [S30].
4. If no engagement after the series, or after about 12 months, put the
   contact on hold, send one reconfirmation, then stop marketing [S30].
   Keep service messages.
5. Annual list ritual: report the sunset count to the client.

### The vendor's own definitions (Klaviyo, read 2026-12-14)

- Unengaged segment: can receive email, received at least 5 emails
  over all time, 0 opens and 0 clicks in the last 90 days. Add the
  filter "Apple Privacy Open is false" on the open condition, or an
  Apple privacy prefetch keeps a dead contact out of the segment
  [S12101]. Klaviyo's own note: sending to people unengaged for 3 to
  6 months can put mail in the spam folder at Gmail, Yahoo and Outlook.
- Sunset segment (prebuilt "Sunset (Email)"): can receive email,
  created at least 180 days ago, received at least 5 in the last 72
  weeks, and 0 opens, clicks, active-on-site, viewed product, checkout
  started and placed order over all time [S12102].
- Sunset flow: trigger "added to segment"; profile filters "opened
  email 0 times since starting this flow" and "clicked email 0 times
  since starting this flow" so anyone who reacts leaves the path; 1 to
  3 emails (never more); then a grace delay of 3 days for a daily
  sender, 7 to 10 days for a weekly one; then suppress those who did
  not react. Suppression stops email only; SMS and push stay [S12102].
  Re-read 2026-12-14, page updated 2026-10-29 [S16207]: the same
  numbers hold. Two operating details: people already in the segment
  do not enter by themselves (use Add past profiles, at the
  beginning); and Suppress current members acts only on today's
  members, so repeat it before each campaign or call the API. A flow
  cannot suppress as an action; it sets Unengaged = True and a
  person suppresses that segment.
- Klaviyo's suppression recommendation is stricter: created at least
  365 days ago and no suppression added in the last 90 days [S12102].
- Bot clicks: security software and inbox providers click links
  before a human does, so a click can be a machine. Klaviyo records
  a "Bot Click" property on Clicked Email (from 1 January 2022); add
  "Bot Click is false" to every engagement condition, or a robot keeps
  a dead profile alive [S12106].

Starting point: the 90-day unengaged segment out of every promotion;
the sunset segment into a 3-email flow; suppress after the grace
delay. Depart: seasonal lists (gifting, Eid, Ramadan) use 12 months;
a B2B list with a 9-month sales cycle uses 12 months and counts
replies and meeting bookings as engagement.

## Why the client accepts it

Fewer sends to unengaged contacts raise spam-rate headroom and
inbox placement; revenue loss from them is near zero because they were
not buying. Show the last 12 months of revenue from the cut group.
Billing is a second reason: Klaviyo counts active email profiles
towards the plan, and suppressed profiles stop counting [S12102]; the
saving is the client's to see in the invoice.

## Choosing

- Daily e-commerce sender, 40,000 contacts, spam rate climbing: the
  90-day unengaged segment out of promotions, then the sunset flow.
  Not a blanket frequency cut: it also slows the buyers.
- Monthly B2B newsletter, long sales cycle: a 12-month window that
  counts replies and meetings. Not 90 days: it retires prospects
  mid-cycle.
- Seasonal gifting or Eid brand: a 12-month window and one
  re-engagement before the season. Not 90 days: it cuts the buyers
  who return once a year.
- Clinic recall list (annual visits): sunset on last visit date, not
  email silence. Opens say nothing about a yearly service.
- Small list under 2,000 on a free plan: a hand-kept suppression
  segment reviewed quarterly. A flow costs build time it cannot repay.
- Client insists on keeping everyone: keep them, send only a monthly
  digest. Full cadence to dead contacts drags the whole domain.

Near alternatives: a "win-back" flow (2 and 3 months after last order)
is for lapsed buyers, who still have value; a sunset flow is for
people who never engaged. Do not run one on the other's audience.

## Quality gate

- The engagement definition is written and signed by the client.
- Apple privacy opens and bot clicks are excluded from it.
- The sunset flow has at most 3 emails and a named suppression step.
- The cut group's last 12 months of revenue is shown to the client.
- A seasonal or cycle exception is written where the business has one.

## Failure modes

- Treating Apple-only openers as engaged and keeping dead contacts.
- Treating bot clicks as engagement for the same reason.
- Sunset cutting seasonal buyers (gifting before Eid): use a 12-month
  window for seasonal lists.
- A sunset flow with a fourth or fifth email: it becomes the thing it
  was built to stop [S12102].
- Suppressing at the platform but leaving the contact in the CRM that
  feeds the next import: the import re-adds them. Sync the suppression
  both ways.
- Running the sunset on SMS or WhatsApp with the email rule: consent
  and thresholds are per channel.
