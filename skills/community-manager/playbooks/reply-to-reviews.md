# Playbook: reply to Google reviews

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

A new review on a Google Business Profile or another review site the
client uses; a weekly sweep for unanswered reviews.

## Inputs

`community-rules` (review class, who releases), the client contact for
facts, the voice lines, a log of replied reviews.

## Facts that shape the work

- Only a verified profile can reply. A reply is checked first: usually
  within 10 minutes, sometimes up to 30 days; if refused you are asked
  to edit. The reviewer is notified and may change the review. [S7]
- Replies should be short, specific, free of private details and not
  promotional; Google advises against sending the same thanks to
  everyone. [S10]
- A review can be removed only for breaking Google's policies, not
  because the business disagrees; evaluation takes days; there is one
  appeal. [S8][S9]
- Offering anything in exchange for a review or its removal is
  prohibited. [S10]

## Policy reference (read 2026-12-14)

- Reply tips from Google's own page: short and simple; no identical
  thanks to everyone, reply where there is a helpful update or an
  answer; conversational, not promotional; for a negative review keep
  privacy, apologise where fitting, explain limits, address the
  reviewer by name, sign with a name or initials, answer promptly. A
  complex case moves to phone or email. [S12008]
- A reply posts as the business, never your personal name; the
  reviewer is told and may edit the review, which changes its date.
  You can edit or delete your reply afterwards. [S12007]
- Report only what breaks policy. Google "doesn't get involved in
  conflict between businesses and customers"; a report takes days;
  status shows in the Reviews Management Tool. A review-based extortion
  scam has its own report route. [S12009]
- Removal grounds in the Maps policy: paid or incentivised reviews,
  one person on several accounts, unusual volumes or patterns, a
  conflict of interest (staff, former staff, competitor, relative),
  content on a competitor to harm it, harassment, hate, a specific
  threat, unsubstantiated allegations of crime or unethical conduct,
  personal information without consent. [S12010]
- What the business may not do: offer anything for a review or for
  changing or removing one; discourage negative reviews or ask only
  happy customers; pressure a customer to review on the premises; ask
  for set wording or a staff member's name; set staff a review quota.
  [S12010]

## Advanced methods

- Evidence pack before a flag. Screenshot, review date, the reviewer's
  other reviews, the visit record the client can confirm without naming
  the person, the policy line. Rule: no pack, no flag. Start: one flag
  per review. Depart: a cluster of one-star reviews inside 48 hours with
  no text goes to the Account Manager as a pattern, not one flag each.
  Trap: flagging a true complaint, which wastes the single appeal.
- Reply sweep by value. Rank unanswered reviews by: fresh and negative,
  fresh and a question, old and negative, praise. Reply in that order;
  praise gets a short specific line, not a template [S12008].
- Request link, not a gate. The client gives every customer the same review
  link or QR code (we send nothing to a list, 4uf); never screen by
  satisfaction first, which the policy bars.
  [S12007][S12010]
- Follow-up once. After the client resolves it, one polite note that
  they may update their review; never ask for removal, never offer
  anything. [S12010]
- Read-out. Count weekly: reviews, unanswered over 48 hours, flags sent,
  flags accepted. A low acceptance rate means the flags are
  disagreements, not violations [judgment].

## Choosing

- Fair complaint with facts: public reply, then private route. Not a
  flag: it is not a violation, and a flag loses the one appeal.
- Review from a former staff member or competitor: flag with the
  conflict of interest ground, and reply short and neutral. Not an
  argument: the reply is read by every later customer.
- Review naming a person or a patient: flag as personal information,
  reply without repeating it. Not a detailed defence: it confirms the
  visit.
- A burst of text-free one-star ratings: hand up as a pattern. Not a
  reply to each: it feeds the attack.
- Client wants to offer a discount for an updated review: refuse. Not
  "a thank-you gift": any incentive breaks the policy. [S12010]
- Praise: a two-line specific reply. Not a template, which Google
  itself advises against. [S12008]

## Steps

1. Read the review and the client's record through the client contact;
   check the date and the service. Done when you know what happened.
2. Class: praise, mixed, complaint, fake or conflicted, abuse, a
   private detail. Done when logged.
3. Praise: a specific line, a first name sign-off if the voice allows,
   no offer. Done in minutes; queue weekly.
3a. A clinic or health review: Strike the reviewer's own account (cross
   their story out of your reply)
   ([clinic review replies](../frameworks/clinic-review-replies.md)).
   No "your visit", "your experience", "the wait you had"; speak of the
   topic, name a role and a route; a hygiene or safety sentence goes up
   by [pass a matter up](pass-a-matter-up.md), not into the reply. Read
   `scripts/reply-lint.mjs "<reply>"` on the English and the
   Arabic. Done when it prints `clean` twice.
4. Mixed or complaint: acknowledge the specific point; explain what
   you can and cannot do; invite them to contact by phone with the
   number; do not argue facts publicly. The client releases it (release
   level, LEDGER 4a).
5. Fake, conflicted or abusive: check against the policy; flag it if it
   qualifies; keep the screenshot. Do not reply in anger. Done when the
   report status is logged. [S8][S9]
6. A review with a private detail (name, phone, health, an order):
   report if the policy covers it; reply without repeating it.
7. Reply in the language of the review; Arabic through the Arabic
   Editor's checks when the review is a complaint.
8. Return after the client contact resolves it and, once, ask whether
   they would update their review. Never ask for removal.

## Decision points

- Rating without text: thank, or leave; do not guess.
- Review about a service the client does not offer: a polite, short
  correction, no argument.
- A wave of one-star reviews with no text: possible attack or a
  competitor; flag, tell the Account Manager; do not reply to each.
  An extortion demand attached to a review: level 4.
- Health or legal claims in a review: reply with the neutral line from
  [matters of law](../frameworks/matters-of-law.md); the client
  releases (release level, LEDGER 4a).

## Quality gate

Under 60 words; no private detail; no offer; a person named for follow-up;
every flagged review has a reason from the policy.

## Hand-in check

Before sending, ask: does any phrase confirm that this person visited or
was treated? Did the script print `clean` for each language? Did a
hygiene or safety line go up instead of into the reply? Under 60 words,
no offer, a role named, released by the client?

## Failure modes

- Defensive replies read by every future customer.
- Thanks copy-pasted to 40 reviews.
- Flagging for disagreement: wasted and unanswered.

## Effort

Praise two minutes; complaint twelve; a weekly sweep half an hour.
