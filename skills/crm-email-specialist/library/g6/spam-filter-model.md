# The spam-filter model: how a message gets its fate

Verified: 2026-12-13

A mailbox provider decides in layers: connection and authentication
first, sender reputation second, content and engagement last. A
senior reads a failure from the first layer down, not from the
subject line up.

## When to use, and when not

Use to diagnose "it went to spam" and to review a template before a
first send. Do not use to chase a "spam word list": no provider
publishes one, and a clean sender passes with any normal word.

## The layers

1. **Connection and protocol.** Valid forward and reverse DNS for the
   sending IP, correct message format (RFC 5321, 5322), one From
   address, a valid Message-ID, headers not oversized [S6100][S6102].
2. **Authentication.** SPF and DKIM pass and align with the From
   domain; DMARC passes [S6100][S6101]. A failure here stops the
   message before any content is read: Gmail returns 5.7.26 (5.7.32
   for alignment, 5.7.40 for no DMARC), Outlook 550 5.7.515.
3. **Reputation.** Domain and IP history: complaints, bounces to
   unknown users, spam-trap hits, volume jumps. Gmail tracks volume,
   feedback and limits per domain and per IP [S6100], and shows spam
   rate in Postmaster Tools [S6119]; its domain and IP reputation
   dashboards are being retired.
4. **Engagement.** Opens are noisy after mail privacy protection;
   replies, clicks, moving to the inbox and deleting unread are the
   signals providers use. [judgment; providers do not publish weights]
5. **Content.** A rule engine adds points for traits. Apache
   SpamAssassin is the open example: each rule has a score, they add
   up, and a message at or above `required_score` (default 5) is
   marked spam [S6118]. Providers' own filters are not published, so
   treat SpamAssassin as a teaching model, not a prediction.

## What a content score punishes (judgment, from rule families)

All caps and many exclamation marks; a link whose visible text and
address differ; image-only mail with little text; a missing plain-text
part; hidden text (Gmail names it: do not hide content with HTML or
CSS [S6100]); URL shorteners; a mismatched display name [S6100].

## Not run here

SpamAssassin could not be installed in this session (no package
reachable), so no message was scored. Say so when quoting it.

## Rules: rule, start, depart, trap

1. **Diagnose top down.** Start: the bounce code, then the
   `Authentication-Results` header, then Postmaster Tools, then
   content. Depart: none. Trap: rewriting the subject when the DKIM
   key has expired.
2. **Fix the cause the data names.** A spam-folder placement with
   passing authentication and a rising complaint rate is a list
   problem, not a copy problem.
3. **Plain text and HTML say the same.** Trap: a text part that is a
   stale draft.
4. **Links are the sender's own domain.** Start: branded tracking
   domain on the client's subdomain. Trap: a shared tracking domain
   that carries another sender's reputation.

## Choosing

- **Content edits** fit a new sender with clean authentication and
  low complaints; not an established sender with a complaint rate
  over 0.1 per cent: that is audience and frequency.
- **Authentication repair** fits any 5.x.x rejection or a DMARC
  failure in reports; not a delivered message with a low open rate.
- **List clean-up and one "still want this?" mail** (only to people who
  gave consent; none to the rest) fits rising complaints
  and bounces to unknown users; not a deliverability dip caused by a
  single mis-sent file, which is an incident
  ([containment](../../checklists/incident-containment.md)).

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Diagnosis written layer by layer with the evidence for each; nothing
quoted as a provider rule that is a judgment; the not-run statement
kept.
