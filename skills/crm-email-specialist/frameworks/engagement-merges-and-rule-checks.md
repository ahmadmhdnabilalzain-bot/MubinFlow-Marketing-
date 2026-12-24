# Engagement, merging records, complete flows and rule checks

Verified: 2026-12-13

Use when a client asks "who counts as engaged", two records for one
person disagree on consent, a flow map leaves a segment without a
path, or a written set of rules (caps, sunset, priority) may contradict
itself. Numbers are [judgment] unless tagged.

## Define engagement once

A definition has four parts. Write them in the report footer.
1. Events that count: a click, a purchase, a reply, a booking, a visit
   to a logged-in page. Opens do not count on their own, since mail
   privacy features open messages automatically
   ([metrics after MPP](metrics-after-mpp.md)).
2. Window: the longer of 90 days and twice the median gap between a
   customer's purchases. A seasonal list uses 12 months.
3. Channel: engagement is per channel. A click in email does not make
   a person engaged on WhatsApp; it does show they are alive.
4. Denominator: sendable contacts (consent valid, not suppressed), not
   the whole database.
Tiers: active (event in the window), warm (one to two windows), cold
(over two windows), lapsed (no event in 12 months). Cold gets 1 send
a week at most; lapsed enters the sunset series
([frequency and sunset](frequency-sunset.md)).
Done when the same definition is used in the segments, the flows and
the report.

## Merge two records when consent differs

1. Match on normalised email or E.164 mobile; never on name alone.
   Fuzzy matches go to a person's review.
2. Keep the oldest created date, the earliest source and all activity.
3. Consent is kept per channel and purpose; the merged record holds
   both histories, not one blended flag.
4. Same channel and purpose, two states: the opt-out wins; only a new opt-in
   the person gives later lifts it.
5. Different channels: an opt-out in one channel does not switch off
   another, unless the person chose "all marketing" or the unsubscribe
   was to all channels [judgment]. A WhatsApp opt-in is not removed
   because an email address unsubscribed, and an email opt-in is not
   created because a WhatsApp number consented.
6. Never add consent in a merge. The merge may remove it, never create
   it. Keep proof links from both records.
7. Log the merge: old ids, new id, rule applied, who. A hashed
   suppression record survives even if the person's data is erased.
8. If the unsubscribe reason or scope is unclear, hold marketing on
   the affected channel until the record shows the scope; the stricter
   reading applies meanwhile.
Worked case: record A: WhatsApp opt-in, 12 March; record B: email
unsubscribe, 2 June. Same person by mobile and email. Result: email
marketing off; WhatsApp marketing stays on with its proof; service
messages continue; the unsubscribe form is checked for "all".

## Complete the flow map

A flow map is complete when every contact lands somewhere.
1. List segments on two axes: lifecycle stage (lead, first-time
   buyer, repeat, lapsed) and status (member, guest, B2B, staff).
2. For each cell write one of: the flow, "service messages only", or
   "none, because ...". A blank cell is a gap.
3. Add a catch-all branch for anyone who matches no rule, owned by a person.
   Guests are the usual missed segment: they have an order and often no
   marketing consent, so they get service messages only, with no invitation to
   opt in.
4. Test with one synthetic contact per cell; each must exit once.
5. Check that no contact can sit in two branches of the same class.

## Check a stated rule set for contradictions

1. Number every rule. Underline each number, window and exception.
2. Check each rule against each other: a cap and a flow that alone
   exceeds it; a sunset window shorter than the purchase cycle; two
   priorities that rank the same message differently.
3. Compute the worst week: add the maximum of every flow and the
   newsletter for one new customer. If it passes the cap, the rules
   contradict; say which rule yields.
4. Check definitions: a term used (engaged, active, guest) must be
   defined once.
5. State the order of precedence in one line.
Done when the worst-week total fits the cap or one rule is amended in
writing.

## Choosing

- Retail with repeat buyers: engagement window is the longer of 90
  days and twice the median repurchase gap. Not a flat 30 days.
- Annual-service business (clinic recall, AC service): count the visit
  or booking, with a 12-month window; opens say nothing.
- B2B: replies and meetings count; a downloaded guide alone is warm,
  not active.
- Two records, same person, different consent per channel: keep both
  histories, per channel, the opt-out wins until a new opt-in. Not a single
  blended flag.
- A rule set from a client with no stated precedence: write the order
  (consent, transactional, service recovery, sales, promotion) and
  send it back for a signature.

## Traps

- Engagement defined once in the segment and again, differently, in
  the report.
- Merging by name and city.
- Re-adding a person from an old import after a merge removed them;
  keep the suppression hash and check imports against it.
- Testing the flow map with live contacts instead of synthetic ones.
