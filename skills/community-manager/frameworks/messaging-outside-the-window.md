# Messaging after the window: Messenger and Instagram options

> Part of the ads management service (LEDGER 4uo), not content creation.

Read 2026-12-14. Facts below are dated; read the page again on the day.

## When to use

Use when a person wrote more than 24 hours ago and a reply is still
owed, when a client wants a promotion sent to people who commented, or
when a flow uses a message tag. The windows for each platform are in
[platform reply rules](platform-reply-rules.md); this file lists what
else exists past them.

## Options past the standard window

1. Standard window: 24 hours from the person's message, comment, tap
   or reaction; up to 7 days after a first message that followed a
   click-to-message ad. Promotional content is allowed only inside it.
   [S32404]
2. Human Agent tag: a person, not a bot, answers within a separate 7
   days. For support that needs more time. Never a promotion. [S32404]
3. Other message tags: CONFIRMED_EVENT_UPDATE, ACCOUNT_UPDATE and
   POST_PURCHASE_UPDATE return error code 100 since 2026-04-27. A flow
   built on them has stopped; do not rebuild on them. [S32404]
4. One-time notification (Messenger only): the person asks to be told;
   the Page gets a token for one message; used once; expires within a
   year. Not on the Instagram Messaging API. [S32405]
5. Sponsored messages (Messenger only, paid): can be promotional,
   marked "Sponsored". Not on Instagram. [S32405] Spend is the
   client's release.
6. Private reply to a comment: one message within 7 days; Instagram
   Live only during the broadcast; more only if the person answers,
   inside 24 hours of that answer. [S32403][S32406]

## Pick one

- Support, past 24 hours, a person writes: Human Agent tag.
- A person asked "tell me when it is back": one-time notification,
  Messenger only. Instagram has no equivalent: ask them to message us
  again. The client's own team may send its WhatsApp template if they
  opted in there; we send none.
- A promotion to past commenters: none of these. The standard window
  lists a comment as an opener [S32404], but a private reply is one
  message, more only after the person answers [S32403][S32406]: follow
  the stricter. Ask the client for a paid route.
- A refund or delivery update: the tags that carried it are gone;
  send inside the window, or the client's own team follows up.

## Steps

1. Note the time of the person's last message or comment. Done when the
   window end is in the log row.
2. Past it: choose from "Pick one". Done when the option is named.
3. Any send outside the window is a one-off message to a person: it is
   prepared for the client's release, not sent alone.
4. The send needs an idempotency key
   ([retries](idempotency-and-retries.md)).

## Worked case

A clinic comment on Monday asks for a price; the private reply went
out Tuesday; the person answered Wednesday 09:00. Window ends Thursday
09:00. Friday the clinic has the price list: window closed. Human Agent
needs a person to write it and fits support; this is a sale, so the
Account Manager hands it to the client, and the list is not tagged in.

## Failure modes

- A bot message under the Human Agent tag. [S32404]
- A tag used for a discount: restrictions on the account. [S32404]
- Promising a person "we will message you" when no option exists.
