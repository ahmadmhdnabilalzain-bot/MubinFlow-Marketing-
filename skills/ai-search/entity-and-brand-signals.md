# Entity and brand signals

Verified: 2026-12-14. An entity is the company as a thing machines
can tell apart from lookalikes: one name, one set of facts, many
agreeing sources.

## Why it matters

- Ahrefs measured 75,000 brands against AI Overview mentions: brand
  web mentions correlated at 0.664, brand anchors 0.527, branded
  search volume 0.392, backlinks 0.218. Correlation, not cause; Ahrefs
  sells SEO software [S17008].
- Google cautions that seeking inauthentic mentions is not helpful, as
  its core ranking systems and spam systems both feed the AI features
  [S12201]. Earn mentions; never buy or fake them.

## Consistency audit (do this first)

1. List the core facts: legal name, trading name in English and Arabic,
   address, phone, hours, licence, services, prices, founders.
2. Check each against: website, Google Business Profile, Bing
   Places, Apple Maps, Meta pages, LinkedIn, directories, press.
3. Fix mismatches at the source. Done when every checked source agrees,
   or the exception is logged.

## On-site signals

- Organization markup with `name`, `alternateName`, `url`, `logo`,
  `sameAs` profile URLs and contact details [S12202]. Use the same
  name as the site name [S12202].
- An About page with facts, team, licence numbers and dates; author
  pages for experts [S17004].
- One canonical brand spelling; list the Arabic name too
  ([Arabic](arabic-and-bilingual.md)).

## Off-site signals

- Claim and complete: Google Business Profile [S12201] and ChatGPT Business Hub
  [S31][unverified: page returned no text 2026-12-14]; the equivalent Bing and
  Apple map profiles are [judgment].
- Knowledge bases: a Wikipedia or Wikidata entry needs independent
  notability; do not create or edit one for a client you represent
  without following the project's conflict-of-interest rules
  [judgment]. Where an encyclopaedia entry is not warranted, use
  Wikidata only with independent sources, plus chamber of commerce and
  industry association listings, which give a checkable third-party
  record of the legal name and licence [judgment].
- Reviews on platforms buyers read; reply with facts. Google
  Business Profile feeds local AI answers [S12201].
- Profiles on platforms models cite often, such as YouTube and
  Reddit, only where the brand has something real to say [S17002].

## Organization markup: every property Google lists

Google says there are no required properties; add all that apply,
and it recommends `name` or `alternateName`, an indication of real-world
presence (`address`, `telephone`) and online presence (`url`, `logo`)
first [S12202]. For a UAE company, in order of value to disambiguation:

- `name` and `alternateName`: the same pair as the site name; put the
  Arabic name in `alternateName` [S12202].
- `legalName`: the name on the trade licence, spelt as the licence
  issuer spells it [S12202][judgment].
- `url`: the one canonical home page.
- `logo`: crawlable, at least 112 by 112 px, readable on white
  [S12202].
- `sameAs`: profile URLs you control or that are authoritative;
  never a profile that belongs to a namesake.
- `address` with `addressCountry` as a two-letter code (AE) and
  `addressLocality` the emirate area; one entry per branch [S12202].
- `telephone` with country code (+971) [S12202].
- `vatID` or `taxID`: Google calls the VAT code a trust signal users
  can look up; use the client's real registration, where one exists
  [S12202]. Do not invent either.
- `iso6523Code`: prefix 0199 for an LEI or 0060 for a DUNS number,
  where the client holds one; Google now prefers it to the older `lei`
  and `duns` fields [S12202].

Google also says special markup is not needed for AI features
[S12201]. Markup helps knowledge panels and rich results and keeps
facts machine-readable; do not sell it as a citation lever.

## Choosing

- Brief: single-branch UAE firm, new. Consistency audit, Business
  Profile, Organization markup. Why not Wikipedia: no independent
  notability yet.
- Brief: namesake confusion. `legalName`, `sameAs` to the licence
  record and the chamber listing, and an About page that states the
  difference. Why not renaming: costs more than disambiguating.
- Brief: multi-branch group. One parent Organization, per-branch
  local pages and profiles; the parent's `name` identical everywhere.
- Brief: wrong facts already in answers. Do the wrong-facts
  playbook first; markup does not remove a bad press source.

## Failure modes

- Old address on an aggregator that outranks the site.
- Two legal entities with the same trading name.
- A competitor or a namesake owning the brand's `sameAs` identity.
- Detect with the prompt set in [measurement](measurement.md): ask
  "who is X" and "is X open on Friday" weekly.
