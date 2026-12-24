# Forums: Discourse and owned forum software

Use when a client has a product people use daily, a knowledge base
that should answer questions in public, or a community the client wants
to own outright. Not for a brand with fewer than 300 active customers.

Decision rule: pick a forum only when search-found answers will be
more valuable than the chat; chat tools hide answers within days
[S8105][S8106].

Map: trust from "Trust levels"; staff from "Moderation"; run from
"Self-host or hosted"; method choice from "Choosing".

## Trust levels

Discourse sandboxes new users and grants rights over time [S8106]:
level 0 new, level 1 basic, level 2 member, level 3 regular, level 4
leader. A regular can recategorise and retitle topics; level 4 is a
manual promotion giving global edit [S8105]. Use it as the model for
any community's roles: nobody trusted on day one.

Thresholds read 2026-12-14 [S19802]: level 1 needs 5 topics entered,
30 posts read, 10 minutes reading; level 2 needs 15 visit days, 20
topics, 100 posts, 60 minutes, 1 like given and 1 received, 3 topics
replied to; level 3 needs 50 percent of days over 100 days, 10 topics
replied to, 20 likes received and 30 given, no more than 5 confirmed
flags, and can be lost (2-week grace). New users cannot post more than
2 links, 1 image, 3 topics or 10 replies. Since 2023 to 2025 many
features moved from trust level to group permissions: grant a feature
to a custom group instead of promoting a person. The vendor says most
sites should loosen level 3 (50 percent of days is often too high),
and to use level 4 sparingly.

## Moderation

1. Review queue: flagged posts and posts from new users wait there.
   The moderation guide says its flag screen text is out of date
   [S8105]; read the live screen.
2. Flags: a user flags a post; enough flags hide it automatically.
   The thresholds are site settings; set them low for the first 90
   days [judgment].
3. Staff category and whispers: moderators discuss in a staff-only
   category; whispers (private replies in a topic) work only for
   groups added to `whispers_allowed_groups` [S19803]. The Lounge is
   no longer created by default (since October 2022).
4. Silence beats ban for a first offence; the silenced user can read.

## Self-host or hosted

Self-hosting is free software but needs a server, email delivery,
backups and updates: the client provides them (cost and a technical
owner). We do not host. Hosted plans cost money the client approves; a paid tool of
our own needs the owner. UAE: where
members' data
lives is a compliance question; read the
[compliance pack](../../../compliance/SKILL.md) before choosing.
Not run here: no forum was installed.

## Choosing

- Fits: a software, health-education or hobby product with 500 or
  more members and a person for 5 hours a week.
- Fails: a shop wanting offers and replies in a day; use the inbox and
  WhatsApp. Fails if nobody will seed the first 30 topics.

Failure modes: no seed content; flag thresholds never tuned; an
unpatched self-hosted forum; moderators with no staff category.
