# Verification note: ai-search

Branch: claude/kb-ai-search. Facts checked on the live web on 2026-12-06.

## Built

- Router and 16 content files in `skills/ai-search/` (13 topic files at
  the root, 3 playbooks), plus `sources.md` with 41 sources.
- `evals/ai-search/questions.md`: 24 questions with expected answers.

## Coverage map

1. How AI search works: `how-ai-search-works.md`
2. Products: `products.md`
3. Crawlers and access: `crawlers-and-access.md`
4. Access decision: `access-decision.md`
5. Signposts, llms.txt: `signposts.md`
6. Content that gets cited: `content-that-gets-cited.md`
7. Entity and brand signals: `entity-and-brand-signals.md`
8. Third-party citations: `third-party-citations.md`
9. Shopping and local: `shopping-and-local.md`
10. Agent readiness: `ai-agent-readiness.md`
11. Measurement: `measurement.md`
12. Audit playbook: `playbooks/audit.md`
13. 90-day playbook: `playbooks/first-90-days.md`
14. Arabic and bilingual: `arabic-and-bilingual.md`
15. Wrong facts: `playbooks/wrong-facts.md`
16. Evidence table: `evidence-table.md`

## Checks

- `node tools/validate-pack.mjs skills/ai-search`: pass.
- `node tools/check-lines.mjs`: pass.

## Remaining

- Arabic guidance is mostly judgment; little first-party text exists.
- Product availability in the UAE for several features is unconfirmed
  and is stated as such in the files.

## Mastery build (2026-12-10)

Unit: paid placements in AI answers, and Arabic and English reported
apart.

- Paid placements (ChatGPT, Google AI Mode and AI Overviews, Bing and
  Copilot; UAE status; what a client does; measurement; compliance
  pointer): `paid-in-answers.md`, sources S42 to S50.
- Arabic and English reported apart: `measurement.md` (new section and
  report line), `arabic-and-bilingual.md` (cross-reference),
  `SKILL.md` operating rule.
- Evals: `evals/ai-search/questions.md` Q25 to Q29.

To measure: whether UAE users see ChatGPT ads and at what cost; the
Bing and Copilot market list (no Microsoft page found); Arabic ad
language support; citation rates by language per client; the first
real paid-answer test record sheet.
