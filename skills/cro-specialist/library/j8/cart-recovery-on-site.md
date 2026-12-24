# Cart recovery on the site

Verified: 2026-12-14. Read when a store has many carts with no order.
Recovery by email and WhatsApp is in
[ecommerce retention](../../../ecommerce/retention.md);
checkout design is in [store conversion](../../playbooks/store-conversion.md).
Recovery messages are the client's own: we send no email or WhatsApp.
This file is what the site itself does before the visitor leaves.

Decision rule: fix the causes of leaving before adding recovery
devices. A pop-up on exit is the last step, never the first.

## Know the base

Baymard's average of 50 published studies is 70.22% of carts abandoned,
with a range from 55% to 84% [S8406]. Those studies are not UAE specific:
use them as a reminder that most carts end without an order, and take
the store's own rate (carts started against orders, by device) on the day.
Baymard also reports checkouts averaging 11.3 form fields and 17% of
users abandoning because of complexity (its sample is not UAE) [S8414];
count the fields of your client's checkout and cut those not needed.

## Order of work

1. Read the reasons: exit survey on the cart, support chat, site search,
   recordings of cart sessions
   ([session replay](../../frameworks/session-replay-and-privacy.md)).
2. Fix the usual causes: surprise costs (show delivery and VAT early),
   forced account, long forms, missing payment method, slow page, errors
   in Arabic fields. See
   [wallets and BNPL](../../frameworks/wallet-and-bnpl-tests.md).
3. Save the cart for the visitor: the cart persists across visits and
   devices when logged in; keep it 7 days [judgment]; show it on return.
4. Offer a way out of hesitation: a "save for later" or "send me this
   cart" action the visitor chooses. Messaging needs consent: [consent
   and privacy](../../../measurement/consent-and-privacy.md).
5. Last: an exit overlay only if the earlier steps are done; one clear
   offer, closable on a phone
   ([prompts and overlays](../../frameworks/prompts-and-overlays.md)).

## Measure

Primary: orders per cart started. Guardrails: order value, discount cost,
refusal share on cash on delivery, complaints. A discount overlay lifts
orders and may only pull forward orders that would have come; use a
holdout (10 to 20% of visitors see none) for four weeks [judgment].

## Choosing

- Fix causes: fits every store.
- Saved cart: fits stores with repeat visits and long consideration
  (furniture, electronics).
- Exit overlay: fits high-traffic stores that fixed the causes.
- Not fit: discount overlays on thin margins or luxury positioning.

## Trap

Quoting a foreign abandonment rate as the client's; sending messages
without opt-in; reading the overlay's own sign-ups as extra orders.
Failure modes: no holdout, discount hidden from the guardrail, tests on
desktop only when most carts are on phones.
