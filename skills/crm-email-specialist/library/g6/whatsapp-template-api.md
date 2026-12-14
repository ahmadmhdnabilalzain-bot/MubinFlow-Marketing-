# WhatsApp template API: fields, limits, categories, errors

Verified: 2026-12-13; fundamentals re-read 2026-12-14 [S16211]

The WhatsApp Business Platform sends business-started messages only as
approved templates. This is the field reference behind the pack's
[WhatsApp playbook](../../playbooks/whatsapp-marketing.md) and
[cost model](../../frameworks/whatsapp-cost-model.md); the API is free
to call, each message has a cost, and a provider (BSP) contract "needs
the owner". Meta moved its docs in 2026: read the current page.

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
- Three other limits sit beside it and were not read in depth:
  messaging limits, template pacing and a per-user cap on marketing
  templates [S16211][unverified]. A UAE person who receives many
  brands' marketing may simply not be sent yours.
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
   ../../frameworks/volume-ramp.md) [judgment].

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
