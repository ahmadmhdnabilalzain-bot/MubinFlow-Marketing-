# Brief: `ai-search` (shared pack)

Used by the SEO specialist first, then the copywriter, strategist, web
developer and analyst. Branch: `claude/kb-ai-search`.
Build to `docs/standards/knowledge-pack.md` (section 4 for a shared
pack). Minimums are in `org/packs.json`.

## What the owner asked for

The owner's earlier ruling on the marketing module family names three
categories. This pack is the third:

> (3) the equivalent of SEO for AI agents and AI search (how AI
> assistants and agents find, read and cite a company: often called
> generative or answer engine optimisation).

## Topic files (a floor, not a ceiling)

1. How AI search works: retrieval, grounding and generation; where the
   answer's sources come from; how this differs by product.
2. The products that matter: AI answers inside search engines, chat
   assistants with web search, answer engines, assistants inside
   browsers and phones. What each publishes about how it picks sources.
3. Crawlers and access: the user agents each AI company runs, what
   each is for (training, search index, live fetch), and how a site
   allows or blocks them.
4. The access decision: when a business should allow or refuse each
   kind of crawler, and the trade.
5. Machine-readable signposts: structured data, feeds, sitemaps, and
   the proposed `llms.txt` file with an honest account of who reads it.
6. Content that gets cited: answerable structure, definitions,
   comparisons, original data, freshness, authorship.
7. Entity and brand signals: consistent facts across the web,
   knowledge-base entries, reviews, mentions on sources the models
   trust.
8. Earning third-party citations: digital PR aimed at the sources AI
   answers draw on.
9. Shopping and local answers: product and place data for AI results.
10. Being usable by AI agents: sites and forms an agent can operate,
    documented APIs, connector servers, agent-commerce protocols as
    they stand today.
11. Measuring it: AI referral traffic in analytics, prompt sets,
    citation tracking, share of answers; what the tools can and cannot
    show.
12. The audit playbook: checking a company's AI visibility step by
    step.
13. The optimisation playbook: the first 90 days.
14. Arabic and bilingual considerations.
15. Wrong facts about a brand in AI answers: finding and correcting
    them.
16. What is proven, what is plausible and what is hype: a dated
    evidence table.

## Sourcing rules particular to this pack

- This field is young and full of vendor claims. Primary sources are
  the AI companies' and search engines' own documentation and
  published research. Vendor studies are tier X: state the sample and
  the seller's interest.
- Date everything. Where practice is unsettled, say so plainly rather
  than give a rule.
- A tactic with no evidence is listed as unproven, not recommended.

## Reference material (coverage ideas only)

Installed skills: `searchfit-seo:ai-visibility`,
`small-business:seo-ai-visibility`.
Repositories (clone outside this repo, read only, run nothing):
`https://github.com/Auriti-Labs/geo-optimizer-skill` (MIT; it promotes
a paid product: use the open parts only);
`https://github.com/AgriciDaniel/claude-seo` (MIT), the parts on AI
search.

## Traps

- Crawler names and behaviours change: verify each on its owner's
  documentation page today.
- Do not promise citations. The pack teaches what raises the odds and
  how to measure, and says what cannot be controlled.
- The questions file includes three on crawler access and two on
  measurement.
