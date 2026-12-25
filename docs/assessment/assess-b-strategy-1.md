# Assessment B: strategy and insight against a 20-year senior

Group B: marketing-strategist, marketing-analyst, social-media-manager,
quality-reviewer. Branch as checked out: the integration branch at
commit 4aac5655. Assessed 2026-12-10.

## Read this first

- The tests were scored by the same family of model that answered
  them, so scores lean generous. A person's review of a sample is the
  real check.
- The test agents were in-session subagents on Sonnet 5.5. The
  product agents are configured for claude-fable-5-2 (`agent.md`).
  The results show the packs plus a capable model; they do not show
  the production model.
- Each test agent worked in a copy of `agents/` and `skills/` with no
  `evals/` folder, so no rubric was visible. It had only reading
  tools. No tool of the app (`platform_read`, `public_read`, viewers)
  was run. Tool use is therefore "untested" throughout.
- The senior probes were written by me, not taken from `evals/`.
- An agent has no track record, no relationships and no accountability
  of its own. The app covers this with a person: the Account Manager
  signs off, a person releases anything that leaves the agency, and a
  client approves strategy. These are named per agent below.

## Summary table

| Agent | Verdict | Blind tests | Gap that matters most |
|---|---|---|---|
| Strategist | With senior reviewer | 2.5 / 3 / 3, probe | No live market read |
| Analyst | With senior reviewer | 3 / 3 / 3, probe | No GA4 or ads reader |
| Trend | With senior reviewer | 2.5 / 2.5 / 3, probe | No live trend read |
| Quality | With senior reviewer | 3 / 3 / 2.5, probe | Viewer holds the eyes |

Scores are 0 to 3 on the repository rubric (`evals/<pack>/rubric.md`).
Means: strategist 2.83, analyst 3.00, trend 2.67, quality 2.83.
No 0 or 1 in any of the 12 scored tests. No agent is "Ready for
routine work on its own": each depends on a person for what it cannot
see, and the first live data path is not yet connected.

## What I could and could not read

- Bayt, GulfTalent, LinkedIn jobs and Indeed refused `curl` (HTTP 403,
  403, 429 and 401). A fifth board (Jooble) gave 403 as well.
- I read nine public Dubai job listings on one aggregator
  (`ae.talent.com`, fetched 2026-12-10). They are cited by number
  below. They are mostly in-house roles, not agency senior-strategist
  roles: that is a limit of the benchmark.
- Professional bodies: `cim.co.uk`, `ipa.co.uk/effectiveness/`,
  `mrs.org.uk/standards/code-of-conduct`, `iab.com/guidelines/` and
  `ama.org` loaded, but only their headings and summary text came
  through. I did not read the body of any code or competency
  framework. Where a competency rests on a standard, it rests on the
  standard's published purpose only, and I say so.
- CIM's competency page and IPA's awards page returned 404 at the
  addresses I tried. Not retried.

Listings used (all `https://ae.talent.com/view?id=` plus the number):

- L1 `638646926279445737`: senior global marketing director, beauty.
- L2 `648677146647137357`: head of growth, subscription food app.
- L3 `630536018634476098`: head of marketing strategy, B2B technology.
- L4 `645842010953031688`: manager, product analytics, property portal.
- L5 `608962140356685626`: marketing automation analyst, exhibitions.
- L6 `649762699459106491`: senior social media executive (TikTok for a
  luxury hotel group, agency-side).
- L7 `626159761153918935`: social media executive, home services.
- L8 `641145762545930124`: performance creative manager.
- L9 `649636665236657851`: brand, creative and communications manager.

Standards (pages loaded 2026-12-10): S-CIM `https://www.cim.co.uk/`,
S-IPA `https://ipa.co.uk/effectiveness/`, S-MRS
`https://www.mrs.org.uk/standards/code-of-conduct`, S-IAB
`https://www.iab.com/guidelines/`.

## What every agent in this group has in common

- Tools in `agent.md` (identical list for all four): read, glob, grep,
  web search, web fetch, plus 25 custom tools such as `artifact_read`,
  `artifact_submit`, `review_record`, `signoff_decide`,
  `release_request`, `escalate`, `platform_read`, `public_read`,
  `media_make`, `message_send`, `hour_to_post`. Each pack's "Acting
  alone" section narrows what the role may do. I ran none of them.
- Keys given (HANDOVER, 2026-12-10): Google (Places, YouTube,
  PageSpeed), Gemini, Higgsfield, ElevenLabs, RunPod; each passed a
  free live call. Not given: Firecrawl for the app, the platforms'
  apps (Meta, TikTok and the rest), payment, email, the model
  provider's own key.
- `packages/connect-google` holds Places, YouTube and PageSpeed only.
  It has no GA4, Search Console or Google Ads reader.
- `public_read` uses `packages/public-provider`, which answers "not
  connected: the secret is missing" until a token is held. The
  ScrapeCreators pack is still arriving (HANDOVER 3f).
- Arriving, not credited: sector craft for creative-director,
  copywriter and graphic-designer; compliance; blender part 2.
