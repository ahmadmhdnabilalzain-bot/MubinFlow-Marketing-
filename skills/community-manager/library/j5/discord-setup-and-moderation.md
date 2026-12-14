# Discord: set-up and moderation

Use when a client wants a members' server (a game shop, a learning
brand, a fan club) or one exists and is noisy. Not for a client whose
members live on WhatsApp; read [telegram](telegram-groups-and-bots.md)
or [settings by platform](moderation-settings-by-platform.md).

Decision rule: build the safety layer before the first invite goes
out: verification level, content filter, AutoMod rules, a rules
channel. Opening a server and fixing it after the first raid costs the
founding members [S8102][S8103].

Map: server settings from "Safety layer"; roles from "Roles"; AutoMod
from "AutoMod"; run from "Running it"; method choice from "Choosing".

## Safety layer

1. Verification level: the API names five steps [S8102]: none; verified
   email; account older than 5 minutes; member for over 10 minutes;
   verified phone. Starting point for a brand server: level 2 or 3.
   Depart to level 4 only for a server that handles prizes or money
   talk, because it shuts out members who will not give a phone.
2. Explicit content filter: scan all members at first; the server's
   own members can still post what the filter misses [S8102].
3. Two-factor for moderators: the MFA level makes moderator actions
   need an account with two-factor [S8102]. Turn it on before naming
   any moderator.
4. A rules channel and a verified-members role. New members see only
   the rules and a welcome until they accept; that one step removes most
   drive-by spam.
5. Permissions: Administrator bypasses every channel overwrite [S8104].
   Give it to nobody but the owner's own account. Moderators get
   Moderate Members (time-outs) and Manage Messages only [S8104].
   Trap: a bot invited with Administrator "to make it work" can do
   anything its token's holder can; give each bot the few permissions
   its job needs.

## Read 2026-12-14

From Discord's own help pages [S19800][S19801]:

- Verification: five levels, none, low (verified email), medium (email
  over 5 minutes), high (also member over 10 minutes), highest (also
  verified phone). A verified phone supersedes the rest. Level is
  server-wide, never per channel; administrators and moderators with
  permission post regardless. Menu: Server Settings, Safety Setup
  (community servers: DM and Spam Protection).
- AutoMod: the ready-made word lists (insults and slurs, sexual
  content, severe profanity) and the spam-content filter exist in
  English only; only your own keyword rule reads Arabic. So the Arabic
  and Arabizi list is not optional. Custom rule: up to 1,000 terms of
  60 characters; `*` at the start, end or both sets prefix, suffix or
  anywhere matching; a multi-word term matches only that exact phrase.
- Actions: block with your own note (150 characters), alert to a
  private channel, time-out (custom keyword and mention rules only).
  Mention limit tops out at 50. Server Settings, AutoMod, on desktop;
  rules cannot be edited on mobile.
- Gaps: apps installed on the server are not flagged; Administrator
  and Manage Server members are exempt; the spam filter misses copy
  and paste repeats and friend-request spam. Plan a human read.

## Roles

Keep five: owner (client), moderator, helper (trusted member),
member, new. A role per perk grows past what anyone can audit; past
about 15 roles [judgment] merge before adding.

## AutoMod

The API shows what a rule can be [S8103]: keyword (up to 6 per server),
spam (1), keyword preset (1), mention spam (1), member profile (1).
Per keyword rule: up to 1,000 keywords of 60 characters, 10 regex
patterns and an allow list; mention spam caps unique mentions per
message at 50 [S8103]. Actions: block the message, send an alert to
a channel, time the member out.
1. Rule one: preset words, block plus alert.
2. Rule two: your own list in Arabic, English and Arabizi spellings
   (see [dialect guide](gulf-dialect-guide.md)); block plus alert.
3. Rule three: mention spam at 5 to 8 [judgment], time-out 10 minutes.
4. Alert channel visible to moderators only; read it daily.
Trap: wildcards on short stems ("*ana*" style) block innocent words;
test each list on a week of real messages in the alert-only mode
first.

## Running it

- Time-out before ban: a first strike is a time-out of an hour;
  the [moderation ladder](../../frameworks/moderation-ladder.md) sets
  the rest. Log each action in the
  [moderation checklist](../../checklists/moderation-action.md).
- Announcement channel read-only; one help channel per language only if
  both have 30 members or more [judgment].
- Events: voice stages need Moderate Members present in the room.

## Choosing

- Discord fits: members under 35 who play, learn or create together
  and stay all evening; a client with a staff member for 30 minutes a
  day.
- It does not fit: a clinic, a bank or any client whose customers want
  one answer in private; use [WhatsApp](whatsapp-business-setup.md)
  and the inbox.
- Verification 4 fits prize servers; level 2 fits the rest.
- Not run here: no server was opened. Settings come from the
  developer docs and the help pages read 2026-12-14; check menu names
  on the day. The 5, 10 and 15 role figures stay [judgment].

Failure modes: moderator with Administrator; AutoMod rules never
tested; the alert channel unread; a server launched with no
moderator awake in the first 72 hours.
