# Entity and brand signals

Verified: 2026-12-06. An entity is the company as a thing machines
can tell apart from lookalikes: one name, one set of facts, many
agreeing sources.

## Why it matters

- Ahrefs measured 75,000 brands against AI Overview mentions: brand
  web mentions correlated at 0.664, brand anchors 0.527, branded
  search volume 0.392, backlinks 0.218. Correlation, not cause; Ahrefs
  sells SEO software [S27].
- Google cautions that seeking inauthentic mentions is not helpful, as
  its systems filter spam [S3]. Earn mentions; never buy or fake them.

## Consistency audit (do this first)

1. List the core facts: legal name, trading name in English and Arabic,
   address, phone, hours, licence, services, prices, founders.
2. Check each against: website, Google Business Profile, Bing
   Places, Apple Maps, Meta pages, LinkedIn, directories, press.
3. Fix mismatches at the source. Done when every checked source agrees,
   or the exception is logged.

## On-site signals

- Organization markup with `name`, `alternateName`, `url`, `logo`,
  `sameAs` profile URLs and contact details [S36]. Use the same
  name as the site name [S36].
- An About page with facts, team, licence numbers and dates; author
  pages for experts [S5].
- One canonical brand spelling; list the Arabic name too
  ([Arabic](arabic-and-bilingual.md)).

## Off-site signals

- Claim and complete: Google Business Profile [S3] and ChatGPT
  Business Hub [S31]; the equivalent Bing and Apple map profiles
  are [judgment].
- Knowledge bases: a Wikipedia or Wikidata entry needs independent
  notability; do not create or edit one for a client you represent
  without following the project's conflict-of-interest rules
  [judgment]. Where an encyclopaedia entry is not warranted, use
  Wikidata only with independent sources, plus chamber of commerce and
  industry association listings, which give a checkable third-party
  record of the legal name and licence [judgment].
- Reviews on platforms buyers read; reply with facts. Google
  Business Profile feeds local AI answers [S3].
- Profiles on platforms models cite often, such as YouTube and
  Reddit, only where the brand has something real to say [S25].

## Failure modes

- Old address on an aggregator that outranks the site.
- Two legal entities with the same trading name.
- A competitor or a namesake owning the brand's `sameAs` identity.
- Detect with the prompt set in [measurement](measurement.md): ask
  "who is X" and "is X open on Friday" weekly.
