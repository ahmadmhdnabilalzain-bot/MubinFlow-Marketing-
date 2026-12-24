# Tools the role operates

Verified: 2026-12-06. Vendor limits change; re-read the pages in
[sources](sources.md) before committing a design to a limit.

## HubSpot

- Use: CRM, lifecycle, scoring, workflows, marketing email, forms.
- Settings that matter: lifecycle stage and lead status properties
  (stages move forward only unless cleared); fit and engagement scores
  with caps and decay [S31]; workflow enrolment once by default unless
  re-enrolment is set; subscription types, with consent status
  "not specified" blocking sends under privacy settings
  [S63].
- API: private apps are limited by burst per 10 seconds and a daily
  cap that depends on tier; over-limit calls return 429 [S28]. Batch
  endpoints cut call counts. Contact creation, upsert, associations and
  marketing email stats are available; sales and transactional email
  are not served by the marketing email API [S68].
- Pitfalls: scoring rules edited without back-testing; duplicate
  companies by domain; forms not writing first-touch fields.

## Zoho CRM

- Use: CRM for smaller teams, strong customisation, local data centre.
- Settings: modules Leads, Contacts, Accounts, Deals; scoring rules
  scored from -100 to 100 per rule [S52]. Use pipeline stages and
  tasks for process; confirm Blueprint availability by edition first.
- API: credit-based daily limits by edition, one credit for most calls
  and one per ten records written [S32]. Use the API domain that matches
  the account's data centre; a UAE data centre exists [S33].
- Pitfalls: mixed data-centre domains cause auth errors; lead
  conversion costs more credits.

## Mailchimp

- Use: newsletters and simple automations for small lists.
- API: ten simultaneous connections per user; excess returns 429 [S29].
  Use batch calls and a queue. The API accepts a `pending` status for
  a member [S73]; for an audience with double opt-in, add contacts as
  pending, not subscribed [judgment].
- Pitfalls: tags and segments confused; audience-based pricing makes
  duplicates costly.

## Klaviyo (store email platform)

- Use: e-commerce flows keyed on store events.
- API: rate tiers per account with 429 on excess [S61]; bulk subscribe up to
  1,000 profiles per request [S62]; events with test or example addresses are
  dropped; backfilled events do not trigger flows [S72].
- Pitfalls: importing without consent timestamps; flows firing on
  historical imports.

## Braze and MoEngage (enterprise engagement platforms)

- Use: journeys across email, push, SMS, WhatsApp and in-app for clients
  with an app, event data and a platform owner. Neither lists a UAE data
  centre [S107][S108]; set-up spec in
  [Braze and MoEngage](frameworks/platform-braze-moengage.md).
- Limits: Braze 75 objects a request and a burst of 3,000 requests per
  three seconds on data-point pricing [S106]; MoEngage 10,000 user
  updates and 30,000 events a minute per workspace [S109].
- Pitfall: MoEngage email is single opt-in by default [S110].

## Klaviyo and Mailchimp set-up detail

See [platform set-up](frameworks/platform-klaviyo-mailchimp.md): consent
columns, re-entry, past profiles, sending subdomain, plan limits.

## DM automation tools

ManyChat, Chatfuel, Respond.io and Meta Business Suite handle comment
and keyword triggers. Their help pages were not readable on 2026-12-10;
limits are [unverified]. The agent has no DM tool and writes a spec
([DM funnels](playbooks/dm-funnels.md)).

## Shopify Email and Flow

- Use: light email for very small stores; Flow for store-side
  automations [S64]. Switch to a flow-capable platform once
  basket and post-purchase flows matter.

## WhatsApp providers

- Role: a Business Solution Provider or direct Cloud API connects the
  number, templates, inbox and webhooks. Examples include Twilio,
  360dialog, WATI and Respond.io, each with its own inbox, automation
  and price [S65][S69][S70][S71].
- Check: support for the Marketing Messages API, template management by
  API, webhook for status and quality updates, shared inbox, CRM
  connector, billing in AED [S10][S17].
- Pitfalls: provider mark-ups on top of Meta fees; locked-in numbers;
  no export of conversation history.

## SMS gateway

- Use: sender ID registration, scheduling, delivery reports, opt-out
  keywords. Check Asia/Dubai time zone and quiet-hour enforcement
  [S20]. Provider documents say alphanumeric sender IDs must be
  registered before use [S66].

## Checkers

- Google Postmaster Tools: spam rate, authentication and
  delivery errors for Gmail traffic, with up to 24 hours lag [S9];
  the domain and IP reputation dashboards are being retired.
- Seed and inbox-placement testers (mail-tester, GlockApps): use for
  pre-send placement and header checks; treat scores as indicative.
- DMARC report processors: read aggregate reports; see
  [deliverability](playbooks/deliverability.md).
- Link and render testers: Litmus-type previews; caniemail for feature
  support [S40][S41].

## Choosing between them

Under 5,000 contacts and no sales team: Mailchimp or the store platform.
Sales team and deals: HubSpot or Zoho, with the store platform for
flows. Store with repeat purchase: Klaviyo or equivalent flow engine.
Choose the tool the client will keep using after the engagement.

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a visitor does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: twelve looks a task at the client's pages and six at a rival's
  own website, a failed look counted; 45 seconds a look; up to four
  pictures. Only the client's own site, a link given at intake, and a
  rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at
  no rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.

## message_send (the agency's own tool)

- Do not use it for a client: the agency sells no email or WhatsApp
  campaign (4uf). No marketing send, one-off or in a flow.
- Order service mail only, through the agency's own order flow.

## Shared packs

For push, in-app messages, deep links and retention, read
[app-marketing](../app-marketing/SKILL.md).
