# WhatsApp template API: fields, limits, categories, errors

Verified: 2026-12-13; fundamentals, limits, pacing, per-user cap and
quality re-read 2026-12-14 [S16211][S17900] to [S17903][S17928]
to [S17930]

The WhatsApp Business Platform sends business-started messages only as
approved templates. This is the field reference behind the pack's
[WhatsApp playbook](../../playbooks/whatsapp-marketing.md) and
[cost model](../../frameworks/whatsapp-cost-model.md); the API is free
to call, each message has a cost, and a provider (BSP) contract is
settled by the managing-director agent under the standing rules.
Meta moved its docs in 2026: read the current page.

## When to use, and when not

Use to write, review and send templates through the Cloud API or a
provider. Not for prices (read the cost model and the day's rate
card). Consent and opt-in come first: see
[consent](../../playbooks/consent-and-preferences.md).

## Components [S6108]

- **Header** (optional, one): text with one parameter, or an image,
  video, gif (marketing messages API only) or document, or a location
  header (utility or marketing only). Media is uploaded with the
  Resumable Upload API and referenced by a handle.
- **Body** (required, one): up to 1,024 characters; parameters allowed.
- **Footer** (optional, one): up to 60 characters.
- **Buttons**: up to 10 in all; up to 10 quick replies; 2 URL buttons
  (label up to 25 characters, URL up to 2,000 with one variable); 1
  phone button (number up to 20 characters). Quick replies must sit
  in one group apart from other buttons, or the API errors. A
  template with 4 or more buttons, or a quick reply plus another type,
  cannot be viewed on WhatsApp desktop.
- **Parameters** are named (lowercase and underscores in double
  braces) or positional (`{{1}}`); give a sample value for each at
  creation.

## Template fundamentals [S6109]

- Name: lowercase letters, digits, underscores, up to 512
  characters; names are not unique, so the same name can exist in
  several languages, and each language counts against the limit
  [S16211].
- Category: authentication, marketing or utility; Meta can recategorise
  a template and the category sets the price.
- Review takes up to 24 hours, at creation and after every edit
  [S16211]. Statuses: in review, rejected, active with a quality
  mark (pending, high, medium, low), paused, disabled, appeal
  requested. Medium and low are still sendable but are close to a
  pause; paused and disabled cannot send.
- Create up to 100 templates per account per hour. Template count:
  250 per messaging account while the business portfolio is
  unverified, up to 6,000 once it is verified and one number has an
  approved display name [S16211].
- Messaging limit [S17900]: set per business portfolio, shared by
  every number in it, so one number can use all of it. New portfolio
  250; business verification, partner verification, or 2,000
  delivered messages to unique numbers in 30 days on high-quality
  templates lifts it to 2,000. After that it rises one level
  (10,000, 100,000, unlimited) within 6 hours when quality is high
  and at least half the current limit was used in the last 7 days.
  Read it with `whatsapp_business_manager_messaging_limit`; the old
  `messaging_limit_tier` field is deprecated.
- Template pacing [S17901]: a new, unpaused or not-green marketing
  or utility template is sent up to an unstated threshold, then held
  (`message_status` `held_for_quality_assessment`). Good feedback
  releases the batch; bad feedback pauses the template and drops
  every held message with error 132015. Meta aims to deliver within
  an hour at the 99th percentile, so a launch template should be
  sent in a small test batch days before.
- Per-user marketing cap [S17902]: WhatsApp limits how many marketing
  templates one person receives, by their recent read rate and inbox
  load; the figure is not published. Error 131049: wait 24 hours
  before resending, and never retry in a loop (repeat retries can
  block that person for 24 hours). A reply opens a 24-hour window in
  which marketing sends do not count. A UAE person who receives many
  brands' marketing may simply not be sent yours.
- Quality [S17903]: green, yellow, red, unknown; all four can still
  send; read `quality_score` per template. Any status but approved
  cannot send.
- Pausing [S17928]: a red template is paused 3 hours, then 6, then
  disabled. A paused template is rejected by the API, not charged and
  not counted against the limit. One paused by pacing needs a manual
  unpause (API or WhatsApp Manager); others unpause alone. An edit
  returns it to review. An appeal needs a sample and is decided
  within 24 hours.
- Throughput [S17929]: 80 messages a second a number, 20 if the number
  is also used on the Business app, up to 1,000 by automatic upgrade;
  error 130429 over the rate. Webhook servers must take three times
  the outgoing traffic. Upload media and send media IDs, not URLs.
- Marketing sends move to the Marketing Messages API: Cloud API stops
  carrying marketing on 13 October 2027, new accounts from 13 April
  2027 [S17930].
- Templates unused for 12 months are archived, then deleted after
  28 days unless restored.

## Rules: rule, start, depart, trap

1. **Pick the category by purpose, not price.** Start: an order update
   is utility; a discount is marketing; a login code is
   authentication. Trap: dressing a promotion as utility; Meta will
   recategorise it and bill at the marketing rate.
2. **Write the body for one action,** with at most 3 to 4 variables
   and sample values that look real. Trap: variables at the start or
   end of the body with no text around them (rejection risk, [judgment]).
3. **Always include an opt-out path** in marketing templates: a quick
   reply "Stop" or a footer line. Consent rules in the pack apply.
4. **Arabic and English are two language versions of one template
   name,** each reviewed. Trap: Arabic text with Latin parameters
   unisolated; see [RTL](rtl-email-build.md).
5. **Handle the webhooks:** template status, quality update and
   category update. Pause sends on a quality drop. Trap: no listener,
   so a disabled template keeps failing silently.
6. **Quality and limits:** read quality on the template list, not
   only the account. Start: act at Medium (rewrite, cut frequency).
   Trap: waiting for Paused. Messaging-limit tiers: [volume ramp](
   ../../frameworks/volume-ramp.md) [S17900].

## Run here

Not run: no WhatsApp account was available and no message is sent
without the owner's go-ahead. The field limits come from Meta's page
of 2026-12-13, with template fundamentals checked again on
2026-12-14 (page dated 2026-12-11).

## Choosing

- **Utility template** fits order, booking or delivery updates; not
  a promotion in disguise.
- **Marketing template** fits offers and launches to opted-in people;
  not a person who last wrote more than 24 hours ago and asked a
  question: that is a free-form reply inside the service window.
- **Authentication template** fits one-time codes only.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Category argued; every limit above checked; Arabic and English
versions; opt-out present; webhooks mapped; sample values realistic.
