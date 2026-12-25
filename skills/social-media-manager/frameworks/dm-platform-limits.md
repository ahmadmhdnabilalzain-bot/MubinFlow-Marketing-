# Framework: direct-message platform limits

Verified: 2026-12-10. Platform rules move; re-read the pages in
the pages listed at the end before a design relies on a number. Use
with the [DM funnels
playbook](../playbooks/social-commerce-and-dm-funnels.md).

## 1. What Meta lets an automated funnel do on Instagram

- A conversation starts only when a person messages the business
  account: through the feed, a post, a story mention or another entry
  point. The business cannot open a thread cold [d90].
- Standard messaging window: 24 hours for most actions. After a
  person's first message that follows a Click-to-Direct ad, up to
  seven days [d90][d92]. Promotional content is allowed inside the
  window [d92].
- Private reply to a comment: one message per comment, within seven
  days of the comment; on a Live, only while the broadcast runs.
  Further messages need the person to reply, and must go within 24
  hours of that reply [d91]. A funnel is therefore built as a handshake:
  comment, one reply with a button or question, the person taps or
  replies, then the content and the link.
- Human Agent tag: a person may reply inside a separate seven-day
  window when the team needs longer than 24 hours [d90]. It is for a
  person's reply, not for automated follow-up [d90][judgment].
- Not available on the Instagram messaging API: sponsored messages
  and news messages [d92]. There is no way to message a person outside
  the window with a promotion on Instagram.
- Group threads are not supported; the business account talks to one
  person per conversation [d90].
- Requests folder: threads from non-followers land there; requests
  idle for 30 days stop being returned by the API [d90]. A funnel that
  collects non-followers must not rely on reading old threads.

## 2. Call limits and what they mean for a viral post

Per Instagram professional account [d93]:

- private replies to comments on posts and reels: 750 calls an hour;
- private replies to Live comments: 100 calls a second;
- text, link, reaction and sticker messages: 100 calls a second;
- audio or video messages: 10 calls a second;
- Conversations API reads: 2 calls a second.

Queue arithmetic [judgment]: hours to clear = keyword comments / 750.
A reel with 3,000 keyword comments takes four hours to reply to; 9,000
take twelve. The post's wording must not promise an instant reply.
Say "within a few hours", or the person comments again and the
duplicate costs a second call.

Messenger (Facebook) has its own limits and one rule Instagram does
not state: an automated bot must answer any user input within 30
seconds [d92]. Do not carry the 30-second rule to Instagram as a
platform fact; build to it anyway [judgment].

## 3. Disclosure and escalation

- Where the law requires it, an automated chat must say it is
  automated at the start, after a long gap and when it passes from a
  person back to the bot [d90][d92]. Meta recommends it everywhere.
  Agency rule: always disclose in the first message [judgment], in
  Arabic and English by the person's language.
- An automated experience needs an escalation path: a custom inbox
  built on the same app, or the Handover Protocol to another app or
  inbox where a person answers [d90]. A funnel spec names which one
  and who sits in it.

## 4. UAE layer

- Cabinet Resolution 56 of 2024 defines telemarketing to include
  marketing messages through social media applications, so a brand-
  started promotional message is not outside UAE rules because it is a
  DM. Read the compliance pack's
  electronic marketing file ([compliance](../../compliance/SKILL.md)).
- A reply that the person asked for (the guide they commented for) is
  a requested response. A later promotion needs its own recorded
  opt-in; the follower relationship is not one [judgment].
- Promotional messages go inside 09:00 to 18:00 UAE time until the
  client confirms a wider window in writing (the pack's working rule).
- Restricted categories and sector claims follow the compliance pack,
  whatever the channel: a clinic's DM is healthcare advertising.
- A "comment to win" mechanic is a promotion and may need a permit; see
  the promotions file of the compliance pack.

## 5. Tools: what each is for and how this agent gets the result

- Meta Business Suite and the Instagram inbox: native replies and saved
  replies. The agent writes the reply text and the rule; the client's
  operator keys it in.
- Keyword-automation tools (ManyChat, Chatfuel, Respond.io and
  similar): comment triggers, keyword triggers, buttons, tags, CRM
  sync, hand-over to an inbox. Their help centres blocked automated
  reading on 2026-12-10, so tool-specific limits and prices are
  [unverified]; read the live pages before quoting one.
- This agent has no DM tool. The agent's output is a funnel
  spec that the client's own person builds and tests; the result comes
  back as
  screenshots and an export, read against the spec.
- Cost lines: Meta lists no per-message fee for these Instagram
  messages on the pages read [unverified: pricing page not read for
  Instagram]; the cost is the tool's subscription (often by contact
  count), the person's reply time and the page it sends to.

## Failure modes

- Treating a comment as consent to market: it is a request for one
  item.
- A second keyword on a post collides with the first ("GUIDE" and
  "GUIDES"): each reply fires, the person gets two.
- Promising instant replies at 750 an hour.
- A funnel with no hand-over: every complaint meets a loop.
- Collecting medical or payment details in a DM: stop and move to a
  person or the client's own form.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Pages behind the tags (read 10 December 2026)
- - [d90]
  <https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api>
- - [d91]
  <https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/messaging-api/private-replies/>
- - [d92]
  <https://developers.facebook.com/docs/messenger-platform/policy/policy-overview>
- [d93] <https://developers.facebook.com/docs/graph-api/overview/rate-limiting/>
