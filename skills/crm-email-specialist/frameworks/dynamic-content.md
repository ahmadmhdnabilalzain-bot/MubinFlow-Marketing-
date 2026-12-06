# Framework: dynamic content

Use when one email or WhatsApp template must show different blocks to
different people. Do not use when the segment is small enough (under
about 300 contacts) to send two versions by hand.

## Rules

1. Every dynamic block has a rule, a default and an owner. The default
   is what shows when data is empty or stale; test it first.
2. Drive blocks from fields you trust: language, last product bought,
   city, stage, deal type. Do not use inferred or sensitive attributes.
3. Freshness windows: a "recently viewed" block expires after 30 days;
   a stock or price block reads live or is not shown.
4. Cap variation: three to four block variants per email. More cannot
   be tested or proofed.
5. Proof every variant: send test emails with each variant using real
   test contacts, in English and Arabic, in light and dark mode.
6. Language is a template switch, not a block: Arabic versions are
   whole right-to-left templates (see [email design](email-design.md)).
7. Log the variant shown per contact so a complaint can be traced.
8. Platform rules differ: Klaviyo, HubSpot and Mailchimp each have
   their own conditional syntax; keep logic in the platform's visual
   conditions, not hand-written code, when the client's staff will edit.

## Worked example

Rimal replenishment email, one template, three blocks:
- Hero: the product the person bought last (default: best seller).
- Offer: subscribers see "skip or swap your next bag"; non-subscribers
  see "subscribe and save AED 12 a bag"; contacts with an open
  complaint see no offer block.
- Brew tip: matches the stored brew method (default: general tip).
Proof matrix: 3 hero variants x 3 offer variants is 9 tests; reduce by
testing each block against the default, which is 5 proofs.

## Failure modes

- Empty token shows "Hi ," or a blank block: write defaults, test empty.
- A price block cached while the price changed: do not cache prices.
- Variants nobody remembers: keep a one-line register per template.
