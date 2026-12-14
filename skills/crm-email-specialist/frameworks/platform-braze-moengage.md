# Framework: Braze and MoEngage set-up, as a person's spec

Verified: 2026-12-10; MoEngage delivery controls re-read
2026-12-14 [S17904] to [S17907], [S17933]. Both are enterprise
customer-engagement platforms sold through a sales team and an
onboarding manager; they suit a UAE
retailer, bank or telecom with an app and a data team, not a client
with 2,000 contacts. Re-read the cited page before writing a spec.
Push, in-app messages and app retention are in the
[app-marketing](../../app-marketing/SKILL.md) pack; this file covers
the owned-channel set-up this role specifies. No connector exists: a
person builds from the agent's spec
([build hand-off](../playbooks/platform-build-handoff.md)).

## 1. When to recommend either

Recommend only when all hold [judgment]: an app or site with event
data streaming in; at least four channels in use; a person to own the
platform full time; budget for the licence and a partner. Otherwise
use [Klaviyo or Mailchimp](platform-klaviyo-mailchimp.md) or the CRMs
in [CRM platforms](crm-platforms-uae.md).

## 2. Data residency: the first question

- Braze lists no UAE cluster [S107]. The cluster is fixed by the
  account; the onboarding manager says which one and where it is
  [S107]; get that answer in writing.
- MoEngage lists no UAE data centre [S108]. Data captured in a
  workspace cannot be moved to another data centre, so the choice is
  made at sign-up, in writing [S108]. Every API call must use the host
  of the account's data centre [S108].
- So a client whose contract demands UAE-hosted data cannot have either. Say so
  in writing before any trial starts, and leave the claim out and ask the client
  for their lawyer's written answer ([compliance](../../compliance/SKILL.md)
  data-protection file).

## 3. Braze spec

Identity and data
- One workspace per brand and environment (test, live). Identity: an
  external id from the client's system, with email and phone as
  attributes; decide the merge rule before the first import.
- Data points drive the price on new contracts, so every event and
  attribute has a reason: list them on the spec.
- API: a burst limit of 3,000 requests per three seconds on data-point
  pricing; at most 75 objects per request across attributes, events
  and purchases; hourly shared limits on messaging endpoints; counts
  reset on the clock hour, not rolling [S106]. Batch writes and queue
  retries.

Journeys and sending
- Orchestration is in Canvas: entry rules, steps, exits and a priority
  between journeys. Build from the `lifecycle-map`; one Canvas per flow
  with its exit conditions.
- Control pressure with three tools: frequency capping, quiet hours
  and message prioritisation, and the segment filters "Last Received
  Email / SMS / Push / Any Message", which keep a person out of a
  generic campaign that other segments just reached [S105].
- Order of work: Braze applies the rate limit first, then the
  frequency cap [S105][S16208], and does not backfill: a limit of 500
  with 200 capped sends 300. Raise the limit to cover the capped
  share.
- Re-eligibility is off by default, so a person enters a campaign or
  Canvas once [S16209]. Turn it on with a window (campaign up to 720
  days). Campaign windows start at receipt, Canvas windows at entry;
  both count in seconds (a day 86,400, a month 2,592,000), not
  calendar days. A shared email or phone can mark a second profile
  as received. A zero window lets a person re-enter at once: set the
  Canvas duration for a one-time welcome.
- Do not expect a cap to protect a person from a badly sized send.
- Limit send volume sets a maximum audience; aborted messages count
  against it, so a send can go out smaller [S105].
- Delivery-speed limit: messages per minute. A send estimated to run
  past about 20 hours gets a warning, about 40 hours is blocked, and a
  message delayed 72 hours or more is aborted [S105]. Size the rate
  to the audience: 75,000 messages at 10,000 a minute take eight
  minutes [S105].
- Control groups and A/B tests are not rate-limited the same way,
  which biases timing; use conversion windows to correct it [S105].
- WhatsApp is a Braze channel set up with Meta's embedded signup from
  Partner Integrations; whether it is on the client's package is
  the account manager's answer [S17933]. It needs a Meta business
  account, a WhatsApp account and a number that meets Cloud API
  rules. The spec states the number and the template review. Price it
  with the [WhatsApp cost model](whatsapp-cost-model.md).

## 4. MoEngage spec

