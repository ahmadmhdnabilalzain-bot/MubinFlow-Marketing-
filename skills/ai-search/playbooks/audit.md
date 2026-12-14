# Playbook: AI visibility audit

Verified: 2026-12-06. Trigger: a new client, a quarterly review, or a
drop in AI-sourced traffic. Effort: 1 to 2 days.

## Inputs

Site access, Search Console and Bing Webmaster Tools access, analytics,
log or CDN access, list of the client's top 10 products or services, and
three named competitors.

## Steps

1. **Access.** Fetch robots.txt on every host; list rules for each bot in
   [crawlers](../crawlers-and-access.md). Test each search bot with its
   user agent against the home page and a deep page. Done when each
   bot has a status code and a note.
2. **Firewall.** Check CDN and WAF bot rules; compare logs with the
   published IP files [S1][S14]. Done when no search or user-fetch bot
   is challenged or blocked unintentionally.
3. **Eligibility.** In Search Console, check indexing of the key pages
   and the Search generative AI control setting [S3][S30]. Done when
   every key page is indexed with snippets allowed.
4. **Language.** If the client serves Arabic speakers, check each
   Arabic page has its own URL, hreflang pairs, matching facts and
   the Arabic brand name, and that the right version is indexed
   ([Arabic](../arabic-and-bilingual.md)). Done when each key page
   has an Arabic twin or a logged gap.
5. **Content.** Per key page: answer in text, facts sourced and dated,
   author shown ([content](../content-that-gets-cited.md)).
6. **Entity.** Run the consistency audit in
   [entity signals](../entity-and-brand-signals.md). Done when a fact
   table of 10 facts by 8 sources is complete.
7. **Prompt set.** Build and run 30 to 50 prompts, English and Arabic
   ([measurement](../measurement.md)). Done when you have a baseline
   mention rate, citation rate and accuracy rate for the client and
   three competitors.
8. **Sources.** List the top cited domains across the set; mark which
   mention the client ([third-party](../third-party-citations.md)).
9. **Shopping and local.** Check feeds and profiles
   ([shopping and local](../shopping-and-local.md)).
10. **Agent readiness.** Run the checklist in
   [agent readiness](../ai-agent-readiness.md).
11. **Score and prioritise.** For each finding: impact (blocks
    access, wrong fact, missed opportunity), effort, owner.

## Decision points

- If any search bot is blocked: fix first; nothing else matters.
- If AI answers state wrong facts: run the
  [wrong facts](wrong-facts.md) playbook in parallel.
- If the brand is absent but access is clean: the gap is off-site
  mentions and content, a 90-day job.

## Quality gate

Every finding cites evidence (a log line, a screenshot with date, a
prompt run). No finding relies on a vendor score alone.

## Output

Audit report: baseline table, ranked findings, access memo draft
([access decision](../access-decision.md)), next steps. Mark each
recommendation Firm, Research or Plausible per the
[evidence table](../evidence-table.md).

## Failure modes

- Testing from a non-UAE IP and missing UAE answers.
- Treating one run as the baseline.
- Auditing the home page only.


## Choosing the depth

- Brief: first contact, one day. Steps 1 to 3 (access, firewall,
  eligibility) and a 10-prompt pilot; say what was not checked.
- Brief: retained client quarterly. Full steps plus delta against the
  last audit.
- Brief: sudden drop in AI referrals. Steps 1 and 2 first and compare
  30-day logs; a firewall rule change is the commonest cause.
- Why not start with content: a blocked bot or unindexed page makes
  content work invisible.
