# Paywalls and upgrade screens

Advice only: not a service we sell. We build no app screens and send
no app messages; no agent offers this to a client.

Verified: 2026-12-14.

Read when an app sells a subscription, a premium tier or a trial and
the client asks why installs do not pay, or before a paywall change.
Install-to-first-value comes first: see
[retention and uninstalls](retention-uninstalls.md). Messages that
prompt an upgrade are in
[push and in-app messages](push-and-in-app-messages.md). Store
rules for labels and payments are in
[store review and privacy](store-review-privacy.md).

## Decide whether there is a paywall problem

Work down the list; stop at the first fault:

1. **Data**: the purchase and trial-start events fire once, with the
   plan and price, on both platforms
   ([attribution partners](attribution-partners.md)).
2. **Reach**: what share of activated users ever see the paywall? If
   under about 60 per cent of users who reach the first value action,
   the problem is the trigger, not the screen. [judgment]
3. **View to start**: of those who see it, how many start a trial or
   buy? Compare by source, platform and plan.
4. **Trial to paid**: of trial starters, how many pay after the first
   charge, and how many cancel in the first 48 hours?
5. **Renewal**: first renewal, then the second. A weak first renewal
   points to value after the paywall, not the paywall itself.

Do not change the screen until steps 1 and 2 pass. [judgment]

## When to show it

- **After value, before the wall**: let the person do the one thing
  the app promised in the store listing, then ask. A paywall before
  the first value action looks like a bait-and-switch and draws
  one-star reviews. [judgment]
- **On a feature or limit hit**: a tapped premium feature, or the end
  of a free allowance. Say what the limit was and what lifts it.
- **At trial end**: remind before the charge (see below).
- **Never**: in the first session before the first value action,
  during an active task such as a payment or a booking, or again in
  the same session after a dismissal. [judgment]
- **Cool-down**: after "Not now", wait at least 3 days or the next
  value moment, whichever is later. [judgment]

## What the screen must hold

- Headline: the outcome in the user's words ("Book any slot a week
  ahead"), not the plan name.
- A preview of what is unlocked: a real screenshot or a short loop of
  the feature, not an icon list.
- The price, the billing period and what the trial costs after it
  ends, in the same size as the button. Apple expects the app to
  describe clearly what the user gets for the price before asking
  them to subscribe, and sets rules on what the screen must state.
  [S41]
- Plans: at most three; mark one as the suggested plan and say why in
  the user's terms; show the annual price as a monthly figure beside
  the total. [judgment]
- A clear way to continue free or close it, large enough to tap.
- Restore purchases, terms and privacy links. [S41]
- A real review quote only if it is genuine and attributable
  ([compliance](../compliance/comparative-and-endorsements.md)).

## Trials and the first charge

- A free trial is a promise to remind: send a message 2 days and 1
  day before the first charge, with the date, amount and how to
  cancel. A surprise charge is the main source of refunds and
  one-star reviews. [judgment]
- Apple allows free trials on auto-renewable subscriptions set up in
  App Store Connect, and removes apps that trick people into
  subscribing under false pretences. [S41]
- A subscription must give ongoing value and work on all the user's
  devices; it must not take away features a customer already
  paid for. [S41]
- Do not unlock the app only after tasks such as posting to social
  media or inviting contacts. [S41]

## Local fit for the UAE

- Show prices in AED, with VAT stated as the stores show it
  ([store listing](store-listing.md)), in both English and Arabic. The
  Arabic screen mirrors layout and uses real Arabic text. Check that
  the price and period do not wrap or flip at 360 px.
- A large part of the audience pays by card on a phone; offer the
  store's own payment methods first and local wallets only where the
  store allows them. Do not link out to a web checkout unless the
  store's current rules allow it. [S41]
- Weekly plans in a family or service app read as aggressive in the
  region; test annual first. [judgment]
- Ramadan and Eid are strong moments for gifting and for annual
  plans; plan offers through
  [in-app events](in-app-events.md).

## What to test, and how

Test one thing at a time, on new users only, and wait for enough
renewals to judge the result: a trial test needs the first charge
before it is read. Tests, in order of likely effect: [judgment]

1. Trigger point (after first value vs on a feature hit).
2. Plan order and the suggested plan.
3. Trial length and trial versus paid-from-day-one.
4. Headline and preview.
5. Price (last; changes bring refunds and review risk).

Read the result on paid conversion and first-renewal rate, not on
trial starts alone: a trial that nobody pays for raises starts and
lowers revenue. Store product page tests do not test an in-app screen
([product page variants](product-page-variants.md)); use the
client's remote-config or experiment tool and say which one.

## Cancellation and winning back

- Make cancel easy to find. Link to the store's subscription settings
  in the app; a hidden route earns complaints and chargebacks.
- Ask why on the way out with a single question and four options; do
  not block the way.
- Offer a pause or a lower plan where the store supports it, before a
  discount. Win-back offers go to lapsed users through the store's
  tools, not through a message that uses personal data without consent
  ([push and in-app messages](push-and-in-app-messages.md)).

## Failure modes

- A paywall shown to people who have not activated: high views, no
  starts, bad reviews.
- Dark patterns (a hidden close, a pre-ticked longer plan, a fake
  countdown): refused by reviewers and punished by users.
- Counting a trial start as revenue in the report.
- Changing price and screen in one test.

Method after the open marketing skills collection [S42]; rules,
numbers and UAE judgement are ours.

## Re-read 2026-12-14 [S14441]
Apple's guidelines (3.1.2) still say: a subscription must give ongoing
value, last at least seven days and work on all the user's devices;
free trials are set up in App Store Connect; upgrades and downgrades
must not let a person subscribe twice to variations of the same
thing; before asking, describe what the person gets for the price.

## Google Play billing, read 2026-12-14 [S16620]
- A subscription holds base plans; an offer sits on a base plan and
  has phases, each a free trial or an introductory price. Offers are
  shown only to users who meet the eligibility you set (new customer,
  upgrade, or developer-determined, where Play does not check).
- A declined renewal first gets a grace period, in which the person
  keeps access, then an account hold, in which access must stop; if
  the hold ends unresolved the subscription expires. The page lets
  the developer set both lengths and states no default number.
- A price rise needs a notice period of at least 30 or 60 days
  depending on the country or region, and an in-app notice naming the
  plan, old price, new price and date. The page does not list the UAE
  figure; read the Play Console for the account [unverified].
- Method: put grace-period and hold access rules in the brief before
  build, since the store state, not the app, decides who pays
  [judgment, resting on the states above].

## Choosing
- Content or tool with weekly use: monthly and annual plans, annual
  shown with its monthly equivalent. Not weekly plans on a utility
  that the person opens twice a month.
- Single-use or occasional service (visa checker, one-off report):
  one-time purchase or credit pack, because a subscription must give
  ongoing value for seven days or more [S41].
- Delivery or loyalty app: a membership (free delivery) with a
  trial of seven days that matches the first-order cycle; not a
  paywall before the first order.
- Fintech or regulated app: no paywall copy that implies a return;
  check [compliance](../compliance/SKILL.md).

## Traps
- A trial offered in the store listing and a different one inside
  the paywall.
- Hiding the close control to lift conversion; reviewers read it as
  tricking people.
- Restore purchases missing; a common rejection.
- Price shown in dollars to an AED storefront; use the store's
  localised price string.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S41] [S42]
[S14441].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
