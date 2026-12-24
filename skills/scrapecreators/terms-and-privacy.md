# Terms and privacy

Verified: 2026-12-10

What the vendor allows, what the platforms and the law still limit,
and what the agent does about it. Owner-level decisions are marked.

## The vendor's terms (effective 15 November 2026)

- The service retrieves publicly available information from third-party
  sites; it is not affiliated with them and does not guarantee
  accuracy or availability. [S31]
- Output use: the terms let a customer use returned data "however you
  want", including commercial use, resale, redistribution and
  processing with third-party AI providers, with no attribution
  and no policing. [S31] Training or ownership terms specific to the
  product's own models are not stated beyond this: treat model
  training on the data as a decision for the owner [judgment].
- The customer is "solely responsible" for complying with the
  platforms' terms and the laws that apply. [S31] The vendor's
  permission does not give permission against a platform's rules.
- The vendor may store responses, request metadata and logs, and may
  suspend access at any time; unused credits may be forfeited then.
  [S31] Storage can be reduced in settings (how-the-api-works.md).
  [S4]
- Endpoints may stop working at any time; no uptime promise. [S31]
  Plan a fallback: a client report must not depend on one endpoint
  for a deadline.
- Prepaid credits do not expire; refunds are at the vendor's
  discretion; the vendor's terms name their own governing law. [S31]
- Credits are bought by the owner. The agent never buys, signs up or
  accepts terms (integrations.md).

## Platform terms and ad data

- Platforms restrict automated collection in their own terms. The
  vendor puts that compliance on the customer. [S31] The product's
  position is a decision for the owner and counsel; the agent's rule
  is to read only public pages, use the vendor, and never sign in,
  use a client's login, or bypass a gate.
- Meta's Ad Library API says ad creative is subject to Meta's terms
  and that downloaded creative must be for analysis and comply with
  the data storage terms. [S24] Store ids, text and dates; do not
  republish a rival's creative.
- Do not copy, repost or remake another account's posts, images or
  music as the client's own.

## Personal data

- Names, handles, comments, faces, bios and emails are personal data
  even when public. The UAE's federal personal data protection law is
  Federal Decree-Law No. 45 of 2021. [S26] Its scope, lawful grounds
  and any exemption for public data must be read from the
  compliance pack and the law, not assumed here; the pack states no
  rule on them beyond the existence of the law. [unverified]
  Compliance pack: [Compliance](../compliance/SKILL.md).
- Free-zone regimes (DIFC and ADGM) have their own data protection
  laws [unverified]; a client inside one needs counsel's view.
- Minimise: collect the field the task needs; keep it as long as the
  task needs; do not build a profile of a private person.

## Never

- Infer a person's age, gender, ethnicity, religion, health or
  politics from a profile image or posts, including with the
  vendor's age and gender detector. [S2] A decision to target or
  exclude someone on that basis is a harm and may be unlawful.
- Collect or use contact emails for outreach without the client's
  release and a lawful basis; the email finder gives creator,
  manager or booking addresses and no consent. [S13] Business
  contact for a paid creator booking is the client's call, made through
  the platform's own channel where possible.
- Read minors' accounts: skip a profile that looks like a minor's,
  and stop if age signals say so [judgment].
- Scrape private groups or accounts, or read through a login.
- Hand scraped personal data to a third-party AI provider without a
  release, even though the vendor's terms allow it. [S31]
- Publish a rival's weakness found through public data in a way that
  could defame or mislead; say only what the data shows.

## Handling and retention

1. Store only: platform, handle, post id, metric values, day read,
   endpoint; captions and comments only when the task needs text.
2. Pseudonymise commenters for analysis; keep the join key apart.
3. Delete raw comment text at the end of the task unless the client
   keeps it for a stated purpose [judgment].
4. Keep keys and relay addresses out of files, notes and logs; the
   repository is public.
5. Record, for each study: purpose, who released it, the day.

## When to stop and ask

- A client asks for a named private person's accounts.
- A rival's content would be reposted.
- Emails or phone numbers are wanted at scale.
- A report would name a private individual's views.
- The platform's terms are in doubt for a client in a regulated
  sector: ask the compliance owner (`org/org.json`).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17455]: the vendor says output may be used for
outreach, commercial use, resale and processing by AI providers, and
that the user alone answers for the platforms' terms and the law.

- Public competitor posts for benchmarking: allowed by the vendor;
  the platform's terms and UAE rules are the user's to meet.
- Personal data of private individuals: collect only the task needs;
  see [compliance](../compliance/SKILL.md).
- Retention: a team owner can stop saving requests and responses;
  it does not delete earlier data or anonymise requests [S17450].
- Not suited: reading the vendor's permission as a legal clearance.
