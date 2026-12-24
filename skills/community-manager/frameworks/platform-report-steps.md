# Platform steps: reply, hide, delete, report and limits per platform

> Part of the ads management service (LEDGER 4uo), not content creation.

Verified: 2026-12-14 (Instagram, Google Business and WhatsApp lines
re-read; Facebook, TikTok, X and LinkedIn menus as marked)

## When to use

Use when a comment, message or review needs an action on a named
platform and you must know what the account may do, what the connector
or an app can do, and where a person reports. It extends
[platform reply rules](platform-reply-rules.md) (windows) and the
[moderation ladder](moderation-ladder.md) (whether to act). The menu
words in an app change; the day-of check is part of the step.

## How to read each block

Each platform lists: reply, private message, hide, delete, report, and
the limit that bites. "Connector" means what `reply_send` and
`comment_moderate` can do; block is always by hand. Where a help page
did not load as text it says `[unverified]`: the developer or policy
page gave the rule; confirm the menu path on the day, or record it as
unverified (4er).

## Facebook (Pages)

- Reply: a Page replies in public as the Page; a person with a Page role
  does it in Meta Business Suite or the Page. Roles decide who may.
  [unverified]
- Private message: a private reply is one message to the person who
  commented or posted, within 7 days of the comment; it carries a link to
  that comment. After it, only if the person answers. A Page cannot
  private-reply to another Page. [S24]
- Standard window: 24 hours from the person's message; up to 7 days
  after a first message that follows a click-to-message ad; promotional
  content is allowed inside it. Outside it: the human agent tag (7
  days, a person writes, not a bot) or a paid sponsored message. [S25]
  More in [after the window](messaging-outside-the-window.md).
- Hide: hiding a comment keeps it visible to the author and their
  friends only; delete removes it for all; ban or block stops the
  person commenting. Hide is the first tool because it avoids a fight.
  [unverified: Facebook Help did not load as text; retried 2026-12-14,
  still "page isn't available" through the render tool, S19307]
- Report: report the comment or the profile from its menu; for a fake
  Page use the impersonation report from the Page's menu. A person
  files it; log the time and the reference. [unverified]
- Limit: automation must say it is automated where law requires it and
  should anyway; a bot that does not answer inside the platform's
  response limit can lose message rights. [S25]

## Instagram

- Reply, hide, delete, switch comments off: possible by program; use
  webhooks for new comments, not polling. [S1][S27]
- Private reply: once, within 7 days of the comment; for a Live only
  during the broadcast. [S3]
- Messages: 24-hour window; up to 7 days after a click-to-direct ad
  message; human agent tag gives 7 days. [S2][S25]
- Ice breakers: set questions shown to a person who opens a
  new chat; the answer starts the 24-hour window. A menu is not a
  broadcast. [S26]
- Report: a person reports a comment, account or message in the app;
  the hidden-words filter hides matches and misspellings. [S15]
- Hide by hand: only on your own posts, only in the iOS or Android app;
  only the author and the account see a hidden comment; View hidden
  comments at the foot of the thread unhides. A person does it, not the
  connector's menu. [S19300]
- Restrict: from a comment, a chat, a profile or Settings. The person's
  new comments show only to them until Approve; their chat moves to
  Message Requests; no notice reaches you. Restrict before block for a
  heckler who is a customer. [S19302]
- Spam folder: Messages, requests, Spam; Delete all or open a thread and
  Accept to move it to the main inbox; senders you already connect with
  are never hidden. A report is anonymous, except for intellectual
  property. [S19301]
- Limit: a message request from a non-follower sits in Requests.

## TikTok

- Reply, like, pin: on the account in the app; ad comments in Comments
  Manager in TikTok Ads Manager, where a reply shows as the business
  identity that made the ad. A Spark Ad on a creator's authorised post
  can be answered only by the person with access to that account or
  post. [S32][S33]
- Account controls: decide who can comment, filter comments, turn
  comments off, delete or report them, block an account. [S29]
- Filter and hide: keyword filter, hold all comments for approval; a
  long-press (or pencil icon) selects up to 100 comments or accounts to
  delete, report or block at once. [S30]
- Ad comments: view, reply, like, block, export, hide and filter singly
  or in bulk; a Blocked Word list hides matches; a comment that holds a
  blocked word cannot be unhidden by hand. Blocking a user hides their
  new and old comments on your ads, but they still see their own, so
  they may not notice. [S32][S33]
- Messages: the business inbox answers people who write first; TikTok's
  business DM rules did not load as text. Reply by hand; no
  automation until a lead has read the live page. [judgment]
