ROLE: WORKER

# Brief: tool mastery units T1 to T4 (4gs, 4gt)

Your kickoff message names your unit (T1, T2, T3 or T4). Do only that
unit. Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch
`claude/u-tool-<t1|t2|t3|t4>` from
`origin/claude/adoring-franklin-htqrwx`. Push only there, at least
every 30 minutes. Open no pull request. Time limit 180 minutes;
check `date -u`. Progress line to the lead at 90 minutes, report at
the end, both with `send_message`. Run `pnpm install
--frozen-lockfile` once.

## Why

Read `LEDGER.md` 4gs and 4gt first. An agent's command of a tool must
be in a pack it loads, at the level of the best practitioner alive:
no human uses the tool better. A recent inventory found these tools
thin: the agents depend on them, but the packs hold capability
summaries, not the tool itself. `skills/ppc-specialist/playbooks/
meta-campaign-build.md` (merged today) is the model of the depth
wanted: setting by setting, each with Decision rule, Default, Depart
when and Trap, sourced and dated, with a checker script.

## Common done-when (every unit)

1. Every setting, option and limit that matters for the agency's use,
   from the vendor's own current documentation, dated 2026-12-13, with
   a source id in the pack's `sources.md`. A claim the vendor page
   does not support is marked `[unverified]` or left out.
2. The advanced methods the best specialists use, with sources
   (vendor blogs and engineering posts, recognised specialists), and
   the failure modes.
3. A playbook an agent follows from brief to hand-in, with a quality
   gate, plus worked examples for invented UAE businesses (clinic,
   café, salon, shop, gym, home services or a B2B firm).
4. One script under the pack's `scripts/` that checks a plan or
   export for conflicting or weak settings, with a `.test.mjs` beside
   it (two cases each, one an edge).
5. At least 30 technical questions with keys in `evals/<pack>/`, a
   third at expert depth (4gs: no hands-on task).
6. Router lines in the holders' SKILL.md files named below (within
   250 lines each).
7. `tools/landed-<unit>.test.mjs` (t1 to t4) proves 1 to 6 are present
   and linked.

Rules: UAE only (4fq); no claim of compliance or certification;
British spelling; lines at most 80 characters; files under about 300
lines; no client names; do not run `npm run gen`. Owner rules in
force: price is cost x 5, campaigns x 20, ad spend the client's own
(4gr); the agency never answers DMs or WhatsApp (4gj); nothing goes
to the owner, the managing director settles (4gi).

## T1. Zernio (publishing and Connect)

`LEDGER.md` 4go, 4gl, 4gq: Zernio is the route for connecting client
accounts and for the scheduling service. New shared pack
`skills/zernio/` (add its entry to `org/packs.json` as `elevenlabs`
has one): accounts and Connect flows per platform, the scopes each
asks for, posting per platform (formats, sizes, captions, first
comment, carousels, reels, stories, threads), scheduling and queues,
time zones (Asia/Dubai), rate limits, errors and retries, webhooks,
analytics it returns, pricing per account, and what it cannot do
against each platform's own interface. Read `docs/plan/
app-connect.md` and `skills/social-media-manager/playbooks/
scheduling-service.md` and keep them consistent. Holders:
social-media-manager, community-manager, account-manager.

## T2. Google Tag Manager and GA4 administration

Pack `skills/measurement/`: GTM web and server containers (tags,
triggers, variables, data layer, consent mode v2 and its UAE use,
preview and debug, versions and environments, server-side tagging
and first-party cookies), GA4 admin (data streams, enhanced
measurement, retention, attribution settings, conversions and key
events, audiences, BigQuery link, filters, cross-domain, reporting
identity, thresholds). Holders: marketing-analyst, web-developer,
cro-specialist.

## T3. TikTok, Snapchat and Google Ads at Meta's depth

Pack `skills/ppc-specialist/`: a build playbook per platform in the
shape of `meta-campaign-build.md`: TikTok Ads Manager (objectives,
Smart+ against manual, placements, targeting, Spark Ads, pixel and
Events API, bidding, creative specs), Snapchat Ads (objectives,
goals, Snap Pixel and CAPI, audiences, placements, bidding), Google
Ads (Search, Performance Max, Demand Gen, YouTube; match types,
negatives, bidding strategies, asset groups, conversion setup,
enhanced conversions, Editor). Extend
`scripts/check-meta-build.mjs` or add one checker per platform.
Holders: ppc-specialist (Router), performance-lead.

## T4. SEO and CRO tooling

Packs `skills/seo-specialist/` and `skills/cro-specialist/`: Google
Search Console (every report and setting, URL inspection, indexing,
sitemaps, removals, page experience, the API and its limits), crawl
audits (Screaming Frog settings and a free alternative), keyword and
competitor data (Keyword Planner, and the data routes in
`skills/google-data/` and `skills/scrapecreators/`), PageSpeed and
Lighthouse, structured data testing, Bing Webmaster Tools; for CRO,
Microsoft Clarity (setup, masking, heatmaps, recordings), test
platforms and the statistics they use. Holders: seo-specialist,
cro-specialist.

## Scope

In: the pack(s) named for your unit, their `evals/`, the holder
SKILL.md Router lines named, `org/packs.json` (T1 only), and
`tools/landed-<unit>.test.mjs`. Out: everything else, including the
other units' packs.

## Checks

`node tools/validate-pack.mjs --all`, `node tools/check-org.mjs`,
`node tools/check-lines.mjs`, `node --test tools/*.test.mjs`,
`node --test skills/*/scripts/*.test.mjs`.

## Report

Branch and tip; files added; sources read and dated; what could not
be read and why; each check's last line; what the brief got wrong.
