# Playbook: SEO tooling, brief to hand-in

Verified: 2026-12-13

## Trigger

Any SEO task that uses Search Console, a crawler, keyword data, a
speed or markup test, or Bing. This is the route; the tool detail is
in four playbooks. Owner rule 4gt: no human uses these tools better,
so each step names its setting.

## Inputs

The brief, client domain and access, language set (Arabic and
English), UAE location, the question to answer, and the budget.

## Steps

1. Frame the question and write the tooling plan in the shape the
   checker reads (`plan.json`, see the script header).
2. Access: Search Console property type
   ([settings](search-console-settings.md)); read-only users only.
3. Crawl: configure first, crawl second
   ([crawl settings](crawl-audit-settings.md)).
4. Data: keyword and competitor routes with cost
   ([data routes](keyword-competitor-data.md)).
5. Speed, markup and Bing
   ([tools](speed-schema-bing-tools.md)).
6. Run `node skills/seo-specialist/scripts/check-seo-tooling.mjs
   plan.json`; fix every error; explain every warning.
7. Read results against the question, not against the report.
8. Hand in with the evidence and the limits.

## Decision rules across tools

- A tool's number is an estimate until a second route agrees; give the
  tool, date and the sample.
- Google's own data beats third-party estimates for the client's site.
- One change at a time per URL set so a gain has one cause.
- No action that contacts people, spends money or edits a live site
  without the managing director's sign-off.

## Quality gate

- Checker clean of errors; warnings answered in the plan.
- Every claim has a source id and date or is marked [unverified].
- Arabic and English both covered; UAE only (4fq).
- The hand-in lists what the tools could not see.
- A second specialist read: `quality-reviewer`.

## Hand-off

Plan, exports, findings, limits, next step, to the managing
director. Examples: [clinic](../library/examples/seo-tooling-clinic.md),
[cafe](../library/examples/seo-tooling-cafe.md),
[home services](../library/examples/seo-tooling-home-services.md).
