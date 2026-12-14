# UAE and Gulf use

Verified: 2026-12-14

## Handles, scripts and languages

- Brand handles are mostly Latin; many brands also run an Arabic
  account or an Arabic display name. Search both spellings and the
  common transliterations (for example "Al" and "El" prefixes).
- Comments mix Arabic, English, Hindi, Urdu and Arabizi. Store raw
  UTF-8 text; normalise for matching only (remove diacritics,
  unify alef forms) and keep the original.
- Dialect: Khaleeji comments differ from Modern Standard Arabic;
  classifiers trained on MSA misread them [judgment]. Test a sample
  with the reader panel (`packages/reader-panel`).

## Regions and parameters

- `region` is a lookup country, not a filter. Defaults: US on TikTok
  profile videos. Try `AE`, then `SA`, then the creator's own
  country, one at a time. [S3][S8]
- Meta ad searches take a two-letter `country`; use `AE` for UAE
  work; `ALL` mixes markets.
  [S3]
- Google search `region=AE` localises results; set it for any search
  used to find a UAE rival's profile. [S3]

## What the public sources cover for the UAE

- Official ad-library APIs do not return UAE commercial ads; the
  Meta website does show them (ad-libraries.md). [S24]
- Google Ads Transparency requires the region to be set to the
  advertiser's region. [S25]
- TikTok's library does not cover the UAE: its FAQ names the EEA, the
  United Kingdom, Turkey and Switzerland only [S14612].
- TikTok Shop and Marketplace listings carry UAE sellers in their own
  endpoints. [S2]

## Calendar

- Ramadan: engagement moves to the evening, content tone shifts, and
  many rivals pause promotions; compare Ramadan with Ramadan, not
  with March. The dates move about 11 days earlier each year.
- Eid al-Fitr, Eid al-Adha, National Day (2 December), Dubai
  Shopping Festival, summer promotions, back to school, White Friday.
  Tag every read with the season it sits in (uae-market pack:
  [UAE market](../uae-market/SKILL.md)).
- Weekend: Friday afternoon to Sunday in the federal week; time
  stamps in UTC need converting to UTC+4 before "best time to post"
  claims [judgment].

## Sector cautions

- Healthcare (Sahaab Skin Clinic): rivals' before-and-after posts,
  outcome claims and doctor promotions are regulated; a competitor
  doing it is not a licence. Read, report, never copy (compliance
  pack: [Compliance](../compliance/SKILL.md)).
- Financial and tax services (Tharwa Advisory): LinkedIn is the main
  read; client names are confidential, so never name them from an
  inferred connection.
- Home services (Daleel Home Care): complaints and prices in
  comments; peaks in April to September.
- Food and drink (Rimal Roastery): giveaways, discount codes and
  influencer unboxings; check the rules for promotions and
  disclosure before copying a format.

## Platforms

- Instagram, TikTok, Snapchat, YouTube, X and LinkedIn all matter;
  Snapchat and WhatsApp channels are largely outside public reads.
  WhatsApp has no public data to scrape; do not suggest it.
- Telegram deal channels can be read through the vendor's Telegram
  endpoints; treat as a signal. [S2]

## Money and time

- The vendor bills in USD; reports say AED with the conversion rate
  and day stated (the dirham is pegged at 3.6725 to the dollar,
  Central Bank of the UAE, updated 10 Dec 2026).
- Reports use Gulf time (UTC+4).

## Choosing

- Which `region` to try for a UAE read: `AE`, then the creator's own
  country, one at a time, kept fixed through a cursor chain; accept
  that coverage is partial and say so.
- Which source for UAE rivals' ads: the Meta Ad Library website read
  by a person; the API libraries do not return UAE commercial ads and
  TikTok's library does not list the UAE.
- Which language handling: store raw text, match on normalised text,
  and have the reader panel check a Khaleeji sample before trusting
  any classifier.
- Which window for a seasonal read: the same season in the earlier
  year, not the adjacent month; Ramadan moves about 11 days earlier
  each year.
- Not suited: a claim about "UAE users" from a country-agnostic
  count; label it as the sample it is.

## Traps

- A UAE commercial ad does not come back from the official Meta Ad
  Library API [S24].
- A post visible in the UAE may be blocked on the web in another
  country, and the reverse; set `region` knowingly [S17452].
- The vendor's permission to use output is not a UAE legal opinion
  [S17455].
