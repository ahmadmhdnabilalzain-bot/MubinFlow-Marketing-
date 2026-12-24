# Log analyser tools: GoAccess, command line, ELK

Use when the method in the
[log-file playbook](../../playbooks/log-file-analysis.md) is settled
and you must choose and run a tool on real logs. The playbook says
what to measure; this file says what each tool can and cannot do.

Verified: 2026-12-14.

You have no shell and no logs: the client's developer runs the tool from
your written spec, and you read the output.

Decision rule: pick the lightest tool that answers the question,
anonymise addresses before storing, and never report crawler counts
from a tool that reads only the user-agent text without a bot check.

Map: tools from "The tools"; run from "Own run"; what a tool cannot do
from "Limits"; use from "Choosing".

## The tools

- GoAccess: open source, reads access logs in common formats, makes a
  terminal view or an HTML, JSON or CSV report. Useful options:
  `--log-format=COMBINED`, `--crawlers-only` (parse only crawlers),
  `--ignore-crawlers`, `--no-query-string`, `--anonymize-ip`, and
  `--persist` to keep parsed data between runs. [S10209]
- Command line: `grep`, `awk`, `sort`, `uniq -c` for a fast count on a
  single file: top paths for a user agent, status shares. No set-up;
  fragile on odd formats.
- Python (pandas): parse by a regular expression, join to a sitemap
  list and a crawl, verify addresses
  ([Python for SEO](python-for-seo.md)). Best for coverage questions.
- ELK (Elasticsearch, Logstash, Kibana) or a similar stack: open-source
  parts, for continuous logs across many servers. It needs servers and
  upkeep, so hosting cost needs the owner. Named only; not run here.
- Hosted log tools and crawlers' log modules: paid, needs the owner.
  Named only.
- CDN analytics from the provider: they can export logs; check what
  they keep and for how long.

## Run

1. Get the format: ask the host which fields the log holds; the
   playbook list (time and zone, host, URL with query, status, bytes,
   response time, user agent, address, cache result).
2. Make a copy; work on the copy; remove client addresses that are not
   bots before it is stored ([compliance](../../../compliance/SKILL.md)).
3. Count crawlers; then verify the claimed ones by address, as the
   playbook says.
4. Group URLs by template; report waste, coverage and health.

### Own run on 2026-12-14

GoAccess 1.8.1 installed from the system package and run on an invented
3,000-line combined-format log (a Googlebot string, a GPTBot string and
a phone user; 8 paths, some with parameters; status mix). The command
`goaccess access.log --log-format=COMBINED --crawlers-only
--no-query-string -o report.json` parsed all 3,000 requests with no
bad lines and returned 1,965 crawler requests (the two bot strings,
about two thirds) with status groups 2xx 1,472, 3xx 166, 4xx 163,
5xx 164. In the same run the tool treated every line whose user-agent
text matched a crawler as a crawler: it did not check addresses, and
the log had made-up addresses. That is the limit to remember.
`--anonymize-ip` and `--ignore-crawlers` were seen in the program's
help; they were not run. ELK was not run.

## Limits

- Trap: reporting "Googlebot made N requests" from a tool that reads
  the user-agent string. A fake bot passes. Verify by reverse and
  forward address lookup or Google's published address files first.
  [S10209][judgment]
- Trap: a CDN in front of the origin; origin logs omit cached hits, so
  totals fall below the Crawl Stats report.
- Trap: query strings stripped for a clean report hide the parameter
  waste; run once with and once without.
- Trap: time zones. Normalise to UTC before comparing days.
- Trap: the HTML report is a picture; keep the parsed table, the date
  range and the command beside it.
- A tool counts requests; it does not say why a URL was fetched, or
  whether a crawl produced an index entry. Pair with Search Console
  ([indexing triage](../../frameworks/indexing-triage.md)).


## Settings read 2026-12-14

- Verify crawlers by reverse DNS (`crawl-...googlebot.com` or
  `geo-crawl-...geo.googlebot.com`) then forward DNS, or by the
  published range files [S14047].
- Crawl Stats lists requested URLs, counts each redirect hop and is
  aimed at sites of a thousand or more pages [S14017].
- Google's crawl budget guide is for about a million pages weekly, ten
  thousand daily, or many Discovered-not-indexed URLs; capacity falls
  on 5xx and 429 [S14019].
- AI bot IP lists are published as JSON by OpenAI and Perplexity
  [S14050][S14052].

## Advanced methods

1. Template regex table with hits, unique URLs, status mix and bytes per
   week.
2. Bot class column from verified user agent and IP: search, user,
   training, ads, unknown.
3. Join to Search Console by URL to find pages crawled often and never
   shown, and pages shown and never crawled recently.
4. Sample storage rule: keep bot lines only, strip personal data, keep 90
   days.
5. Alert query: 5xx for bots above 2 per cent in an hour.
6. Tool test: run the same 100,000-line file through two tools and compare
   the counts; differences name the parsing rules.

## Choosing

- A quick look at one site's 30-day file, no stack: GoAccess with
  `--crawlers-only`, then Python for the verify step.
- A coverage question ("which sitemap pages were not fetched"): Python
  joined to the sitemap; a dashboard tool cannot do the join.
- A client with a daily, many-server log stream: ELK or a hosted tool;
  needs the owner for cost. For a single-site agency job, it is too
  much.
- A one-line question ("how many 5xx did Googlebot get on Tuesday"):
  `grep` and `awk`; installing anything is waste.
- A site under about 10,000 URLs: skip logs unless a specific question
  demands them; the playbook says why.
