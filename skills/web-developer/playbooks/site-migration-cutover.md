# Playbook: site migration cut-over runbook

Verified: 2026-12-11

**Trigger**: a site moves to a new platform, host or URL pattern and
real traffic must follow without loss.
**Inputs**: baseline crawl, Search Console export, the 1:1 redirect
map, a staging site, the client's own host and registrar, the
client's own go-ahead.
**Output**: a cut-over with times, a rollback with a decision time,
14 days of checks for the client to run and a written close (4rz).

Related: [redirects and hreflang](../frameworks/structured-data-redirects.md),
[staging and rollback](../frameworks/staging-and-rollback.md),
[host and domain set-up](host-and-domain-setup.md),
[passkeys and prerender](../frameworks/prerender-and-passkeys.md).

## Principles

1. **One variable at a time.** Platform, URL pattern, redesign and copy
   rewrite each move on their own date; Google gives the same advice.
   [S209] A same-day redesign and copy rewrite is refused and sent to
   the operations-manager as scope: the migration goes first, changes
   to the look follow once traffic is steady. [judgment]
2. **Move when few people are there.** Weekday morning in the
   lowest-traffic hours, never Friday evening: a fault then waits a
   weekend with no staff. [S209][judgment] Freeze ads for the window.
3. **A rollback is written, with a decision time, before T0.**

## Baseline (T-14 days)

Crawl the old site fully and store with the date: every URL with
status, title, canonical, `hreflang` set, internal links in and out,
and traffic by URL from Search Console and analytics. [S209] Example:
4,100 URLs (2,300 English, 1,800 Arabic). Mark pages with traffic or
backlinks as protected. Done when the file is stored and the totals
match the sitemap within 2 %.

Build the 1:1 map (old URL, new URL, rule or exception). No chains,
permanent redirects (301 or 308). Test: crawl the old list against
staging. Pass: 100 % reach a 200 after one hop, zero 404s on
protected pages. [S209]

## Clock

"You" below is the client's own people on their site, or us on ours; we
hold no access to a client's site (4qt, 4rz).

- **T-14 d** (you): baseline, map, staging crawl; verify the old and
  new sites in Search Console.
- **T-7 d** (you): capacity check, as crawling rises after a move
  [S209]; the client tells the host.
- **T-72 h**: you freeze content and run the final crawl diff; the
  client lowers DNS time to live to 300 s.
- **T-24 h** (operations-manager): go or no-go; rollback owner named;
  ads frozen.
- **T-1 h** (client's user): full backup of the old site; their DNS
  export copied.
- **T0** (client's user): switch at the client's own provider with the
  owner's approval.
- **T+15 min** (you): smoke test home, forms, checkout, login,
  language switch, a 404.
On a client's site their people take every step below marked "you" or
"operations-manager" (4rz).

- **T+1 h** (you): crawl the old list (one hop, 200); live checks
  below; submit the sitemap.
- **T+2 h** (operations-manager): rollback decision time.
- **T+24 h, 72 h, 7 d, 14 d** (you): Search Console, logs for 404 and
  5xx, leads against baseline; written each time.

**DNS time to live.** A record cached for the old time to live (say
86,400 s) keeps resolving to the old host for up to that long. Lower
it at least one old period before T0, so T-72 h covers a 24 h record.
At 300 s most resolvers follow within minutes. After 7 stable days,
raise it again. [S118][judgment]

**Live checks at T+1 h.**
- `robots.txt` on the live host allows crawling; no staging `Disallow`.
- No `noindex` on templates; the staging HTTP authentication is gone;
  open a private page and a deep URL without a password.
- Canonicals self-reference the new URLs; `hreflang` sets reciprocal.
- Certificate valid for both `www` and the bare name; redirects for
  both and for http.
- Analytics and tag events fire once; consent banner shows first.
- Verification files and meta tags for Search Console survive. [S209]

## Registrar and DNS access

We never edit DNS (4rz). The client makes each change at their own
provider from our change list; copy every record before any change.
Never use a former agency's login, never take, store or use a client
password, and never ask for or hold an authorisation code or touch
ownership or contacts. If the
login belongs to a former agency, the client's authorised user
recovers or transfers the account by the registrar's own process, and
that comes before any date is fixed. [judgment]

## Rollback

Write: the trigger list, the decision time (T+2 h for hard faults),
who decides (the client; on our own site the operations-manager), and the steps
(the client makes any
DNS change). Hard triggers: 5xx
over 2 % of requests for 15 minutes, redirect test under 99 %, forms
or checkout failing, `noindex` or a block found live. Steps: restore
the old DNS records from the export (the client) (300 s time to live makes this
minutes), re-enable the old host, post a status note, keep the new
site on staging. Keep the old site running, read-only, for 30 days.
A traffic dip is not a hard trigger: rankings move for weeks after a
move [S209]; it goes to the monitoring rule.

## Passkeys and prerender

Passkeys tie to the domain; keep the same domain or test sign-in
afresh. Test password and code fallbacks, an account created before
the move, and a phone without a passkey. Prerender only safe pages;
every link must work as a plain link with the rules off. [judgment]

## Monitoring for 14 days

On a client's site their own people run this; we hold no access and
answer in the chat (4qt, 4rz). Daily for 14 days: Search Console
coverage and sitemap counts, logs for 404 and 5xx, ranking sample of 20
terms, leads against the baseline for the same weekdays. Trigger:
organic down over 20 % for 3 days: investigate redirects, canonicals,
speed and indexing first, tell the performance-lead, and the client
decides on rollback (on our own site, with the operations-manager). Done when
day 14 is written and
the old redirects are kept for at least 12 months. [S209]

## Failure modes

- Staging `noindex` shipped to live.
- DNS switched before the redirect test passed.
- Lowering time to live at T-1 h: caches hold the old record.
- Ads still pointing at old URLs, adding a hop to every click.
- Changing copy and design the same day, so a drop cannot be traced.

## Choosing

- **Big-bang cutover, or phased**: phased whenever platform, URLs and
  copy all change; a big bang only for a like-for-like move where the
  URL list does not change.
- **Redirects**: a one-to-one 301 map for every URL with traffic or
  links; a pattern rule only where the pattern is exact; never
  everything to the home page.
- **Time of the move**: a weekday morning when traffic is lowest for
  this audience, never Friday evening or before a sale.
- **Rollback trigger**: written before T0, with a decision time; roll
  back when a revenue path fails and the fix is not understood within
  15 minutes.
- **DNS first, or content first**: content on the new host verified by
  a hosts-file test, then DNS, then redirects; keep the old host,
  read-only, for 30 days.
- **Does not fit**: a move with no list of old URLs; build the list first.
- **Trap**: moving name servers and web host on the same day.
