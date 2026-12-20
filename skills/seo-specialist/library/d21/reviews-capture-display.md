# Playbook: reviews and proof, capture and display

Trigger: a client asks for more reviews, or our own site needs
reviews and awards shown. Inputs: the client's profile links, the
consent rules of the [case-study playbook](case-study-evidence.md).
Output: a capture plan and a display spec.

Verified: 2026-12-20.

## What we hold and what we cannot

We hold the method: how reviews are asked for, kept honest and shown.
We hold no reviews of our own until delivered work earns them; a
page or markup for reviews we do not have is not published.

## Capture

1. One link per profile: the Business Profile review link, plus any
   sector site the client already uses. A QR code of that link goes on
   the receipt, the counter or the follow-up message [judgment].
2. Ask every customer after the service, in their language, in
   Arabic or English, in one line and with the link. Same wording
   for everyone: no selection of happy customers.
3. No reward, discount or favour for a review. No review written or
   edited by staff or by us. These breach the platforms' rules.
4. Reply to every review within 2 working days, in the reviewer's
   language. Never argue; offer a phone number for a complaint.
5. Count monthly: new reviews, average, share replied. Target and
   method are in the [local playbook](../../playbooks/local-seo.md).

## Display on a site

- Show reviews from a platform with its name, date and a link to the
  original. Never an invented name or a rounded-up score.
- Show the count with the average ("4.6 from 38 reviews"), not the
  average alone.
- Review markup (`Review`, `AggregateRating`) only for reviews of the
  thing the page is about, shown on that page, and never for our own
  business on our own pages when search guidelines do not allow it
  [judgment]; check the current guidance before adding it.
- A case page is an `Article`, not a `Review`.
- Awards and press: name the body, the year and a link; no badge that
  cannot be verified.

## Our own proof wall, when it exists

A `proof` record per item: kind (review, award, press), source,
date, link, consent, language. `tools/proof-wall.mjs` refuses a
record without all of them and any record older than 24 months
without a re-check date.

## Mistakes to avoid

- Gating: sending only satisfied customers to the review link.
- Buying reviews, or "review swaps" between businesses.
- Showing a score with no count or date.
