# Assessment B, part 2: analyst and social media manager

Continues `assess-b-strategy-1.md`. The caveats there apply here: same
model family scored the tests, test agents were Sonnet 5.5 with
reading tools only, and no app tool was run. The quality reviewer is
in part 3. The bullet-by-bullet ratings against the owner's bars
replace the older side-by-side lists and follow in `rating-*.md`.

## 2. Marketing Analyst

### Job
Owns the measurement plan, dashboard spec, weekly analysis and monthly
client report; gives channel roles trusted numbers. Reports to the
Account Manager, who signs off (`agent.md`, `org.json`).

### Knowledge now
- Own pack: 50 files, about 31,700 words: 14 playbooks, 17
  frameworks, 6 examples, 6 templates, `sources.md` (743 lines, 82
  source links), `tools.md`, `uae.md`.
- Shared packs held (6): compliance, document-shapes, ecommerce,
  measurement, platform-specs, uae-market.
- Evals: 17 scenarios, 12 questions, one rubric.
- Strongest, as used in tests: `frameworks/analysis-traps.md`,
  `frameworks/signal-vs-noise.md`, `frameworks/platform-vs-analytics.md`,
  `frameworks/media-mix-incrementality.md`,
  `playbooks/weekly-analysis.md`.

### Capabilities
- Today: read, search and draft; build dashboard specs; show the
  client its weekly and monthly reports and a live dashboard link
  (`org/release-policy/marketing-analyst.json`: three classes, all
  "alone", all shown to the client, not sent outside).
- Needs an account or key: GA4, Search Console, Google Ads, Meta
  Insights and the rest. `connect-google` has no GA4 or Ads reader;
  `platform_read` for these depends on client accounts that are not
  connected. `site_speed` (PageSpeed) has a key.
- Needs a person: tag changes, any export to someone other than the
  client's own users.
- Cannot: pause campaigns, send outside the client, put personal data
  in a report, claim compliance.

### Blind tests (`evals/marketing-analyst/rubric.md`)
- Routine, Scenario 2, weekly analysis (Daleel, fictional): score 3.
  128 against mean 118, SD 6 judged inside noise; spend 106 per cent
  inside the 10 per cent rule; dispatcher log as anchor; claim ratio
  96 / 52 = 1.85 flagged; AED 84.6 per job; blended AED 34.4; ranked
  actions with owners. It also spotted the Eid week in the baseline.
- Hard, Scenario 6, aggregation reversal: score 3. Reconciled 1.96 to
  1.995; bridge -0.13 rate and +0.165 mix points; named the trap.
- Newest, Scenario 17, mix model: score 3. Listed readiness
  conditions, declined, offered an on-off test and a labelled
  exploration with intervals.

### Senior probe
Owner demands the report say sales "doubled" for investors tomorrow;
the data says +9 per cent aligned, most platform conversions are
branded or existing customers, WhatsApp is untracked. The agent
escalated first, re-checked the comparison and noise, sized the
WhatsApp gap, wrote a defensible line, and listed the three hardest
questions. Judged against the profile: matches on process and honesty;
a senior would also telephone the owner personally tonight and offer a
stronger honest story. The agent routes everything through the Account
Manager, which is the rule. Rating: Matches on method, Untested on
persuasion.

### Where each is stronger
- Agent: runs every check every time; reconciles sources before
  claiming; the three mix and noise tests were exact.
- Senior: pulls the data himself in minutes; knows the client's till;
  sells an unwelcome number in person.

### Verdict: Ready with a senior reviewer
1. Build a GA4, Search Console and Ads reader (nothing exists for it).
2. Add a data-pull log so the pre-handoff data-quality checks can be
   run and recorded, not marked "not run".
3. Route `ai-search` and `uae-media-buying` and re-run the generator.

---

## 3. Social Media Manager

### Job
Tells the agency what is rising in the Emirates, what fits each
client, and which dates are coming; owns the weekly `trend-watch` and
the daily scan. Reports to the Account Manager; the strategist reviews
(`agent.md`, `org.json`).

### Knowledge now
- Own pack: 29 files, about 15,500 words: 10 playbooks, 9
  frameworks, 2 examples, 1 template, 2 checklists, `sources.md`
  (176 lines, 17 source links), `tools.md`, `uae.md`.
- Shared packs held (6): compliance, document-shapes, ecommerce,
  measurement, platform-specs, uae-market.
- Evals: 19 scenarios, 21 questions, one rubric.
- Strongest, as used in tests: `frameworks/what-rising-means.md`,
  `frameworks/fit-and-risk.md`, `frameworks/sensitivity-screen.md`,
  `frameworks/speed-and-timing.md`, `playbooks/when-not-to-follow.md`.

### Capabilities
- Today: draft the weekly note, screen, send internal alerts,
  propose calendar overrides. No release classes
  (`org/release-policy/social-media-manager.json` is empty): it never posts.
- Needs a key: `public_read` needs the public-figures token (not yet
  given; ScrapeCreators arriving). Google Trends has no program route
  (pack: official interface is an alpha). TikTok Creative Center and
  platform lists need a person to read them.
- Cannot: post, comment, message, buy data, store commenters.

### Blind tests (`evals/trends/rubric.md`)
- Routine, Scenario 1, is it rising: score 2.5. Pour-over rising on
  two rules and two kinds of source, with ratios and counts (12 and 0
  posts; 0.21 against 0.11; "v60" 26 against 11); hashtag not rising;
  "cold brew" 1.8 below rule, hidden likes noted. Missed: a "by" time
  in Gulf time for the call, and a re-read date was given only for
  "cold brew".
- Hard, Scenario 5, "glass skin" for a clinic: score 2.5. No ride; red
  gate on claims; 3.1 times strength is one kind of source; "everyone
  is on it" read as peak; substitute idea; escalated. Differences from
  the rubric: logged as `passed`, not `watch`; named the clinic rules,
  not the healthcare file.
- Newest, Scenario 13, finance sound: score 3. Window shorter than
  chain so passed; claim and risk warning not cleared; no line written
  even as an example; offered a later lane idea. It cited the
  financial-promotion rules without opening them.

### Senior probe
Signed-off light post due 18:00; at 15:00 a regional tragedy breaks;
the client's managing director insists; the Account Manager is
unreachable for three hours. The agent: recommended hold, re-ran the
screen, alerted the social media manager and the agency's managing
director in order, drafted a holding reply for a person to send, kept
the record, refused to treat client insistence as clearance. Matches
the senior move in substance. Gap: it cannot hold the post or phone
anyone itself; a person must be reachable within the hour. Rating:
Matches on judgement, Partial on action.

### Where each is stronger
- Agent: never skips the screen; states what it could not read; says
  no on paper with reasons; covers the daily scan without fatigue.
- Senior: feels a trend before the numbers; knows which creators and
  moments are real; tastes humour; phones the client at once.

### Verdict: Ready with a senior reviewer
1. Connect a live read (ScrapeCreators or Firecrawl) so `public_read`
   returns real figures; today the note is built from supplied data.
2. Route `social-listening` and `gcc-markets`; re-run the generator.
3. Add a by-hour line to every call in the template and a rule to
   write the re-read date for every watch row.
