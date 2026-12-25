# Comments on a collab post and during a Live

> Part of the ads management service (LEDGER 4uo), not content creation.

Read 2026-12-14. Check the page again on the day: Meta changes these.

## When to use

Use when a comment sits on a post that two accounts share, when someone
asks "can we hide it", "who deletes it", or when a comment arrives during
or after an Instagram Live. The rungs of action are in the
[moderation ladder](moderation-ladder.md).

## Rules first

1. A collab post (up to 5 accounts, Feed image, Reels, carousel; no
   Stories) is owned by one account, the one that published it. Only the
   owner hides, unhides or deletes its comments. [S32401][S32410]
2. An accepted collaborator can read comments only. Through the API it
   cannot reply, hide or delete on the other account's media.
   [S32400][S32409]
3. The owner's own comment on its own media always shows: hide=true on
   it does nothing. To remove it, the owner deletes it. [S32401]
4. Only the owner of the media deletes, even when the comment's author
   asks to delete their own. [S32401] The in-app steps for a
   collaborator are [unverified]: Instagram Help did not load. [S32411]
5. A collaborator's read leaves out comments the owner hid, comments
   filtered as offensive and comments from restricted accounts, so its
   count is lower than the post's count. Report both numbers. [S32400]
6. Live: read, post as host and delete work; reply and hide return 400
   on live media. Live comments arrive on the `live_comments` webhook
   only, not on `comments`. [S32402]
7. After a Live ends: reads need `ig_user_id`; a private reply cannot
   be sent any more; hide stays unsupported on live media. [S32402]
   [S32403]

Endpoints, owner only (Meta page updated 2026-12-08) [S38942]:
`POST /<IG_COMMENT_ID>` hides or unhides; `DELETE /<IG_COMMENT_ID>`
deletes; `POST /<IG_MEDIA_ID>` disables or enables comments;
`POST /<IG_COMMENT_ID>/replies` replies. Permissions: `instagram_
manage_comments` (Facebook Login) or `instagram_business_manage_
comments` (Instagram Login). An accepted collaborator reads through
`GET /<IG_USER_ID>/collaborative_media_comments` (not with Instagram
Login) and cannot moderate [S38942]. Boosted post: reads include
comments on the ad media too [S38942].

## Who does what on a collab post

| Role | Read | Reply | Hide | Delete |
|---|---|---|---|---|
| Owner account | yes | yes | yes | yes |
| Collaborator, API | yes | no | no | no |
| Collaborator, app | [unverified] | | | |

The client may be either role. Before any action, find which account
published: that account's team acts, or the client asks it to.

## Steps

1. Open the post and read the byline: which account is first. Done
   when the owner is named in the log row.
2. Client is the collaborator: draft the reply and the hide request,
   send both to the owner's contact through the Account Manager, and log
   "asked owner" with the time. Done when the owner has the comment link.
3. Client is the owner: act by the written rule, as for any post, and
   tell the collaborator's contact if the comment names them.
4. On a Live: reply and hide are not available, so use delete (a
   written rule, evidence saved first), `comment_enabled=false` for a
   flood, or the host's mute or remove in the app. Existing comments
   stay readable after commenting is switched off. [S32402]
5. After the Live: through the API only delete works on its comments;
   an in-app hide on the replay is [unverified]. Log which was used.

## Worked case

A skincare client is the collaborator on a creator's Reel. A comment
says "this gave me a rash". Hide is not ours to do. Step 2: the Account
Manager is told the same minute (health is level 3 in
[escalation speed](escalation-speed.md)); the owner is asked to keep
the comment visible and to answer, or to agree a line; we do not ask
for a hide of a safety report. Log: owner, request time, outcome.

## Failure modes

- Telling the client "we hid it" on a collab post it does not own.
- Trusting a hide on the owner's own comment: it stays visible.
- Reporting the collaborator's comment count as the post's.
- Waiting for the Live to end to reply: the private reply window is the
  broadcast only. [S32403]

## Source note

Sources S32400 to S32403, S32409 and S32410 are in [sources](../sources.md).