- Report: from the comment's menu; the Community Guidelines (effective
  24 September 2026) list harassment, doxing, scams, fake engagement
  and unlabelled realistic generated media. [S31]
- Limit: ad comments live in Ads Manager and organic ones in the app;
  check both each shift. Menu words are as the pages say on the day.

## X

- Reply: a program can post replies as the account with the right
  access tier. [judgment]
- Hide: hide or unhide a reply to a conversation the account owns; hide
  is the only comment tool, and a hidden reply stays viewable by those
  who click to see it. [S13]
- Delete: the account can delete its own posts; it cannot delete
  someone else's reply. [S28]
- Mute or block: by hand in the app; muting a conversation stops
  notices. [unverified]
- Report: a person reports the post or account from its menu (abuse,
  spam, impersonation); X's help pages returned a bot wall, so the
  menu words are unverified. [unverified]
- Limit: nothing removes a hostile reply except hide, report and block;
  do not quote it in a reply.

## LinkedIn

- Reply: write a comment as the organisation with the page role of
  Administrator or an equivalent that the permission lists. [S14]
- Delete: a program deletes a comment it is allowed to act on, naming
  the organisation as the actor; the page admin can remove a comment on
  the page's own post. [S14]
- Hide: no hide step was read; a page admin deletes or reports.
  [unverified]
- Report: report the comment, profile or message from its menu; the
  Professional Community Policies list harassment, doxing, scams and
  false or manipulated content. [S34]
- Limit: LinkedIn has no phone support; do not tell a client there is
  one. [S34]

### Card: a complaint under a LinkedIn page post

1. Read it against the Professional Community Policies. Criticism
   that breaks none of them (a wrong invoice, "nobody calls back") is
   not reported and not deleted: a report would fail and a removal
   reads as silencing. Delete or report only for a rule it breaks.
2. No hide step was read: never offer "hide" to the client. Before
   any menu step is promised, re-read the live help page that day.
3. Hand up to the Account Manager (level 2 if money is claimed) with
   the alternatives: a factual line, a private fix.
4. One public line: sorry about the experience, a role and a time
   (see [holding lines](holding-lines.md)); no "sorry we were hard to
   reach" and no argument. Invoice facts go to the partner, not the
   thread.
5. Log the item, the decision and the time.

## Google Business Profile and YouTube

- Reviews: reply, edit or delete your reply, report a review once,
  appeal once. See [reviews](../playbooks/reply-to-reviews.md). [S7][S8]
- Reply timing: a reply is checked first, usually within 10 minutes and
  sometimes up to 30 days; the reviewer is told and may edit the review
  after, which moves its date. Tell the client a reply is not instant.
  [S19306]
- Report status in the Reviews Management Tool: Decision pending;
  Report reviewed - no policy violation (appeal once, up to 10 reviews
  in one go); Escalated - check your email. A report is for a policy
  break, never for disagreement. [S19303]
- Extortion: its own form, only for a direct demand for money or
  favours; evidence is dated screenshots with the sender's contact,
  links to each review and first-seen dates. [S19304]
- YouTube: hold, block words, hide users, pause comments. [S6]

## WhatsApp

Advice only: we do not answer WhatsApp chats.

- Reply inside 24 hours; templates outside; opt-in and opt-out. [S4][S5]
  Cost and AI rules: [WhatsApp economics](whatsapp-economics-and-policy.md).
- Block and report: a person blocks a contact, business or unknown number
  from the chat, with a tick to report as well. A report sends WhatsApp
  up to five last messages and call basics; the other party is not told.
  A group cannot be blocked: leave it and block the admin. Blocking
  high volumes of unknown messages is a separate advanced setting.
  [S19305]

## Report step, same on every platform

1. Keep evidence first: screenshot with the time, handle, URL.
2. Act by the written rule (a rule number in the log).
3. The client's own person files the platform report; you give them the
   item, the policy line broken and the evidence.
4. Log the time, the reference and the platform's answer when it comes.
5. Do not retry with other words after a refusal. A report is not an
   outcome: re-check at 48 hours and tell the Account Manager.

## Worked mini-example

Rimal Roastery, TikTok ad: "scam, never arrived" plus a link to another
shop. The link comment is hidden in Comments Manager under rule 1 and a
Blocked Word entry is added; the "never arrived" comment stays, and gets
a holding reply while Omar checks the order. [S32][S33]

## Failure modes

- Treating a hide as removal: the author still sees it.
- Telling a client a LinkedIn or X comment can be deleted by the page.
- Using a menu path from memory; platforms rename menus.
