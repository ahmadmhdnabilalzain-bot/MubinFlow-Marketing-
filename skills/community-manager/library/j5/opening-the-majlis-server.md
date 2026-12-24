# Example: Majlis Games opens a Discord server

> Advice only: not a service we sell. Do not offer it.

This is an invented example. Majlis Games is an invented board-game
shop in Dubai with 4,000 followers who asked for a place to arrange
game nights. It is a worked [open-a-channel](open-a-channel.md) run.

Platform: Discord, because members are under 35, play in evenings and
want voice. Not WhatsApp (groups would grow past what one phone
holds); not a forum (no 300 active customers).

Safety layer: verification level 2; filter on all members; MFA for the
two moderators; rules channel with a member role; no Administrator
except the owner.
AutoMod: preset block plus alert; own list in Arabic, English and
Arabizi ("7mar" style spellings listed as variants); mention spam at
6 with a 10-minute time-out. Tested on 100 past Instagram comments:
2 wrongly caught, 1 missed; the two edited.

Bank: 15 entries (hours, address, game-night booking, returns). Two
amber, one red (a damaged-game complaint: person only).

Cover: the owner and one staff member, 8 to 11 pm for 72 hours; Eid
weekend away message with the date back.

Release: the client signed the plan on one page; 30 founding members
invited by message on 20 January (invented date).
Trap seen: a bot first invited with Administrator; removed and
replaced with Manage Messages.
Failure modes: none open; next review in 30 days.

## Notes on the example

The example holds because each setting was tested: AutoMod on 100 past
comments, variants of an Arabizi spelling added from real comments, MFA
for both moderators, and only the owner as Administrator. Discord
scheduled events behave by type [S15058]; plan game nights as stage
or external events and not as a voice channel that ends when people
leave. Copy the method (test on real comments), not the settings.

## Choosing (additional)

- A shop with young evening customers: Discord with voice. Not a
  WhatsApp group.
- A shop with 300 active customers and a long answer archive: a forum.
