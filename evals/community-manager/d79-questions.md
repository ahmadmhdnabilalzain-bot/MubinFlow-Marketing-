# D79 questions: community platform help reads (2026-12-14)

Sources: S19800 to S19809 in `skills/community-manager/sources.md`.

1. (expert) A client's Arabic server turns on Discord's ready-made
   AutoMod word lists and sees no effect on Arabic abuse. Why? Answer:
   the lists and the spam filter are English only; only a custom
   keyword rule reads other languages. [S19800]
2. (expert) How many terms and how long may a custom AutoMod keyword
   rule hold, and how is a prefix match written? Answer: 1,000 terms
   of 60 characters; a trailing `*` (leading `*` is suffix, both is
   anywhere). [S19800]
3. (selection) A moderator wants AutoMod to time out a user on a
   ready-made word list hit. Possible? Answer: no; time-out is only on
   custom keyword and mention rules. [S19800]
4. (expert) A bot posts an insult in a server. Does AutoMod catch it?
   Answer: not if the app is installed on the server; apps installed
   on the server are not flagged. [S19800]
5. (selection) Prize server: verification level, and why not lower?
   Answer: highest (phone) for prizes; medium or high for the rest; a
   verified phone supersedes the other tests. [S19801]
6. (expert) Can verification differ per channel? Answer: no, it is
   server-wide; use channel permissions. [S19801]
7. (expert) You add a bot to a Telegram group; the member list says
   "has access to messages". What does that mean? Answer: privacy mode
   is off and it reads every message. [S19806]
8. (selection) A 2,000-member Telegram group is raided by spammers.
   Which settings first? Answer: join requests, Aggressive Anti-Spam,
   restrictive default permissions, check Recent Actions (48 hours).
   [S19806]
9. (expert) Can members tell which admin posted in a channel? Answer:
   only if the owner enables admin signatures. [S19807]
10. (expert) A client wants to invite 30 suppliers to Slack at no
    cost. Rule? Answer: single-channel guests are free, up to 5 per
    paid active member; they need a paid plan. [S19804]
11. (selection) Archive or delete a dead Slack channel, and who can
    delete? Answer: archive; history stays searchable on paid plans;
    delete is permanent and owners and admins only. [S19805]
12. (expert) State the Discourse level 1 and level 2 reading
    thresholds. Answer: level 1: 5 topics entered, 30 posts, 10
    minutes; level 2: 15 days, 20 topics, 100 posts, 60 minutes plus
    likes and 3 replies. [S19802]
13. (expert) Which Discourse trust level can be lost, and what protects
    a new holder? Answer: level 3; a 2-week grace period. [S19802]
14. (selection) A Discourse client wants one volunteer to access a
    feature without promotion. How? Answer: add them to a custom group
    that holds the permission. [S19802]
15. (expert) An X mute list is promised as "hiding abuse from our
    page". What is wrong? Answer: a mute hides matches only from the
    muting account's own notifications, timeline and replies. [S19809]
