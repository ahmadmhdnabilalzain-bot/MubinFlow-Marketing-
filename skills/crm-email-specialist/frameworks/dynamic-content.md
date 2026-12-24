# Framework: dynamic content

Verified: 2026-12-14. Use when one email or WhatsApp template must
show different blocks to different people. Do not use when the segment
is small enough (under about 300 contacts) to send two versions by
hand. Vendor syntax and limits were read from each vendor's own help
pages on the date above [S12107, S12109 to S12112].

## Rules

1. Every dynamic block has a rule, a default and an owner. The default
   is what shows when data is empty or stale; test it first.
2. Drive blocks from fields you trust: language, last product bought,
   city, stage, deal type. Do not use inferred or sensitive attributes.
3. Freshness windows: a "recently viewed" block expires after 30 days;
   a stock or price block reads live or is not shown.
4. Cap variation: three to four block variants per email. More cannot
   be tested or proofed.
5. Proof every variant: the client's operator sends test emails of each
   variant to real test contacts, in each language the client chose, in
   light and dark mode.
6. Language is a template switch, not a block: Arabic versions are
   whole right-to-left templates (see [email design](email-design.md)).
7. Log the variant shown per contact so a complaint can be traced.
8. Platform rules differ: Klaviyo, HubSpot and Mailchimp each have
   their own conditional syntax; keep logic in the platform's visual
   conditions, not hand-written code, when the client's staff will edit.

## The three mechanisms, per platform

**Personalisation token with a fallback.** Klaviyo:
`{{ first_name | default:'there' }}` shows "there" when the name is
empty; the picker's "Default text" box writes the same thing. Tokens
work in subject, preheader and body [S12110]. Mailchimp uses
`*|FNAME|*`; how it handles an empty field was not read
[unverified: send a test with an empty record and read the result]. Braze
uses Liquid with a default filter [S12112] [unverified: the page for
default values was not readable on the day].

**Show or hide a block (Klaviyo "display options").** A block or a
whole section can be shown to recipients who meet a condition, or
shown in variants [S12107]:
- Variants are checked from top to bottom; each person sees the first
  one that matches. Add a fallback variant for everyone else.
- Section rules and block rules stack: a block set to "Abu Dhabi"
  inside a section set to "Dubai" shows to no one. Write the rules of
  a section and its blocks on one line before building.
- "Content repeat" draws one block per item in a list, such as each
  line of an order confirmation [S12107].
- Device visibility (desktop only, mobile only) sits in the same tab;
  content in a desktop-only block does not change the mobile copy.
- Display options need a drag-and-drop template; an HTML template is
  converted to a copy first and the original is left as it was
  [S12107].
- Conditions can also be written as code (Django-style if/else);
  the logic builder is for staff who will edit later [S12109].

**Conditional merge tags (Mailchimp).** `*|IF:MC_LANGUAGE=ar|*` ...
`*|ELSE:|*` ... `*|END:IF|*`, with IF, ELSE, ELSEIF, IFNOT and the
operators = != > < >= <= [S12111]. Traps stated by the vendor:
- IF checks the whole string: AND and OR do not work inside one tag.
  Nest tags instead.
- Use number fields for greater-than and less-than; a text field with
  non-numeric values gives odd results.
- They do not work in subject lines or with unique URLs, and they do
  not populate in test emails, so preview a contact in Preview Mode.
- They read audience fields and groups, not tags.
- Standard plans and up have "Dynamic Content" blocks that need no
  merge-tag code [S12111].

**Liquid (Braze).** Braze supports Liquid up to Liquid 5 but not all of
Shopify's Liquid, and says to test every message that uses it
[S12112]. Keep Liquid in a content block that is reviewed once, not
copied into every campaign.

## Arabic and bidirectional traps

- A Latin name inside an Arabic line goes in a `<bdi>` element so
  neighbouring punctuation does not jump sides: see
  [Arabic merge fields](../library/e3/arabic-merge-fields.md).
- A fallback for a missing name in Arabic is a word ("عزيزي العميل" or
  "عزيزتي العميلة" needs gender; a neutral "أهلاً بك" needs none).
  Never leave the fallback in English inside an Arabic template.
- A block variant for each language doubles the proof matrix; use the
  template switch for language and blocks for everything else.

## Worked example

Rimal replenishment email, one template, three blocks:
- Hero: the product the person bought last (default: best seller).
- Offer: subscribers see "skip or swap your next bag"; non-subscribers
  see "subscribe and save AED 12 a bag"; contacts with an open
  complaint see no offer block.
- Brew tip: matches the stored brew method (default: general tip).
Proof matrix: 3 hero variants x 3 offer variants is 9 tests; reduce by
testing each block against the default, which is 5 proofs.

On Klaviyo the offer block is one block with three logic variants in
this order: open complaint (shows nothing), subscriber, then everyone
else as the fallback. Order matters: a complaint contact who is also a
subscriber must hit the first variant, so the complaint rule sits on
top [S12107].

## Choosing

- Name and one product line, list under 5,000: a token with a
  fallback and one logic-variant block. Not a full variant set: the
  proofing costs more than the lift.
- Replenishment or order email with a list of items: content repeat
  over the order's items. Not a fixed three-slot table: it breaks on a
  one-item or a seven-item order.
- Two languages: two templates and a language switch. Not language
  variants inside one template: right-to-left changes the layout.
- Mailchimp client without a Standard plan: conditional merge tags,
  one field at a time, tested in Preview Mode. Not AND or OR logic.
- Price, stock or countdown: live data or nothing. Not a cached block.
- Small segment under about 300: two hand-made sends.

## Quality gate

- Each block has a rule, a default and an owner in a one-line register.
- The empty-field test passes in each chosen language (no "Hi ,").
- Every variant is sent as a test, in light and dark mode.
- The platform's own preview or test-contact view was used, not only
  a test send, where the vendor says tests do not populate.
- The variant shown is logged per contact.

## Failure modes

- Empty token shows "Hi ," or a blank block: write defaults, test empty.
- A price block cached while the price changed: do not cache prices.
- Variants nobody remembers: keep a one-line register per template.
- Conflicting section and block rules hide a block from everyone.
- AND or OR inside one Mailchimp IF tag: the platform reads it as a
  single string and shows nothing or the wrong block.
- A conditional placed in a subject line on Mailchimp, where the
  vendor says it does not work: test the subject before the send.
