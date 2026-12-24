# Search on the stores: keywords and ranking inputs

Verified: 2026-12-14.

Advice only: app store work is not a service we sell (4vi).

Use when choosing keywords, auditing why an app does not rank, or
planning Arabic search. Field limits are in
[store-listing](store-listing.md).

## What the stores say they use
Re-read 2026-12-14 [S14424]; the list below is unchanged.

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
   and subtitle; the next tier to the 100-byte field [S20005]; the rest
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
  holds its own 100 bytes on Apple. [S9][S8] Apple states the limit in
  bytes, each term over two characters, and no other app or company
  names. [S20005] Arabic letters take two bytes each in UTF-8
  [judgment], so expect about half the characters of Latin text; test
  the field in App Store Connect, which rejects an overlong entry.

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

## Rules read 2026-12-14 [S14424]
- Do not put plurals of words already in, filler words (the, to),
  generic terms (app, game) or special characters in the field; Apple
  counts the plural as a duplicate.
- Spaces inside a phrase are allowed: `Property,House,Real Estate`.
- Primary and secondary categories are indexed by search; choose the
  primary for discovery first, then keywords.
- The trade-off Apple names: popular terms (jobs, social, seasonal
  ones such as Christmas) bring traffic and are highly competitive;
  a niche term ranks more easily and may convert better.
- In-App Events, promoted in-app purchases and custom product pages
  appear in search results beside the app; each is another surface
  for the same keyword.
- Custom product pages shown for keywords need each keyword given to
  one page only, and the keyword must match the page's intent.

## Choosing
- New app, no ratings: target mid-traffic phrases of two or three
  words with clear intent ("reorder coffee"), not "food" or another
  category head term, which is owned by apps with thousands of ratings.
- Bilingual market: Arabic and English fields hold 100 bytes
  each [S20005], so put Arabic spelling variants there [judgment]. Not a
  transliterated Arabic in the English field.
- Several campaigns with different audiences: one custom product page
  per keyword group. Not one page for all keywords.
- Little time: do steps 1 to 3 only; a ranking study without a
  quarterly re-run is wasted.

## Traps
- A brand name left in the keyword field when it is already the
  title. It wastes characters.
- Reading rank change after two days. Wait 14 days.
- Copying a competitor's keyword list: their field includes terms
  that fit their app, not yours, and competitor names break 2.3.7
  [S13].

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14424]
[S9] [S2] [S31] [S8] [S13].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
