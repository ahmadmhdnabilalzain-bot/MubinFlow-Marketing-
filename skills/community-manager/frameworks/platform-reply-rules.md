# Platform reply rules: windows, limits and what a program may do

> Part of the ads management service (LEDGER 4uo), not content creation.

Verified: 2026-12-06

## When to use

Use before automating, before sending a message to someone who commented,
and when a platform refuses a reply. A reply sent by a program writes
to a client's live account, so it is a release unless a standing release
covers it. Check the page again on the day; platforms change these rules.

## Instagram

- Comments: a program can read, reply, hide, unhide, delete comments and
  switch comments off for a post; webhooks are advised over polling to
  avoid rate limiting. [S1]
- Messages: only after the person has messaged first; the standard
  window is 24 hours, up to 7 days after a first message that followed
  a click-to-direct ad. [S2]
- Human agent tag: a human reply that needs more time can use a
  separate 7-day window. [S2] Other tags, one-time notification and
  sponsored messages: [after the window](messaging-outside-the-window.md).
- Private reply to a commenter: within 7 days of the comment; one
  message; further messages only if the person replies and within 24
  hours of that reply. For a Live, only during the broadcast. [S3]
- Automation: give a way to a person. Telling people they talk to an
  automated service is required where law requires it and is Meta's
  stated best practice; do it either way. [S2]

## WhatsApp

- A customer service window of 24 hours starts when the person messages
  and resets with each message; outside it only approved templates. [S5]
- Opt-in is required before contacting; honour any request to stop;
  automation is allowed in the window with a clear route to a person. [S4]
- A person who commented, liked or followed in the past is not opted
  in to WhatsApp messages. A comment is not consent: opt-in means the
  person agreed, in a form you can show, to messages from this brand
  on this number. A blast to "everyone who commented sale" is not
  allowed; ask for opt-in first, in the thread or through a form.
- Replies are charged past 1,000 a month per number; see
  [WhatsApp economics](whatsapp-economics-and-policy.md).

## YouTube

- Hold comments for review (basic or strict), blocked words and links,
  hidden users, pause or turn comments off; held items stay in the
  Held tab up to 60 days. [S6]

## X and LinkedIn

- X: a program can hide or unhide a reply to the owner's post. [S13]
- LinkedIn: a program can read and write comments on shares as a
  member or as an organisation, with the right page role. [S14]

## Google Business Profile

- Replies need a verified profile; replies are checked before they
  show; the reviewer is notified. [S7] See
  [reviews](../playbooks/reply-to-reviews.md).

## Facebook, TikTok, X and LinkedIn

Private reply and window rules for Facebook, and comment controls for
TikTok, X and LinkedIn, are in
[platform steps](platform-report-steps.md) [S24][S25][S29]. TikTok
business DM and Snapchat rules are our judgement: reply by hand there and do
not automate until a lead has read the live page.

## Decision rules

- Do not send a first message to a stranger who liked, followed or
  commented in the past. Past commenters are not opted in; the only
  message allowed is one private reply to that comment inside its
  7 days, on Instagram, and nothing on WhatsApp until opt-in.
- A private reply to a comment is one message: make it count; the
  second only after they answer.
- Never reuse a comment-to-DM flow to send offers; it is a reply, not
  a list.
- A platform refusal is data, not an instruction; log it and do not
  retry with different words to get past a filter.

## Worked mini-example

Daleel: someone comments "need AC repair today". A private reply within
7 days is allowed once: "Thanks, send your area and a time here and
Mariam will call." If they answer inside 24 hours you may continue; if
not, the window closes and you reply publicly instead. [S3]

## Re-read 2026-12-14

- WhatsApp Business Policy: contact only people who gave their number
  and opted in to later messages; the business owns the method of
  opt-in and the proof. Start a conversation only with an approved
  template; reply without a template inside the 24-hour window, which
  resets with each user message; automation in the window needs a
  prompt, clear and direct route to a person. Best practice is a
  separate opt-in per message category and per calls. [S4]
- The service window is a timer per user and business, so a reply at
  hour 23 does not extend it; only a new user message does. [S5]

## Choosing

- A person asks a question under a post: reply in public, and a private
  reply only if the answer needs their details. Not a DM list.
- A customer wrote in the last 24 hours: free-form reply, a route to a
  person. Not a template.
- The window has closed and the client wants to follow up: the client's own
  team sends its approved template, only if the person opted in; we do not
  answer WhatsApp (4gj, 4ho). Not a free-form message.
- Someone commented but never messaged: one Instagram private reply
  inside 7 days. Not WhatsApp, which needs opt-in.
- A tool offers to automate replies: check it uses the platform's API
  and hands to a person. Not a scraper or an extension.
