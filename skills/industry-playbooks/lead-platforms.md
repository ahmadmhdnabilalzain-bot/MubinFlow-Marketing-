# Lead platforms: renting someone else's demand

Verified: 2026-12-10. This is the hub. Platform detail sits in
[property portals](lead-platforms-property.md),
[car portals](lead-platforms-car.md) and
[hotels, jobs and clinic booking](lead-platforms-travel-jobs-clinics.md).
Sector files link here for the part of the funnel a portal owns.

## What a lead platform is, and why it changes the maths

- A lead platform owns the searcher and rents the client a place in
  front of them: a listing, a profile, a booking link, a job post.
  Examples: Property Finder, Bayut, dubizzle, DubiCars, YallaMotor,
  Google hotel booking links, online travel agents, Okadoc, job boards.
- Four consequences, each a decision rule [judgment]:
  - The platform sets the price and the lead definition, so two
    platforms' "cost per lead" are not comparable. Compare cost per
    qualified lead, then cost per viewing, test drive, booked
    consultation or hire.
  - The platform holds the first contact and the reviews. Keep a copy
    of every lead in the client's CRM from day one.
  - Rates are mostly quoted, not published. Of the pages read on
    2026-12-10, none showed a UAE price list for agents or dealers
    [unverified]. Never put a platform fee in a plan without the
    client's last invoice or a written quote.
  - A paid placement cannot fix a weak offer. If the same listing
    gets views but no calls, the price or the photos are wrong.

## Which platforms for which sector

- Real estate: property portals plus Google and WhatsApp. See
  [property portals](lead-platforms-property.md) and
  [real estate](real-estate.md).
- Automotive: car portals and dealer WhatsApp. See
  [car portals](lead-platforms-car.md) and
  [automotive](automotive.md).
- Hospitality: Google hotel results, online travel agents (OTAs),
  metasearch, direct. See
  [hotels, jobs and clinic booking](lead-platforms-travel-jobs-clinics.md)
  and [hospitality and tourism](hospitality-tourism.md).
- Healthcare: clinic booking aggregators beside Google Business
  Profile. See the same file and
  [healthcare and aesthetics](healthcare-aesthetics.md).
- Any employer hiring (Daleel's technicians, a clinic's nurses): job
  boards. See the same file.
- Retail, food, beauty, education, home services, B2B, finance and
  events: no single portal dominates in the files opened. Marketplace
  and delivery-app practice sits in [ecommerce](../ecommerce/SKILL.md)
  and [food and delivery](food-and-delivery.md).

## Before the client signs: the rate-card questions

Ask the platform's account manager, in writing, and keep the answers.
Done when every line has an answer or is marked "refused".

1. What does the package cost per month, what does it include, and
   what happens at renewal? Is there a minimum term?
2. What counts as a lead: a call, a WhatsApp tap, a form, a "show
   number" tap, a saved ad? Which of these are billed?
3. Can leads be exported with timestamp, source and phone number
   daily, or by API or feed into the CRM?
4. Are calls recorded or tracked with a platform number? Who owns the
   recordings, and for how long?
5. How are duplicate leads, spam and wrong numbers credited?
6. What does the platform sell on top (boosts, featured placement,
   banners, email, social posts) and what proof of lift does it show?
7. What does the listing need before it goes live (permit number,
   licence, inspection report, stock feed)? Who checks it?
8. If the client leaves, what happens to reviews, profile and data?

## The speed-to-lead rule

The platform delivers the lead; the client wins or loses it in the
first minutes. A Harvard Business Review study of online sales leads
found that most companies respond far too slowly to web queries [S184].
The exact decay curve was not readable on the free page, so use it as
direction, not as a number [unverified].

- Car portals: a UAE automotive report puts the response rule at 15
  minutes [S26]. Use it as the dealer ceiling.
- Everywhere else, start with these targets and change them after 30
  days of the client's own data [judgment]:
  - Working hours: first reply from the client's own team within 5
    minutes by WhatsApp or call; ceiling 15 minutes.
  - Out of hours: the client's own automatic WhatsApp note within 1 minute
    naming the exact listing, room, car or slot the person asked
    about, and the time the client's team will reply (next morning, by 10:00).
  - Prayer, Friday and Ramadan hours move the rota, not the target;
    see [uae-market](../uae-market/SKILL.md).
- A generic "thanks for your enquiry" does not stop the clock: the
  rule is time to a message that answers the enquiry, with a name.

## CRM routing of portal leads: the procedure

1. Ingest every channel the portal offers (email-to-CRM parse, API,
   webhook, WhatsApp click, call log) into one lead table with
   source, listing or item ID, timestamp, phone, language.
   Done when a test lead from each channel appears in the CRM within
   2 minutes.
2. Normalise the phone number to international format and use it as
   the dedupe key. The same buyer often enquires on three portals;
   keep one person, many enquiries, and credit the first source for
   attribution while storing all of them.
3. Route by rule, in this order [judgment]:
   a. the agent or salesperson who owns the listing or the dealer's
      stock item;
   b. otherwise the person who speaks the enquirer's language and
      covers the area, make or service;
   c. otherwise round robin among people who are on shift.
4. Start a timer at ingestion. If the owner has not sent a first
   reply in half the target time (2.5 minutes at a 5-minute target),
   alert them; at the full target, reassign to the next person on
   shift and tell the first owner.
5. Log the first-reply time, the outcome code (no answer, wrong number,
   not qualified, viewing or test drive or visit booked, sold) and the
   reason lost. Done when no lead can sit without an owner or an
   outcome for more than one working day.
6. Report weekly by platform: leads, qualified share, median and 90th
   percentile first-reply time, share answered inside the target, cost
   per qualified lead, cost per visit.

## Judging a platform after 90 days

- Keep, cut or renegotiate on cost per visit (viewing, test drive,
  booked consultation, interview) against the sector ceiling in the
  sector file, not on cost per lead [judgment].
- Cut when the cost per visit is above the ceiling after the client's
  reply time meets the target for four weeks. If reply time is still
  slow, fix that first; a slow client makes every platform look bad.
- Renegotiate when the platform's leads qualify at less than half the
  rate of the client's own channels, or when more than a fifth are
  duplicates or wrong numbers [judgment].
- Do not move budget on one week of data: portals vary with launches,
  holidays and school terms. Read at least four weeks.

## What to check first when portal results are bad

1. Reply time and ownership: pull the first-reply log.
2. The listing itself: price against live comparables, photo count and
   quality, permit or licence shown, stock still available.
3. Lead definition: did a platform change what it counts or bills?
4. Phone and WhatsApp numbers: wrong or unmonitored lines.
5. Duplicates: one buyer counted three times across portals.
6. Only then, the package tier or the boost spend.

## Failure modes

- Paying three portals for the same stock and reading three
  "great" lead counts. Detect: duplicate rate by phone number.
- Judging on volume. Detect: leads rise, visits do not.
- Letting agents keep leads in personal phones. Detect: CRM lead count
  well below the portal's reported count.
- Boosting every listing. Detect: the share of boosts on stock that
  is overpriced or already reserved.
- Treating the platform's own case studies as results for this client.
  The platform's figures on its own pages are vendor claims
  (tier X in [sources](sources.md)).

## Data and consent

A lead from a portal arrives under the portal's notice, not the
client's. Check [compliance](../compliance/SKILL.md), files
`data-protection.md` and `electronic-marketing.md`, before the client
adds portal leads to a marketing list or messages them beyond the
enquiry. Guidance for marketers, not legal advice; check the primary source and
note the date read before acting.
