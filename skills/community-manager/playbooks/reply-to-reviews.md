# Playbook: reply to Google reviews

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

## Steps

1. Read the review and the client's record through the client contact;
   check the date and the service. Done when you know what happened.
2. Class: praise, mixed, complaint, fake or conflicted, abuse, a
   private detail. Done when logged.
3. Praise: a specific line, a first name sign-off if the voice allows,
   no offer. Done in minutes; queue weekly.
3a. A clinic or health review: Strike the reviewer's own account
   ([clinic review replies](../frameworks/clinic-review-replies.md)).
   No "your visit", "your experience", "the wait you had"; speak of the
   topic, name a role and a route; a hygiene or safety sentence goes up
   by [pass a matter up](pass-a-matter-up.md), not into the reply. Run
   `node scripts/reply-lint.mjs "<reply>"` on the English and the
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