Identity and data
- Pick the data centre first (section 2). A workspace per brand.
  Attributes for the WhatsApp number and the opt-in status are set in
  channel settings; the number format must be E.164 (+971 for a UAE
  number, no spaces) so the provider accepts it [S111].
- API limits per workspace [S109]: track user 10,000 user updates a
  minute; track event 30,000 events a minute; bulk import 60,000 users
  and 60,000 events a minute; file-import trigger once every five
  minutes per schedule. Over-limit calls return 429 [S109]. Plan a
  first load of 200,000 profiles as a file import, not API calls
  (200,000 / 10,000 = 20 minutes by API at the full limit).

Consent: the trap
- Email is single opt-in by default: a profile created in the dashboard
  is treated as eligible to receive email [S110]. An import of a
  marketplace export is therefore sendable on day one. The spec turns
  on double opt-in or adds a consent attribute and makes every
  campaign and flow filter on it. Done when a test profile with no
  consent attribute is excluded from a live test send.
- Subscription categories separate marketing from service mail; map
  each flow to one.

Pressure and flows
- Frequency caps [S17904]: set in Settings, Channels, Delivery
  controls, per channel or across all outbound channels ("four in
  six days", first come first served). Add rules by delivery type
  or by tag; tag rules depend on the plan. A change reaches upcoming
  campaigns only, not ones already built. Push is capped per
  platform (Android, iOS, web), not per device, so three Android
  phones can each get one under a cap of one a day. In-app and
  on-site caps run per session, hour or day; at most 10 in-app
  rules, 3 of them by tag, joined by AND.
- Flows ignore both caps and quiet hours unless you switch them on:
  every flow starts with Ignore FC and Ignore DND on [S17905]. The
  spec lists, for each flow, both switches and whether its sends
  count towards the cap for other campaigns. Done when a test
  profile at its cap is held back by the flow.
- A blocked message in a flow either moves the person on or removes
  them; moving on is the default [S17905]. For onboarding choose to
  keep them in; for a promotion let them move on.
- Order of checks: quiet hours first, then the cap, then minimum
  delay; event-triggered campaigns run quiet hours, campaign delay,
  cap, global delay [S17906]. Message queuing retries a blocked push
  until the queue time ends (early access, push only, asked for
  through the account manager) [S17906]. A flash sale turns it off.
- A flow holds a person 15 minutes at any stage that applies a cap or
  quiet hours, to learn whether the message went; a DND hold lasts
  until the window ends plus 15 minutes [S17905]. Count it in the
  flow's timing.
- Throttle one-time and periodic sends in requests a minute, within
  the minimum and maximum shown per channel [S17907]; push tops out
  at 500,000 a minute.
- SMS frequency-cap windows can be set up to seven days only [S112].
  A rule such as "no more than 2 promotional SMS in 30 days" cannot be
  one cap; build it from a segment filter on last-sent date or a
  counter attribute [judgment].
- WhatsApp needs a provider (BSP or WSP) set up in channel settings
  before any campaign [S111]; two-way conversations route to a chatbot
  or live agent.

## 5. Spec shape for either platform

Each line: object, setting, value, why, evidence to return, done-when.
Group by: account and identity; data in; consent; sending identity;
journeys (entry, exits, caps, priority); testing; go-live; monitoring.
Attach the `lifecycle-map` row for every flow.

## Choosing

- App and web events, four or more channels, a full-time owner: Braze
  or MoEngage, after the residency answer. Not
  [Klaviyo or Mailchimp](platform-klaviyo-mailchimp.md) for that
  scale of app events.
- Needs data held in a UAE data centre: neither; say so first.
- Choose Braze when the team wants Canvas journeys and a documented
  rate-limit then cap order [S105]; choose MoEngage when caps by tag
  across push, in-app and on-site, and per-flow switches matter more
  [S17904][S17905] [judgment].
- A retailer with one email list and a shop: not these; see section 1.

## Worked example: Daleel, if it ever outgrew Mailchimp

Not a recommendation: Daleel has 1,450-dirham contracts and one
dispatcher; section 1 fails on every count. The honest answer in the
proposal is "stay on Mailchimp or move to Zoho CRM", with the reason
and the review date.

## Failure modes

- Choosing the platform before asking about residency.
- Letting a single-opt-in default turn an import into a send list.
- Using frequency capping where the real fault is send size.
- Expecting a 30-day SMS cap in a tool limited to seven days.
- Trusting a flow to obey the channel cap: it does not until the
  Ignore FC switch is turned off.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
