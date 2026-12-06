# Verification note: compliance pack

Pack: `skills/compliance/`. Evals: `evals/compliance/`. Date of
research: 2026-12-06.

## What was built

- A router (`SKILL.md`), 26 topic files, `sources.md` with 110 sources
  and a question set of 107 questions in three files.
- Facts were read on pages opened on the day. Where a primary source
  could not be opened the text says so and tags the statement
  `[unverified]`. Professional judgement is tagged `[judgment]`.

## Coverage map

1. Map of regulators: `map-of-regulators.md`
2. Media and advertising content standards:
   `media-content-standards.md`
3. Permits for advertisers and creators:
   `advertiser-and-creator-permits.md`
4. Consumer protection: `consumer-protection.md`
5. Personal data: `data-protection.md`
6. Electronic marketing: `electronic-marketing.md`
7. Online content and cybercrime: `online-content-cybercrime.md`
8. Healthcare advertising: `healthcare-advertising.md`
9. Real estate advertising: `real-estate-advertising.md`
10. Financial services and virtual assets: `financial-promotion.md`,
    `financial-promotion-regimes.md`
11. Food, supplements, cosmetics: `food-supplements-cosmetics.md`
12. Education: `education-advertising.md`
13. Alcohol, tobacco, vaping, gaming: `restricted-categories.md`,
    `restricted-categories-more.md`
14. Promotions and competitions: `promotions-and-competitions.md`
15. Comparative advertising and endorsements:
    `comparative-and-endorsements.md`
16. IP and likeness: `ip-and-likeness.md`, `ip-and-likeness-more.md`
17. Platform policies: `platform-ad-policies-meta-google.md`,
    `platform-ad-policies-meta-google-more.md`,
    `platform-ad-policies-other.md`
18. AI-generated content: `ai-generated-content.md`
19. Cookies and tracking: `cookies-and-tracking.md`
20. Pre-flight check: `preflight-check.md`
21. Stop rules: `stop-rules.md`

## Checks

- Line length: pass.
- Pack validator: all checks pass except the 300-line limit on
  `sources.md`, which holds 110 source blocks of eight lines each.
  The minimum source count in `org/packs.json` cannot be met within
  300 lines, so the two rules conflict.

## What remains

- Items marked `[unverified]` need a primary source opened.
- Several fines and fee schedules were not opened and carry no figure.
- Texts held only as translations or secondary copies should be
  checked against the official Arabic text.
- Platform policies change often; re-check before a campaign.
- Independent review of facts against sources has not yet happened.
