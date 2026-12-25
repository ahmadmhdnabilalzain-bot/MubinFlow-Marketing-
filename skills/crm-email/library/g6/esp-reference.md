# Sending-service reference: what to read in each account

Verified: 2026-12-13

Mailchimp, Klaviyo, Brevo, Braze, MoEngage, SES, Postmark: each has
caps, API limits, webhooks and suppression rules that differ. The
pack already specs [Klaviyo and
Mailchimp](../../frameworks/platform-klaviyo-mailchimp.md)
and [Braze and MoEngage](../../frameworks/platform-braze-moengage.md). This file
is
the vendor-depth checklist: what a senior reads in the vendor's own
documentation before a build, and what this session could read.

## When to use, and when not

Use at account set-up and each migration. Not a price list: prices and
free-tier sizes change; read the vendor page on the day. Paid plans
"need the managing-director agent".

## The twelve fields to read for every platform

1. Sending limits per day and per second; throttling behaviour.
2. API rate limit and burst limit; the error code for a breach.
3. Webhook events offered, retry count and time, signing method.
4. Suppression rules: who owns the list, how to export, how to
   import yours, and whether a hard bounce is suppressed for good.
5. Unsubscribe: one-click headers set by default or by you [S6103].
6. Authentication: custom DKIM and return-path on your domain, key
   length (1024 bits or more) [S6100].
7. Dedicated IP: offered or not, cost, warm-up automatic or manual
   [S6117].
8. Tracking domain: branded or shared.
9. Template language and merge syntax; RTL support in the builder.
10. Data region and where the data sits.
11. Export of contacts, events and templates.
12. Support route and hours in the UAE week.

## What was read here

- **Amazon SES**: dedicated IP warm-up, 2 to 6 weeks, automatic for
  standard dedicated IPs, send first to the most active users [S6117].
  Sending quotas, account review and price: not read.
- **Gmail's receiving side** applies to all of them [S6100].
- Klaviyo, Mailchimp, Brevo, Braze, MoEngage, Postmark: vendor pages
  were either not readable by script (script-built pages) or not
  fetched in this session. Mark a field "not read" in the build sheet
  until you have read the vendor page.

## Rules: rule, start, depart, trap

1. **Fill the twelve fields in the build sheet** with the page and day.
   Trap: copying a figure from a blog.
2. **Test the webhook.** Start: send to a test address, confirm the
   event arrives once or twice, signed. Trap: assuming no duplicates.
3. **Test the export** before you depend on the tool.
4. **Mind free tiers.** Free tiers often cap contacts or sends and
   may carry the vendor's branding; check before promising a client
   a zero-cost start.

## Choosing

- **Ecommerce-first platform** (Klaviyo) fits a shop with a catalogue
  feed; not a services firm with a long sales cycle.
- **Small-business all-in-one** (Mailchimp, Brevo) fits a small
  list and simple flows; not complex event-driven journeys.
- **Cloud transactional API** (SES, Postmark) fits product mail and
  receipts; not a marketer who needs a drag-and-drop editor.
- **Enterprise engagement** (Braze, MoEngage) fits large apps with
  push and in-app; not a client under a few hundred thousand contacts.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Twelve fields filled or marked "not read"; webhook and export tested;
no price quoted from memory.
