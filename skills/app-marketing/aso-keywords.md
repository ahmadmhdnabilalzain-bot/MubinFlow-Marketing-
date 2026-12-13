# Search on the stores: keywords and ranking inputs

Verified: 2026-12-10.

Use when choosing keywords, auditing why an app does not rank, or
planning Arabic search. Field limits are in
[store-listing](store-listing.md).

## What the stores say they use

- Apple: text relevance (title, subtitle, keywords, primary category)
  and user behaviour such as downloads, ratings and reviews. [S9]
- Apple: custom product pages can be tied to keywords so that a search
  shows that page instead of the default; give each keyword
  combination to one page only. [S9][S2]
- Google Play: the pack found no page that lists ranking inputs.
  Play does state that apps over the bad-behaviour thresholds for
  crashes and ANRs are likely to be less discoverable. [S31]
  Everything else about Play ranking is [unverified].

## Method (the keyword sheet)

1. List 40 to 80 candidate terms from five sources: the client's
   own search console, Apple Ads search-term reports
   ([apple-ads](apple-ads.md)), store autocomplete, competitor
   titles, and customer-service tickets. Done when each term has a
   source. [judgment]
2. For each term record: relevance (would a user who typed it want
   this app), difficulty (how many strong apps own it) and traffic.
   Third-party ASO tools estimate traffic; treat their numbers as
   relative ranks, not volumes. [judgment]
3. Assign terms: highest relevance and winnable difficulty to name
   and subtitle; the next tier to the 100-character field; the rest
   to custom product pages (Apple) or the description (Google).
   Done when no word appears twice across name, subtitle and field. [S9]
4. Ship, then read rank and impressions after 14 days. A rank change
   inside seven days is noise. [judgment]
5. Re-run the sheet every quarter and after every release that
   changes the product. [judgment]

## Arabic and bilingual search

- Users type Arabic, English and Arabic written in Latin letters
  (for example "talabat"-style brand spellings). Run all three forms
  of each core term through autocomplete and the sheet. [judgment]
- Arabic has spelling variants for the same word (alif forms,
  ta marbuta and ha). Store both forms of a high-value term when the
  field allows. [judgment]
- The Arabic keyword field is separate from the English one, so it
  holds its own 100 characters on Apple. [S9][S8]

## When the standard move is wrong

- Stuffing the field with competitor names breaks guideline 2.3.7
  and can get the update rejected. [S13]
- Chasing a high-traffic generic term the app cannot win wastes the
  name slot; take the lower-traffic term with a clear intent
  match. [judgment]

## If results are bad, check first

1. Is the keyword indexed (does the app appear for its own brand
   name)? 2. Is the term in the right locale? 3. Did conversion fall
   (see [product-page-variants](product-page-variants.md))? Rank
   depends on behaviour as well as text. [S9]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
