# Playbook: Google Business Profile posts

Verified: 2026-12-06

## Trigger

A client with a physical location or service area wants local search
visibility: Sahaab (clinic, 4.3 from 212 reviews), Daleel (two city
profiles). Posts and reviews here sit beside the website in local
results; keep the profile fed.

## Inputs

Verified profile access, offers, events, photos, the review-reply
rules in `community-rules`.

## Facts to plan with

- Post types: update, offer (title, dates and times required) and
  event (title, start and end). [S46]
- Posts older than 6 months are archived unless a date range is set;
  posts can be scheduled and repeated weekly, monthly or custom. [S46]
- Posts about regulated goods such as pharmaceuticals, alcohol,
  gambling or financial services are not allowed. [S46] A clinic
  posts about services and education, never product promotion that the
  rule restricts; the client's doctor approves the wording.
- Photos: JPG or PNG, 10 KB to 5 MB, 720 x 720 recommended; videos up
  to 30 seconds and 75 MB; media can take 24 to 48 hours to appear.
  [S47]
- Post text and image limits are in the
  [platform specs pack](../../platform-specs/SKILL.md) (its Google
  Business Profile file), which also records that the character limit
  was not on the help page. Keep text short and test the preview.
- Repetitive content and off-topic links are not allowed. [S53]

## Steps

1. Post one update a week and one offer or event when real; done when
   the calendar shows dates.
2. Use real photos; add new photos monthly (team, premises, work).
3. Add a clear call-to-action button type (book, call, learn more).
4. Reply to every review within 48 hours [judgment], personalised and
   short, no promotion, no personal details; flag policy-violating
   reviews. [S52]
5. Log posts and replies.

## Rules on reviews

Incentives for reviews, gating (asking only happy customers), and
pressure on premises are prohibited. [S52][S53] Asking all customers
for honest reviews with no reward is allowed. Never pay or reward for
a removal.

## API

Local posts use the Business Profile API v4 with the
`business.manage` scope, an approved project and OAuth 2.0; post
types STANDARD, EVENT, OFFER, ALERT; media by source URL; product posts
cannot be created through it. [S48][S49][S50] Reviews can be listed
and replied to through the API. [S51] There is no sandbox. [S50]

## Quality gate

Medical or legal claims client-approved; no phone numbers that cannot be
verified in post text [S46]; repeat posts avoided.

## Failure modes

- Posts rejected as "not approved": read the policy, edit, repost.
- Review replies that reveal patient or customer details: never.

## Effort

One hour a week per profile plus review replies.

## Arabic and dialect: what the platform says (checked 2026-12-11)

- Google's own help on Arabic in a Business Profile: not found.
  Searched 2026-12-11; only third-party pages came back. They say a
  profile shows in the viewer's language setting `[claimed, not
  shown]`. Write name, description and posts in both languages.

No platform gives dialect advice; the dialect choice is ours
(`copywriter` dialect files). Search summaries only; re-read the
official page before quoting. Arabic lines stay `[4cx pending]`.
