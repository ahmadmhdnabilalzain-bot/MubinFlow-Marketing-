# Privacy and trust in the interface

Use when designing a consent banner, a form that collects personal
data, a checkout, a privacy page or any screen where a visitor gives
data or money. The tag and data-layer mechanics are in
[consent and the data layer](consent-and-data-layer.md); the law is in
the [compliance](../../compliance/SKILL.md) pack (its cookies,
data-protection and consumer-protection files). This file is the
design side. It never states that a site "is compliant".

Verified: 2026-12-10

## What the law gives the designer to work with

- The UAE federal personal data law (Federal Decree-Law 45 of 2021)
  sets the base: processing personal data needs the owner's consent
  unless an exception applies. [S208] The compliance pack reads it as
  no cookie rule by name but consent for analytics and advertising
  identifiers, and shows the DIFC rule as the nearest written
  standard for banners. Build to the stricter standard. [judgment]
- Consumer protection law (Federal Law 15 of 2020) governs price and
  offer display; see the compliance pack's consumer-protection file.
- The executive regulations were unpublished at last check; recheck.

## Design a consent banner, in order

1. **Decide the categories with the client** (necessary, analytics,
   advertising, embedded media). Done when each tag in the container
   has a category.
2. **Make rejecting as easy as accepting:** two buttons of equal size,
   weight and colour on the first layer: "Accept all", "Reject all".
   Colour-neutral buttons; no pre-ticked boxes. [judgment, matching
   the compliance pack's DIFC reading]
3. **Say what and why in two lines** in plain English and Arabic; link
   to the privacy page and to the choices.
4. **Place it so it does not break the page.** On phones, a bottom
   sheet of at most 40% of the viewport that never covers the focused
   control (2.4.11); focus moves to it, `Esc` closes to "reject".
   [S10][judgment]
5. **Store and replay the choice** and give a footer link to change it
   on every page.
6. **Match language and direction:** the banner follows page `dir`.
7. **Test with reject:** open storage after rejecting and see that
   no analytics or advertising cookie exists. Done when the
   `qa-report` shows it.

## Data-capture flows

- Collect the minimum: each field earns its place. Phone and name for
  a booking; do not ask date of birth for a quote. [judgment]
- Say why next to the field that asks for sensitive data, and state
  who will contact the visitor, how, and how to stop it.
- Consent to marketing is its own unticked box, separate from the
  booking; do not bundle. Keep the time and wording stored with the
  lead (see [forms to CRM](../playbooks/forms-crm-whatsapp.md)).
- Health, finance and ID data: stop and ask the account-manager;
  special rules apply.
- Children: a form that might collect minors' data needs the
  compliance owner before design.
- Name the processor and the country where data is stored in the
  privacy page only from facts the client confirms; do not invent a
  data-residency position.

## Checkout and offer transparency

- Show the final payable amount, with VAT and delivery, before the
  last step; no fee appears for the first time at payment. See
  [Gulf commerce](gulf-commerce.md).
- Prices in AED; "excl. VAT" shown for business buyers.
- Countdowns must be true; no "only 2 left" unless stock is that low;
  no pre-selected add-ons; one-click cancel as easy as sign-up.
- Cash on delivery, return and delivery terms in plain words near the
  button, not only in the footer.
- Trust signals only if true and current: licence number the client
  holds, real review counts, payment marks that are active. Healthcare
  claims need the regulator's approval first; see the compliance pack.

## Patterns to refuse (dark patterns)

Hidden "reject", pre-ticked boxes, confirm-shaming ("No, I hate
saving money"), disguised ads, fake urgency, forced account creation
before price, cancel flows harder than sign-up. Refuse even when the
client asks; escalate to the account-manager. [judgment]

## How this agent gets the result

- It designs the banner text and layout as a spec; a person with the
  consent tool (the client's chosen platform) configures it.
- It tests on staging with Tag Assistant and a browser's storage panel.
- It does not decide legal basis or write the privacy policy; the
  client's counsel and the compliance owner do.

## Failure modes

- Banner closes without storing a choice; tags run denied or run all.
- "Reject" hidden behind a "Manage" layer.
- Consent bundled into the terms.
- Banner copy only in English on an Arabic page.
- Price inclusive in the ad, exclusive at checkout.

## Worked example: Sahaab Skin Clinic

Banner: "Accept all" and "Reject all" side by side, Arabic first on the
Arabic page, with the footer link "Cookie choices". The enquiry form
asks name, mobile and treatment; marketing messages are a separate
unticked box; the page makes no outcome claim and shows no
before-and-after images until the regulator's approval is on file.
