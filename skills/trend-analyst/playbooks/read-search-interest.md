# Playbook: read search interest for a client

## Trigger

A new client, a new season, or a daily scan that needs the term list
built or checked. Output: a term list and a reading.

## Inputs

The dossier's audience and keyword sections; the client's products in
Arabic and English; the season.

## Steps

1. Build groups of terms: the client's category, its use moments,
   the questions customers ask, and competing choices. Done when
   each group has Arabic and English, with spelling variants.
2. Pick a steady anchor term of everyday life, as the help says to
   compare with common terms [S1]. Done when the anchor sits in the
   same query.
3. Run groups of at most 8 per query; 50 terms a group [S2]. Region
   UAE, past 90 days, daily points; save the series. Done when each
   query is saved with its parameters.
4. Read from that one series: the 7-day mean over the 28-day mean
   for the rate; the same weeks last year for a fixed season, the
   same days from the moon event for Ramadan or Eid. Done when each
   term has a ratio, a season note and a verdict.
5. Convert hours to Gulf time if you used hourly data; charts of 7
   days or fewer use the viewer's local time and longer use UTC
   [S1].
6. Write "below the floor" for terms at or near 0; do not infer.

## Decision points

- A rate above 2.0 with last year's same shape: season, to the
  calendar.
- A rate above 2.0 in Arabic but not English: a subject for the
  Arabic audience; say so.
- Related queries that look like a brand's own campaign: drop them.

## Failure modes

- One query, one spelling.
- Comparing terms from separate queries.
- Treating a single day as a trend.

## Effort

30 minutes a client for the first build; 10 minutes to refresh.
