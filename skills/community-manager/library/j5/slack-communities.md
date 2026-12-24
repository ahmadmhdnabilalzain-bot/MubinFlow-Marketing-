# Slack: member and partner communities

Use when a client has a members' community of professionals (a trade
body, a founders' circle, a training academy) or shares a channel with
a partner. Not for consumer audiences; use
[Discord](discord-setup-and-moderation.md) or WhatsApp.

Decision rule: Slack suits communities of people who already work in
it; ask the first twenty members which tool they open daily before
choosing it [S8107].

Map: channels from "Channel design"; limits from "Plan and bots";
safety from "Guests"; method choice from "Choosing".

## Channel design

Public channels show in workspace search; private ones only to their
members [S8107]. Starting set: #welcome-and-rules, #announcements
(posting restricted), #introductions, one topic channel per core need
(up to 6 [judgment]), #help, #feedback, a private #moderators.
Archive a channel with no post in 60 days [judgment]. Name channels by
purpose, in the client's chosen language or languages.

## Plan and bots

- Free workspaces hold a limited message history and app count;
  paid plans change that. The plan's prices and caps change, so read
  the pricing page on the day; a paid plan needs the client's yes.
- A bot posting through the Web API is held to the method's tier;
  tiers run from about 1 a minute (tier 1) to 100 or more (tier 4);
  posting is about one message a second per channel [S8108]. A
  welcome bot that posts to every join at once will be rate limited.
- Workflow Builder can run welcome and intake forms with no code.

## Read 2026-12-14

Slack's help pages [S19804][S19805]:

- Guests exist on paid plans only. A multi-channel guest is billed as
  a member; a single-channel guest is free, up to 5 per paid active
  member. Owners and admins invite; members can only ask.
- Set an automatic end date per guest; owner and admin get a reminder
  5 days before. A timed multi-channel guest is still billed, with
  prorated credit.
- Guests cannot rename, archive or delete channels, nor create public
  channels. Multi-channel guests show a square beside the name,
  single-channel a triangle.
- Archive: closes the channel to new posts; history stays and is
  searchable on paid plans. By default any member (not guests) can
  archive; owners can restrict that. Unarchive restores members.
  Delete is permanent and owners and admins only. #general cannot be
  archived.
- So the 60-day archive rule below is the pack's [judgment]; the
  steps are Slack's.

## Guests

Guests are limited to the channels they are added to [S8107]. Use a
guest for a client's supplier, never for a member of the public.
Review the guest list on the first of each month.

## Choosing

- Fits: under 500 working professionals; a client with one staff
  member who moderates in office hours.
- Fails: a consumer club needing mobile-first chat in Arabic with
  large groups; the invite flow is slow and the free history limit
  hides old answers.
- Shared channels with a partner fit a joint launch; set an end date.

Trap: moderators as workspace owners; owners can read private
exports. Failure modes: channels never archived; no rules post; a
paid plan bought without the client's yes.
