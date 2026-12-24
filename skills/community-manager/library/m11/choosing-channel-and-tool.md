# Choosing the channel and tool for a community need

Use when a client asks "should we have a group", or a need arrives
(support, news, a members' club, a launch) and nothing says where it
lives. Not for choosing whether a community is the right answer (see
[purpose and models](../j4/community-purpose-and-models.md)) or the
platform of an owned community in depth (see
[platform choice](../j4/platform-choice.md)). Advice only for groups,
forums and chatbots: we do not sell or run them.

Decision rule: pick the lightest channel that serves the need and that
the client can staff in its hours. The need decides; the platform the
agency likes does not.

Map: the five questions from "Ask"; the table from "Table"; the
script from "Run it".

## Ask

1. Who talks: one to one, one to many, or many to many?
2. Must answers be found later by search, or can they fade?
3. Must it be private (health, money, children), or may it be public?
4. How fast must a reply come, and who staffs it in the client's hours?
5. Does the client need to own the member list, or is a platform
   account enough?

## Table

- Inbox (Instagram, Facebook, Google Business, YouTube): fits one to
  one questions that start on a post; does not fit an order or a health
  matter that needs a record (use ticketing, see
  [ticketing and routing](../j5/ticketing-routing.md)).
- WhatsApp Business (the client answers it, not us): fits one to one
  service in Arabic and English where customers already write; does not fit
  broadcast without opt-in
  (see [set-up](../j5/whatsapp-business-setup.md) and
  [WhatsApp policy](../../frameworks/whatsapp-economics-and-policy.md)).
- Telegram channel or group: fits news and a large active chat; does
  not fit a space that needs per-member roles (see
  [Telegram](../j5/telegram-groups-and-bots.md)).
- Discord: fits a hobby or gaming space with many topics and roles;
  does not fit an older audience that will not install it (see
  [Discord](../j5/discord-setup-and-moderation.md)).
- Slack: fits a professional or partner group; does not fit
  consumers (see [Slack](../j5/slack-communities.md)).
- Forum (Discourse): fits answers that must be found and owned; does
  not fit a client that cannot answer in a day (see
  [forums](../j5/forums-discourse.md)).
- Comment section only: fits a client with under about 30 items a
  week [judgment]; does not fit a launch week.
- Chatbot first: fits repeat, factual questions with a human hand-off;
  does not fit a complaint or a medical question (see
  [chatbot hand-off](../j5/chatbot-handoff.md)).

## Run it

`node skills/community-manager/scripts/channel-chooser.mjs` takes the
five answers as flags and prints a ranked list with the reason for each
rejected channel. It is a start for the conversation, not a verdict
[judgment].

```
node scripts/channel-chooser.mjs --who many --search yes \
  --private no --fast hours --own yes
```

## Choosing between the choices

- Start with the inbox the client already has; add a channel only when
  an answer in the table says the inbox cannot serve the need.
- Never open two channels for one need. A second channel splits
  members and doubles cover.
- Cover first: a channel the client cannot staff in its hours is a
  public promise broken (see
  [contact hours](../../frameworks/contact-hours-matrix-and-cover-gap.md)).

## Failure modes

- A group opened for a launch and empty by month two. Detect: health
  metrics show no activation. Fix: close it with a notice and a link.
- A forum opened with nobody to answer. Detect: unanswered threads
  older than a day.
- WhatsApp used for broadcast without opt-in.

## Facts that decide in practice (read 2026-12-14)

- WhatsApp Channels are one-way: admins post, followers react and
  cannot message [S42]. A need for questions is not met by a Channel.
- On WhatsApp's business platform free text is limited to the 24-hour
  window [S5][S15054]; a need for follow-ups outside it needs
  templates.
- Telegram polls can close on a timer [S15057]; Discord has scheduled
  events with types [S15058]; a forum with trust levels suits a
  support archive [S8000].

## Advanced method: the need sheet

Fill one sheet per need: who talks, searchable later or not, private
or public, reply speed and who staffs it, who owns the member list.
Choose the lightest channel that meets all five; write the nearest
alternative and why it is not chosen. The sheet is the record that the
choice followed the need, not the platform the agency likes.

## Traps

- A group created before the need is stated.
- A private channel for health or children with no staff.
- A platform account where the client must own the list.
- A Channel when members need to ask.
- A second channel opened before the first is staffed.

## Choosing (additional)

- Support with search: a forum or a help centre with a Q and A. Not a
  chat group.
- Broadcast news: a Channel. Not a group.
- A members' club that must own its list: an owned space. Not a
  platform account alone.
