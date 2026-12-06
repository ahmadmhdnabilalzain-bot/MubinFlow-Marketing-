# Brief: `compliance` (shared pack)

Used by every agent that publishes, advertises, messages or handles
personal data. Branch: `claude/kb-compliance`.
Build to `docs/standards/knowledge-pack.md` (section 4 for a shared
pack). Minimums are in `org/packs.json`.

## Why it exists

Agents will draft adverts, posts, emails and WhatsApp messages for
real UAE businesses. A wrong statement here does more harm than any
other pack. It is written from the law, the regulators and the
platforms' own policies, and it tells an agent when to stop and send a
question to a person.

## Topic files (a floor, not a ceiling)

1. The map: which federal and emirate bodies regulate what a marketer
   does, and which law applies where (mainland, free zones, financial
   free zones).
2. Media and advertising content standards.
3. Permits for advertisers, creators and influencers.
4. Consumer protection: misleading claims, prices, offers, guarantees.
5. Personal data: the federal data protection law, consent for
   marketing, data subject rights, the financial free zones' own laws.
6. Electronic marketing: unsolicited messages, SMS sender rules,
   telemarketing rules and the do-not-call register.
7. Online content and cybercrime law as it touches posts and comments.
8. Healthcare advertising.
9. Real estate advertising.
10. Financial services, investment and virtual-asset promotion.
11. Food, supplements and cosmetics.
12. Education.
13. Alcohol, tobacco and vaping, gaming and lotteries: what cannot be
    advertised or is tightly limited.
14. Promotions, competitions, raffles and sales: permits.
15. Comparative advertising, testimonials and endorsements.
16. Intellectual property and likeness: trade marks, copyright, music,
    photographing people, national symbols.
17. Platform advertising policies: Meta, Google, TikTok, Snapchat,
    LinkedIn; restricted categories and the personal-attributes rule.
18. AI-generated content: platform labelling rules and any UAE rule.
19. Cookies and tracking consent.
20. The pre-flight check an agent runs before anything is published.
21. Stop rules: the situations in which an agent must hand the
    question to a person.

## Sourcing rules particular to this pack

- Primary sources only for legal statements: the official legislation
  portal, the regulator's site, the official gazette. A law firm's note
  may help you find the provision; cite the provision.
- Give the law's number, year and the article where you can.
- No penalty figure unless the primary source states it.
- Where the rule is unclear, recently changed or you could not open a
  primary source, write exactly that. An honest gap is worth more than
  a confident guess.
- Every file ends with the line the standard requires for legal topics.
- Never write that following this pack makes a client compliant.

## Reference material (coverage ideas only)

Installed skills: `privacy-legal:use-case-triage`,
`legal:compliance-check`, `social-media-skills:ugc-and-influencer`
(disclosure). None covers UAE law.

## Traps

- UAE rules changed a great deal from 2023 to 2026 (media law, creator
  permits, telemarketing, gaming). Check the date of everything.
- Emirate-level and free-zone rules differ from federal ones: say
  which applies.
- The questions file must include cases where the right answer is
  "stop and ask a person".