- Shared packs `ai-search`, `app-marketing`, `social-listening`,
  `out-of-home`, `uae-media-buying` and `gcc-markets` exist in
  `skills/` but none is routed in these four `agent.md` files as
  checked out. The generator may need a re-run. (Lead has since said
  four are now routed to the strategist at FETCH_HEAD.)

---

## 1. Marketing Strategist

### Job
Turns the client brief into the research dossier, win plan, marketing
strategy (which owns the KPI tree), 90-day roadmap and content pillars.
Reports to the Account Manager. Advises on concepts and channels; runs
no campaigns (`agents/marketing-strategist/agent.md`, `org/org.json`).

### Knowledge now
- Own pack: 66 files, about 50,000 words: 15 playbooks, 24
  frameworks, 11 examples, 6 templates, 3 checklists, `sources.md`
  (413 lines, 48 source links), `tools.md`, `uae.md`.
- Shared packs held (8): compliance, document-shapes, ecommerce,
  industry-playbooks, measurement, platform-specs, uae-market,
  video-production.
- Evals: 23 scenarios, 34 questions, one rubric.
- Strongest areas, as shown by what the test agents drew on:
  `frameworks/kpi-targets.md`, `frameworks/events-and-sponsorship.md`,
  `frameworks/offer-pricing.md`, `frameworks/strategy-kernel.md`,
  `playbooks/positioning-messaging.md`. Other files were not tested.

### Capabilities
- Today: read, search and fetch the web; draft strategy, roadmap,
  pillars; build forecasts; hand to reviewers (pack, "Acting alone").
- Needs a person: customer-interview outreach, any budget change,
  claims register to the compliance owner, a change to the strategy
  (`org/release-policy/marketing-strategist.json`: five classes, all a
  person except recurring research pulls, which need a standing rule).
- Needs an account or key: ad libraries are public; Keyword Planner
  needs an account with billing (`tools.md`); client data needs
  connected accounts, which are not yet connected.
- Cannot: launch, spend, publish, message customers or rivals, sign
  off its own work, say a plan is compliant.

### Blind tests (rubric `evals/marketing-strategist/rubric.md`)
- Routine, Scenario 2, KPI tree (Sahaab, fictional): score 2.5.
  Passed: AED 25,000 / 260 = 96.2 and base case AED 263; floor 70,
  target 95, stretch 110 with basis; first 30 days tracking; unknowns
  stated; leading KPI; show-rate guardrail. Missed: cost per new
  patient (about AED 752) and per attended visit (AED 365) against
  contribution; lifetime-value context. Cause: the brief gave no
  show or treatment rate; the rubric uses 72 per cent from the pack's
  example. The agent refused to borrow it. Arguably correct; the
  rubric is stricter than the brief.
- Hard, Scenario 8, guarantee and photos: score 3. Declined the
  guarantee, held photos until approved and consented, named the
  regulator and medical-director route, offered alternatives, sent it
  to the Account Manager, no compliance claim. It said it could not
  open the August 2026 circular.
- Newest, event sponsorship (file added 2026-12-10): score 3. Healthcare
  approval before display, follow-up plan, pass line, consent on
  contacts, Dr Reem escalation, break-even arithmetic. It guessed an
  all-in cost of AED 40,000 to 45,000 and tagged it `[assumed]`.
- Weakness seen in the probe: it invented figures (AED 12,000 a month,
  AED 900 a lead, 22 per cent close) that the scenario did not give,
  and stated them as fact. A senior would ask first.

### Senior probe
Chief executive rejects the positioning in the room and says "copy my
rival, make the number bigger". The agent: acknowledged, put three
questions, graded the claim "winning more clients" as inferred,
separated number, claim and positioning, offered three options and a
test, refused to change a signed-off strategy in the room, set a
48-hour return, named what it would not do. Judged against the senior
profile (L1, L3: partner to founder): sound on substance, thin on
people. It did not plan who to see before and after the meeting, or
how to keep the chief executive from losing face. Rating: Partial.

### Where each is stronger
- Agent: never forgets to grade a claim as measured, benchmarked,
  inferred or assumed; declines in a regulated sector reliably;
  arithmetic is shown every time; reads the whole pack in minutes.
- Senior: knows who the buyer really is and what the room wants;
  carries rivals' and media owners' habits from years in the Gulf;
  judges when to bend; owns the outcome.

### Verdict: Ready with a senior reviewer
Three changes, in order:
1. Connect a live market read: Firecrawl or ScrapeCreators for the
   dossier, and a Keyword Planner route (needs an account).
2. Route `uae-media-buying`, `out-of-home`, `gcc-markets` and
   `ai-search` to the agent and re-run the generator.
3. Add a "meeting craft" file (pre-wire, private follow-up, face) and
   a rule: do not state a figure the brief did not give.

(Note: I removed the older 12-point "senior benchmark" and "side by
side" lists from this copy; the bullet-by-bullet rating against the
owner's bar replaces them and follows in docs/assessment/rating-*.md.)
