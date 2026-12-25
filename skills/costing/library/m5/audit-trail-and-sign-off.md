# Audit trail and evidence for each rate

Verified: 2026-12-14

Every rate on a sheet must be traceable to a page, a time and a
second reader. The rate card already holds provider, model, unit,
price, currency, date, source address, time read, reading role,
SHA-256 of the page text and expiry
([rate card](../../frameworks/rate-card.md);
[checker](../../scripts/check-rate-card-rows.mjs)). This file adds
retention and sign-off.

## Retention

1. Keep the page text read (not only the hash) under the card's
   date, for the life of any sheet that used it and 13 months more
   [judgment]. The hash alone proves a page changed, not what it said.
2. Keep the text in the agency's own storage, never in a public
   repository (vendor terms may bar copying).
3. A page that cannot be read (the CBUAE page returned a block page
   to a plain request on 2026-12-14) is recorded as unread with the
   last good reading and `[unverified]`.

## Sign-off

1. Reader: the role that read the page writes the row.
2. Checker: a different role re-reads the page, recomputes the
   hash and compares price and unit. A mismatch blocks the row.
3. Stale list: rows older than 30 days are listed to the Managing
   Director; no stale row prices a new sheet.
4. Each sheet names its card date and the rows it used.
5. A superseded row stays in the log with its end date.

## Evidence ladder

| Evidence | Weight |
| --- | --- |
| Vendor page or price response, read today | use |
| Vendor quote in writing, dated, valid | use until lapse |
| Secondary page (review, blog) | reference only |
| Memory or earlier sheet | not evidence |

## Rule, start, depart, trap

- Rule: no row without page, time, hash, second reader.
- Start: the card's columns plus the retained text.
- Depart: a quote in writing replaces a page where the vendor
  gives one.
- Trap: a hash that changes on every read (a page with a live
  timer): strip volatile text before hashing and say how.

## Choosing

- Page text retention: fits every metered rate. A written quote:
  fits licences and one-off supplier lines.
- Near alternative: screenshots. Not chosen; text can be diffed
  and searched.
