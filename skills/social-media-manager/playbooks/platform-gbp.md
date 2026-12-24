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
- A post holds 1,500 characters through the publishing tool; test the
  preview. Image limits are in the
  [platform specs pack](../../platform-specs/SKILL.md) (its Google
  Business Profile file).
- Repetitive content and off-topic links are not allowed. [S53]

## Profile rules that get a profile suspended (read 2026-12-14)

- Name: the real-world name as on signage, site and stationery. No
  keywords, taglines, address or hours in it; special characters and
  legal suffixes need proof. Repeating the same name in two scripts
  is listed as not allowed, even when the shopfront does it. For an
  Arabic and English brand, enter one script as the name and put the
  other form in the description or on the site [judgment: Google's page
  gives a Japanese example; the Arabic case follows the same rule].
  [S12011]
- Address: a precise street address; P.O. boxes and remote mailboxes
  are not accepted, a virtual or rented office is not eligible, and a
  co-working office needs signage, customers and staff in opening hours.
  Many UAE firms hold only a P.O. box; ask the client for the physical
  address and signage photo before opening a profile. [S12011]
- Service area: one profile for a business that travels to customers,
  address hidden; a service area stays within about 2 hours' driving of
  the base. [S12011]
- Categories: as few as describe the core business, as specific as
  true; never as keywords. [S12011]
- Phone and site: a local number under the business's control, no
  premium or redirect numbers, no social page as the website link. [S12011]
- Description: services, history and mission; not prices, "50% off" or
  sales. [S12011]
- Posts: update, offer (title, dates, times, a View Offer button) and
  event (an event without times shows 24 hours); archived after six
  months unless dated; scheduling and weekly, monthly or custom repeats;
  one post can go to several profiles; Google reviews each post and a
  phone number that cannot be tied to the business may be rejected.
  The "featured posts" pulled from social accounts were offered for
  single-location food and drink businesses in five English-speaking
  countries only, so none for the UAE. [S12012]
- Photos: standards are in focus, well lit and unaltered; types are
  logo, cover and others; media can be pending, rejected or live;
  customers can add photos, and you can request removal. [S12013]

## Advanced methods

- Suspension audit before any post. Check name, address, category and
  phone against the five rules above, in that order. Rule: fix the
  profile first, since a suspended profile hides every post. Trap:
  adding "Best clinic Dubai" to the name to rank; unnecessary words
  in the name can suspend the profile. [S12011]
- Post cadence by decay. Posts fade in the Updates tab; a dated offer
  or event keeps one on view past six months, so date every offer.
- Photo plan. A real exterior photo for recognition, then a monthly
  batch (team, premises, work). Trap: stock images and heavy filters.
- Review loop. The community-manager pack's reply-to-reviews playbook
  holds the policy side; this playbook only schedules it.

## Choosing

- Shopfront with signage: a normal profile with the real address. Not a
  service-area profile: it hides a customer-facing address.
- Mobile service (cleaners, repairs): one service-area profile, address
  hidden. Not one profile per emirate: separate profiles need separate
  staffed locations.
- Doctors or agents in a practice: the practice profile, plus
  individual profiles only where the guidelines allow practitioners.
  Not a duplicate of the clinic.
- Only a P.O. box: no profile until a physical staffed address exists.
  Not a virtual office: it is not eligible.
- A sale this week: a dated offer post. Not an edit of the description,
  where promotions are not allowed.

## Steps

1. Post one update a week and one offer or event when real; done when
   the calendar shows dates.
2. Use real photos; add new photos monthly (team, premises, work).
3. Add the most specific call-to-action button the platform offers
   (book, call, order).
4. The client replies to reviews unless the order has ads management
   (then we draft and the client releases): advise a reply within 48
   hours [judgment], personalised and short, no promotion, no personal
   details; flag policy-violating reviews to the client. [S52]
5. Log posts and replies.

## Rules on reviews

Incentives for reviews, gating (asking only happy customers), and
pressure on premises are prohibited. [S52][S53] Asking all customers
for honest reviews with no reward is allowed. Never pay or reward for
a removal. A reply posts as the business and the reviewer may edit the
review [S12007]; replies stay short and not promotional [S12008]; flag
only what breaks policy [S12009][S12010].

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

One hour a week per profile; review replies only on an ads
management order.

## Arabic and dialect: what the platform says (checked 2026-12-11)

- Google's own help on Arabic in a Business Profile: not found.
  Searched 2026-12-11; only third-party pages came back. They say a
  profile shows in the viewer's language setting `[claimed, not
  shown]`. Write description and posts in the order's
  languages; the name follows the one-script rule above.

Arabic register and dialect: see
[arabic register](../frameworks/arabic-register.md).
