# Playbook: read the site audit and write the SEO fix list

Trigger: the client's public site has been audited with
[site-audit](../tools.md) and `audit.json` is in the task, or an
`assess-from-outside` needs facts. Output: a fix list inside
`seo-audit` ([template](../templates/seo-audit.md)).

Inputs: `audit.json` and `audit.md`; the client's goals and markets
from `client-brief`; Search Console access if the client gave it.

## Steps

1. Filter `audit.json` to findings whose owner is `seo-specialist`.
   Done when the count is written down. Findings owned by other packs
   go to their owner untouched, with the finding id and URL.
2. Read the evidence before the title: URL, element, number. Done when
   each finding you keep has one example you opened yourself.
3. Group by cause, not by finding. Titles, descriptions and h1 that
   share a template are one fix. Done when no cause appears twice.
4. Name the page type for each cause (home, service, article, city
   page). Done when revenue pages are marked.
5. Score each cause: impact times confidence, divided by effort in
   days, as in the [audit run](seo-audit-run.md) [judgment].
6. Apply the overrides: anything that stops a revenue page being
   indexed goes first (`noindex-home`, `robots-blocks-all`,
   `canonical-offsite`); a fix that moves URLs waits for
   [migration](migration-protection.md).
7. Write the fix list: cause, pages, fix, priority (now, next, later),
   effort (hours or days), owner, how it is checked. Done when each
   row can be handed to a developer without a question.
8. Send `hreflang-*` rows to [multilingual](multilingual-seo.md) and
   check them against
   [Arabic and English craft](../frameworks/arabic-english-search-craft.md).

## Reading it beside Search Console

Only when the client has given access.
1. Pull clicks and impressions by page for 16 months. Done when the
   export is saved.
2. Join to the findings by URL. Done when each finding lists the
   clicks it touches.
3. Re-rank by clicks touched: a fault on a page with no impressions
   waits. Done when the order differs from the audit's, or you say why
   it does not.
4. Check the index report against `sitemap-bad-urls` and `noindex`.
   Done when each URL Google calls excluded is explained or listed.
5. Without access, say "Search Console not read" and rank by page type
   alone. Never guess clicks.

## Decision points

- The audit read 30 pages at most. A larger site is sampled; say so and
  never state a site-wide count from it.
- The audit's level is not a priority. A `high` fault on one test page
  ranks below a `medium` one on the service template.
- Titles, descriptions and structured data are checked by length and
  syntax only; whether they fit the search is your judgment.
- Core Web Vitals here are one lab reading; field data decides
  ([vitals](../frameworks/core-web-vitals.md)).
- No promise of rank or traffic, and no claim of compliance.

## Quality gate

Every row has evidence, a priority, an effort and a check. The count
in step 1 equals the rows plus the findings sent on. The pre-handoff
checklist passes ([checklist](../checklists/pre-handoff.md)).

## Failure modes

- Pasting 40 findings as 40 rows. Detect: rows repeat one cause.
- Ranking by the tool's level. Detect: no page type in the row.
- Stating a Search Console figure that was not read. Detect: no
  export saved.

## Effort

An hour to two for a small site; half a day with Search Console
[judgment].
