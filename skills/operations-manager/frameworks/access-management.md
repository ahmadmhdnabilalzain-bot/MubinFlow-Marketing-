# Access management

Verified: 2026-12-06

Use for every grant, change and removal of access to agency tools and
to client accounts and assets. It never replaces a client's own
approval to grant access.

## Principles

- **Least privilege:** each person, agent or process gets the minimum
  access and authorisations needed for its function [S20]. Create
  extra roles rather than widening one [S20].
- **Named accounts:** one login per person or agent; no shared
  logins. Where a shared authenticator is unavoidable, change it when
  any member leaves [S20].
- **Two admins, one owner:** every asset has a named owner and at
  least one other admin (see business-continuity).
- **Approve, log, review:** every account request is approved by an
  account manager (the person responsible) and logged; accounts are
  reviewed on a schedule; access ends with the engagement [S20].

## Role model for client assets

Use the platform's own roles, with this default. A client gives Meta access
by pressing Connect in the app: never ask it for a partner add, an admin
invite or a shared login.

- Agency staff and agents: lowest role that does the job. Media
  buyers get campaign-edit access, not user management. Analysts get
  read-only.
- Meta: assign each person only the access needed, and add people by
  invitation, which needs full access [S53]; new people get basic
  access by default [S53]. Two-factor authentication is required for
  business portfolios 90 days or older, and Meta recommends it for
  everyone with access [S22].
- Google Ads: levels run email-only, billing, read-only, standard,
  admin [S25]. Only Admin changes user access, product links and
  advertiser verification [S25]. The client presses
  Connect; only where none exists is Standard or less asked by hand, never
  Admin, and it is removed when the order ends.
- Google Business Profile: one primary owner, owners, managers [S26].
  The client stays primary owner; the agency is manager unless the
  client asks otherwise. A new owner or manager cannot remove others
  or transfer primary ownership for the first 7 days [S26].
- Google Workspace: more than one super admin, each managed by a
  different person, each with a separate everyday account [S27].

## Joiners, movers, leavers

Joiner (person or agent):
1. Request from the manager, with role and clients. Done when logged.
2. Create the named account and add to the group for the role. Done
   when two-factor is on and a password-manager entry exists.
3. Grant client access only for assigned clients, via invitation.
   Done when the access list shows the grant and approver.

Mover: remove old-role access first, then add new. Done when a diff
of before and after exists. Never accumulate access.

Leaver (same day, ideally at the last working hour):
1. Disable the account and revoke sessions and tokens. Done when
   login fails.
2. Remove from every client asset and rotate any shared secret [S20].
   Done when each asset's user list was re-read after removal.
3. Reassign ownership of files, automations and anything queued.
   Done when none is owned by the leaver.
4. Return or wipe devices; remove from the password manager.
5. Record in the access log. Done when the monthly review finds no
   leaver account.

If a person leaves while the only admin of a client asset, escalate to
the account manager the same day to arrange client-side recovery, and
follow "Urgent recovery after an unplanned exit" below: revoke now;
handover is not a precondition.

## Two-factor

Prefer phishing-resistant methods (security keys, passkeys) for
admins, email and the password manager [S21]. Authenticator-app codes
or push with number matching are the next best; SMS or voice codes
are a last resort and temporary [S21]. Start rollout with the highest
value targets: administrators, email, single sign-on [S21]. Any
two-factor is better than none [S21].

## AI agents and access

An agent gets its own account or token, scoped to one client or one
function, with an expiry [judgment] and no ability to change users or
payment. Enforce permissions in the system the agent calls, not in its
instructions (see ai-agent-operations). Rotate tokens when a person
who knew them leaves, and at least every 90 days [judgment].

## Monthly review

Use the access-review checklist. Findings go in the ops-review.

## Urgent recovery after an unplanned exit

Use when the person who was the only admin of a client's portfolio,
ad account, page or domain leaves with no handover (resigns, is
dismissed, is unreachable, or their visa ends). The asset belongs to
the client, so recovery runs through the client's owner.

Revoke first, hand over second. Handover is not a precondition of
closing access: a missing handover changes who we ask for help, never
whether we close.

First hour (the clock starts when the exit is known, on any day of the
week, including a weekend or a public holiday):
1. Close our side now: disable the leaver's agency accounts, revoke
   sessions and tokens, rotate shared secrets, list automations on
   their tokens. Done in the first hour, never deferred to the next
   working day and not waiting for a conversation with the leaver. Do
   not remove them from the asset itself until a second admin exists;
   removing the last admin locks the asset. Reason: every hour a live
   credential belongs to someone no longer accountable for it.
2. Record the time and the assets: id, platform, who is listed, daily
   spend, and what is scheduled. Done when one list exists.
3. Account Manager reaches the client's authorised person the same day
   (Operations never contacts a client) with one ask: "press Connect
   in the app and say yes", or, if no admin of theirs exists, they
   open a request with the platform as the owner of the business.
4. Spend: the Performance Lead pauses only where its own channel
   access works. If nobody on our side can reach the account, the
   client's payment owner may pause or remove the card; Operations
   asks, and the Managing Director decides the cost of waiting
   (daily spend times days) against that.
5. Never guess passwords, log in as the leaver, or open a
   replacement account or payment profile.
6. Only then ask the leaver, in writing, for the handover (accounts,
   scheduled work, our own account passwords only). No answer does not
   reopen step 1.

| Asset | Closed now (hour 1) | Waits for a second admin |
|---|---|---|
| Agency tools, mailbox | Disable, end sessions | None |
| Ad account, page | Our tokens, keys, sessions | Removal as admin |
| Domain registrar | Shared secrets rotated | Removal as owner |
| Scheduler | Their tokens; automations paused | New token |
| Password vault | Entries rotated | None |

Worked case (invented). The client's web contractor who is sole admin of a
client's page stops answering on a Friday at 18:00. The weekend follows. Plan:
18:30 close our side (sessions, tokens, rotate the shared secrets, list the
automated jobs on their token); 19:00 write the asset list; the Account Manager
asks the client's owner to press Connect in the app; the scheduler is
reconnected on a new token only when a second admin exists, so queued items get
a manual weekend check by a named person. The handover message to that
contractor goes after 19:00. Monday is not the start of this plan; it is the
review of it.

What the platform asks of an owner with no admin left (documents,
waiting time) is not set out in a page this pack has read:
[unverified]. Take it from the platform's own help page that day and
tell the client's owner to expect delay. By the end of the week, tell each
client whose asset has one admin only to add a second of their own.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
