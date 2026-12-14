# Migration protection: settings, methods and choosing

Verified: 2026-12-14. Companion to
[migration protection](../../playbooks/migration-protection.md); read
that first. Sources read on 2026-12-14.

## Settings read from Google

- A site move is complete only when Googlebot has visited every URL on
  the old and new site at least once; the move happens per URL and
  there is no fixed crawl rate [S14048].
- Keep the redirects as long as possible, generally at least 1 year, so
  signals and links on other sites can transfer [S14048].
- Use server-side permanent redirects; send each old URL to its final
  destination; where chains cannot be avoided keep them to 3 hops, and
  fewer than 5 [S14048]. Googlebot itself follows up to 10 [S14006].
- Set up robots.txt on the new site before the move; if staging was
  blocked or noindexed, prepare the live versions; check that Search
  Console verification still works on the new URLs [S14048].
- Include images, videos, scripts and style files in the URL map
  [S14048].
- Change of Address: for a domain or subdomain move; not for www to
  non-www in one domain (use canonicals); it runs pre-move checks, shows
  a notice for 180 days, and redirects should stay at least 180 days,
  longer while Search traffic still arrives; keep paying for the old
  domain for at least a year [S14049].

## Advanced methods

1. Log-based URL list. Take 90 days of logs and Search Console to find
   URLs that were visited, not only URLs in the CMS; map them all.
2. Redirect test harness. A script reads the map, requests each old URL
   and checks status, final URL, hops (at most 1) and the 200 on the
   target; run on staging, at launch, and weekly for 8 weeks.
3. Parity crawl. Crawl old and new and compare title, H1, canonical,
   robots, hreflang, structured data and word count per mapped pair.
4. Phase by section where the platform allows, starting with a low-
   traffic section; it tests the process but is not representative of
   the whole move [S14048].
5. Monitoring grid: indexed URLs per template, 404 and 5xx counts, bot
   hits on old URLs, clicks per template, ranking set; read daily for
   14 days, then weekly.
6. Rollback line written before launch with numbers (see the numeric
   triggers in the playbook).

## Choosing

- Brief: same domain, same URLs, new theme. No redirect plan; run the
  parity crawl and the checklist. Why not a migration project.
- Brief: new domain. Per-URL map, Change of Address for each property,
  redirects for at least a year [S14048][S14049].
- Brief: HTTP to HTTPS or www change. Redirect rules and canonicals;
  not the Change of Address tool [S14049].
- Brief: restructure of URLs on the same domain. Map and redirects;
  one change at a time.
- Brief: merging two sites. Map each URL to its best match; drop pages
  with no match with a 410 or a section page and tell the client what
  is lost.
- Brief: launch date fixed inside a core update. Move the date or
  accept lost attribution; client decides.

## More traps

- Redirecting everything to the home page.
- Dropping redirects at 90 days because the report is quiet.
- Forgetting image and PDF URLs.
- Leaving staging noindex or robots rules on the live site.
