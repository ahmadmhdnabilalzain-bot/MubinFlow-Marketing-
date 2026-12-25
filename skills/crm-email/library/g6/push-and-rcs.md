# Web push, app push and RCS: when they earn a place

Verified: 2026-12-13

Three more owned channels. In the UAE, email, WhatsApp and SMS carry
most owned messaging; these three suit narrower cases.

## When to use, and when not

Use when a client has an app (push), a content site with repeat
visitors (web push), or asks about RCS. Do not add a channel because a
vendor offers it: each needs consent, copy and monitoring.

## Web push

A site needs a service worker, a permission request, a subscription
stored on the server, and a server that sends [S6120]. The browser or
system shows the permission prompt. Notes (from the page read and
[judgment]): ask after value is shown, not on landing; keep one
message type per subscription topic; honour a refusal and do not ask
again soon. Support in Apple's browsers was not read today: check
before promising iPhone reach.

## App push

Sent through the app's push service by a platform such as Braze or
MoEngage (paid, needs the managing-director agent). Consent is the app's
permission
plus the client's preferences. Limits: respect quiet hours and a cap
per day ([frequency](../../frameworks/frequency-sunset.md)).

## RCS

RCS for Business gives a branded sender with a verified mark, rich
cards and carousels, through agents that carriers administer [S6121].
The pages read do not state UAE carrier coverage or prices. Treat as
unverified for the UAE: ask a provider and carriers in writing before
proposing it; never promise it. WhatsApp covers the same ground here.

## Rules: rule, start, depart, trap

1. **One channel per purpose first.** Start: email for content, WhatsApp
   for conversation, SMS for time-critical codes.
2. **Consent per channel.** Opt-in for email is not opt-in for push.
3. **Test on real devices** and note battery and permission prompts.
4. **Trap:** push notifications that repeat the email: double
   contact without a reason.

## Choosing

- **Web push** fits a news or booking site with repeat visits; not a
  one-time buyer shop.
- **App push** fits an app with a daily use case; not an app opened
  twice a year.
- **RCS** fits only where a provider confirms UAE delivery and a use
  case beyond what WhatsApp does; not today's default.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Consent per channel; permission prompt after value; caps and quiet
hours; RCS marked unverified for the UAE until a provider confirms.
