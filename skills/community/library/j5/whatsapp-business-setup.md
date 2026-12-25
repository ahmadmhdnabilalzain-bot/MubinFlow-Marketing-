# WhatsApp Business: set-up depth

> Advice only: not a service we sell. We do not answer WhatsApp chats.

Use when opening a client's WhatsApp for customers. Policy and costs
are in [WhatsApp economics](../../frameworks/whatsapp-economics-and-policy.md)
and [message count](../../frameworks/whatsapp-message-count-design.md);
this file is set-up order.

Decision rule: choose the business app for one phone and under 50 chats
a day, the Cloud API for several agents or automation; the two do not
share one number without migration care [S8109][S8110].

Map: app from "Business app"; API from "Cloud API"; opt-in from
"Opt-in"; method choice from "Choosing".

## Business app

1. Business profile: name, category, hours, address, Arabic and English
   description, website. Verify the number belongs to the client.
2. Greeting, away message (names the next opening time), quick replies
   for the top 10 questions from the [answer bank](answer-bank.md).
3. Labels for new, waiting, done; a catalogue if goods are sold.

Settings read 2026-12-14 [S21100]:

- Greeting: Tools > Greeting message. Sent on a first message and
  after 14 days of silence in that chat, so a customer who wrote last
  week gets none. Recipients: Everyone, not in address book, everyone
  except, only send to. Off while Meta Business Agent is connected.
- Away: Tools > Away message. Schedule is Always, Custom or Outside
  business hours; the last works only if hours are set in the profile,
  so set hours first. Start with Outside business hours, recipients
  Everyone; depart to Custom for a holiday closure.
- Quick replies: at most 50; a deleted one cannot be recovered, so
  keep the text in the answer bank. Media does not work on Web or
  Desktop. Type "/" in a chat; profile hours and address become
  default replies once the profile sections are filled.
- Labels: at most 20, and WhatsApp is turning labels into lists, so
  the screen may differ by phone. Use five or fewer.
4. One phone, one owner, two-step verification on, a second admin.

## Cloud API

An API number serves several agents and a bot through a provider or
own build [S8109]. Provider fees, message fees and a technical owner
are the client's to settle. Each user message or call
starts a 24-hour window that each new message resets; inside it a
service message needs no template; outside it only approved
templates go out [S8110]. Keep
the template list short and each one reviewed as a release.

## Opt-in

Message only people who opted in [S8110]: the opt-in is a ticked box
or a first message from the customer, recorded with date and wording.
Offer an opt-out in every template. See the
[compliance pack](../../../compliance/SKILL.md).

## Choosing

- Business app fits a clinic reception or a small shop.
- Cloud API fits 100 or more chats a day or a bot with hand-off
  ([chatbot](chatbot-handoff.md)).
- A WhatsApp Channel fits broadcasts; it is not a customer inbox.
- Not run here: no number was registered.

## Blocking and reporting (read 2026-12-14)

A person blocks a contact, business or unknown number from its chat, and
may tick Report: WhatsApp then receives up to five last messages and call
basics, and the other party is not told. A group cannot be blocked; leave
it and block the admin. Blocking high volumes of unknown messages is a
separate advanced setting; it could catch a genuine first message, so
leave it off for a number that takes new enquiries [S19305][judgment].

Block Users API (Cloud API, Meta page updated 2026-06-26) [S38941]:
`POST /<API_VERSION>/<PHONE_NUMBER_ID>/block_users`, `DELETE` to
unblock, `GET` (`limit`, `after`, `before`) to list; synchronous.
- Only a user who messaged the business in the last 24 hours can be
  blocked; another WhatsApp account cannot.
- 1,000 users per request; blocklist capped at 64,000.
- Errors: `139100` some or all failed (read `failed_users`); `139101`
  list full; `139102` list changed during paging (version_id);
  `139103` internal, retry; `130429` rate limit (too many numbers or
  requests); `131021` own number; `131047` no message in 24 hours or
  not a valid user; `100` for a BSUID in `user` or an empty entry.
- Identify by `user` (phone) or `user_id` (BSUID); phone wins if both.
- Rule: block only after the client's yes (checklist), save the
  evidence first, and log the blocked IDs; a blocked person cannot be
  messaged and cannot see the business online.

Failure modes: greeting expected after 14 days but a chat is recent;
hours unset so the away schedule never fires; quick replies lost on
delete; personal number used; away message with no time;
templates sent to a bought list; one phone with one person who leaves.
