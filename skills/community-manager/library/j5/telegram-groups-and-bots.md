# Telegram: channels, groups and bots

Use when a client wants a broadcast channel or a discussion group on
Telegram, or a bot to answer in it. Not for clients whose audience is
reached on WhatsApp; compare in "Choosing".

Decision rule: a channel to announce, a group to discuss, never one
space for both; add a bot only when a person answers its escalations
the same day [S8100][S8101].

Map: structure from "Shape"; joining from "Invite links"; bots from
"Bots"; limits from "Limits"; method choice from "Choosing".

## Shape

1. Channel for offers and news; its comments live in a linked group.
2. Group for talk. Slow mode sets the least delay between messages
   from an ordinary member [S8100]; starting point 30 seconds, depart
   to off for a group under 50 people.
3. Admin rights one by one: delete messages, restrict members, invite,
   pin. Pin the rules.

## Invite links

A link can need an admin's approval before a person joins
(`creates_join_request`) and can cap members (1 to 99,999) [S8100].
Use a join-request link for any group with a prize, a price or a
promo; approve by reading the person's name and bio against the rules.
Trap: a public link pasted in a comment is a spam magnet; one link
per campaign so a leak can be revoked alone.

## Bots

- Privacy mode: with it on, a bot sees commands aimed at it and
  replies to it; with it off, it sees all messages except other bots'
  [S8101]. A moderation bot needs it off; a quiz bot does not. Since
  Bot API 10.5 a bot can change its own settings, privacy mode among
  them [S8100]; re-check after every update.
- Rules a bot enforces: delete links from new members, restrict for a
  day, report to an admin. Never ban on a keyword alone.

## Read 2026-12-14

From Telegram's FAQ [S19806][S19807]:

- Groups hold up to 200,000 members; channels have no cap and sign
  posts with the channel name. The owner can switch on admin
  signatures; otherwise nobody can tell which admin posted.
- Each admin's rights are set one by one; a bot can be an admin, for
  example one that screens join requests.
- Large groups: Aggressive Anti-Spam, join requests, default member
  permissions (restrict media, links or all messages), Recent Actions
  (the last 48 hours of changes), and a hideable member list.
- Invite links carry a name, an expiry and a member cap, and can
  require admin approval.
- Bot privacy: by default a bot sees only messages meant for it, shown
  as "has no access to messages" in the member list; "has access to
  messages" means privacy mode is off. Check that label after adding
  any bot.
- Slow mode is not on the FAQ; its delay field stays from the Bot API
  [S8100]. The 30-second start remains [judgment].

## Limits

A bot may send about 20 messages a minute in one group and about 30 a
second in bulk; past that it meets error 429, unless paid broadcasts
are enabled at the bot's owner's cost [S8101]. Paid broadcast: needs
the client's yes. Pace a broadcast to a list at 20 a second or less.

## Choosing

- Channel fits a client with weekly drops and 500 or more followers
  on other platforms; a group fits 20 to 300 engaged customers.
- Neither fits a client who must keep a record of every
  customer message; message history in a public group is not a
  case record.
- Telegram fits expatriate communities and interest groups; for a
  clinic or a bank it does not.
- Not run here: no bot was created; limits come from the docs.

Failure modes: privacy mode left on for a moderation bot; one link
for every campaign; bulk sends over the rate; no admin awake at night.
