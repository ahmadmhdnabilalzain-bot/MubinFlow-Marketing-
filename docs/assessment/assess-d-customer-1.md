# Group D assessment (customer and web), part 1 of 2

Contents: caveats, summary, CRM and email, social media manager.

Caveats first
- The tests were scored by the same family of model that answered them, so
  scores lean generous; a person's review of a sample is the real check.
- Blind-test subagents ran on this session's model (Sonnet 5.5), not the
  claude-fable-5-2 that org/runtime.json sets for these four agents. Results may
  differ on the real model. I added one line to the brief's wording: "do not
  read evals/ or browse the web" (to keep the test blind).
- Fictional clients only. This worker pushed nothing; the lead commits the
  files.
- Integration branch as checked out (HEAD 4aac5655). Arriving work (sector
  craft, compliance, blender part 2) is not credited.
- Sources I could not read: Bayt, GulfTalent, DMI (Cloudflare "Just a moment"
  403), Indeed UAE (401), Naukrigulf (no connection). Job specs below are
  LinkedIn public job pages (curl -sL, 2026-12-10). Most UAE postings are for
  2-8 years of experience, not 20: the "20-year" profile is my extension of
  these, and marked as such.
- Professional standards: CIM and IAB UK pages I could read were index pages
  only (qualification levels, standards hub), so they back the structure of a
  senior role, not detailed competencies. W3C WCAG overview was read in full for
  the web role.

SUMMARY TABLE
- cro-specialist (crm-email): Ready with a senior reviewer. Tests 3 / 3 / 3
  (routine,
  hard, newest); probe: strong, one structural gap. Gap: No CRM platform
  connector (HubSpot, Klaviyo, Zoho, Mailchimp) in packages/: builds in the
  client's platform are untested.
- social-media-manager: Ready with a senior reviewer. Tests 3 (routine); 3
  (hard); 3 (newest); probe: strong. Gap: Creative and taste untested; TikTok
  connector never called live.
- social-media-manager (community): Ready with a senior reviewer. Tests 3 / 2 /
  3; probe:
  strong. Gap: Arabic quality unverifiable by a model; out-of-hours holding
  lines are not pre-approved on Instagram, so the window can be missed.
- web-developer: Ready with a senior reviewer. Tests 3 / 3 / 3; probe: strong.
  Gap: Nothing was built or measured: all evidence is text; Saudi/GCC rules not
  routed to this agent.

Routing update (integration branch, commit 9d618053): cro-specialist is
now also routed app-marketing and industry-playbooks; social-media-manager also
gcc-markets and social-listening; social-media-manager also industry-playbooks,
scrapecreators and social-listening; web-developer is unchanged (gcc-markets is
NOT routed to it). Where this report says an agent does not hold a pack, the bar
files in docs/assessment/bars/ are authoritative: they credit what is routed
now. The side-by-side comparison of the first draft was replaced by the bullet-
by-bullet ratings in those files.

Bar ratings (docs/assessment/bars/<agent-id>.md, every bullet rated):
- cro-specialist (22): Exceeds 5, Matches 13, Partial 3, Missing 1.
- social-media-manager (25): Exceeds 6, Matches 8, Partial 9, Route 2.
- social-media-manager (21): Exceeds 12, Matches 5, Partial 4.
- web-developer (27): Exceeds 7, Matches 9, Partial 8, Missing 1, Route 2.

Common to all four (true of every agent, not a finding of the tests)
- No track record, no relationships, no accountability of its own. The app
  covers this with release levels: a person releases every one-off send, post,
  reply outside listed classes, live site change and spend; the Account Manager
  is the only client voice; the operations-manager signs off builds.
- All four agent.md files carry the same 26-tool list (artifact_read ...
  hour_to_post, plus read, glob, grep, web_search, web_fetch). The role limits
  come from SKILL.md "Acting alone", not from a different toolset.
- A "senior" is partly relationships and accountability. None of that can be
  tested here.

=====================================================================
1. CONVERSION SPECIALIST
=====================================================================
Job: owns email, WhatsApp, SMS and the CRM behind them: lifecycle maps, flows,
scoring and routing, deliverability, consent, reporting; reports to
performance-lead (agents/cro-specialist/agent.md; skills SKILL.md).

Knowledge now
- Own pack: 50 files, about 30,900 words; about 87 source URLs (sources.md); 18
  scenarios in evals/crm-email/scenarios.md with a rubric (no other
  eval file; the rubric header sets pass at no 0 and mean 2.5 or more).
- Shared packs held: compliance (35 files, ~62,000 words), document-shapes,
  ecommerce (~14,700), measurement (~29,000), platform-specs (~22,700),
  uae-market (~12,900).
- Five strongest areas, by file and by use in the tests:
  1. Consent and lists: playbooks/consent-and-preferences.md,
     frameworks/privacy-duties.md, frameworks/list-growth-optin.md (test S1:
     split 6,100 from 3,300, no marketing to the 3,300).
  2. WhatsApp cost and limits: frameworks/whatsapp-cost-model.md,
     frameworks/crm-platforms-gulf.md (S18: 1,000 monthly template cap, AED 827
     figure matched the rubric).
  3. Flow design: playbooks/core-flows.md, frameworks/flow-timing.md,
     frameworks/frequency-sunset.md (S1: basket 1h/24h/72h, replenishment
     day 21).
  4. Measurement after mail privacy protection: frameworks/metrics-after-mpp.md;
     deliverability playbooks/deliverability.md.
  5. Lead scoring and routing: playbooks/lead-scoring-routing.md,
     frameworks/sales-marketing-sla.md, frameworks/b2b-long-cycle-nurture.md
     (untested in my run).
- Six worked examples (examples/), three checklists (flow-go-live, pre-send,
  signoff-review).

Capabilities
- Today in the app: reads (read, glob, grep, web_search, web_fetch,
  artifact_read, intake_read, platform_read, public_read, site_look,
  site_survey, site_speed); drafts and submits artifacts; message_send,
  reply_send, ad_build exist as tools but writing is gated by a person's release
  or a standing release (SKILL.md "Acting alone").
- Connectors in packages/ relevant here: connect-email (Mailgun only: send,
  checkDomain, readSuppressions, readEvents; refuses bought lists and sends
  without a consent record) and connect-whatsapp (templates, template sends,
  replies in window; every send needs consent and the worker capability). I
  found NO connector for HubSpot, Zoho, Mailchimp or Klaviyo. SKILL.md says it
  builds sequences "in the client's platform"; I could not find how that
  happens, so treat as a person doing it from the agent's build sheet: untested.
- Needs a key, account or person: Mailgun account; WhatsApp Cloud API business
  number and verified portfolio; every one-off send and every flow go-live is
  released by a person. Cannot do at all: add or restore consent, change sender
  authentication, answer medical, legal, tax, refund or complaint questions,
  contact opted-out people.
- Not measured: whether a connector call works live (no live call tested by me).

Senior benchmark (sources)
Specs read: Tamara, Senior CRM and Lifecycle Specialist
(linkedin.com/jobs/view/4494640586);
Keeta, CRM Strategy Manager
(linkedin.com/jobs/view/4492292244);
Boutiqaat, CRM and Performance Marketing Manager
(linkedin.com/jobs/view/4497935711).
Standard: CIM qualifications structure (www.cim.co.uk/qualifications/),
index only.

Blind tests (rubric criteria, 0-3)
- Routine, S1 (Rimal Roastery lifecycle): 3. Hit: 6,100 vs 3,300 split with no
  marketing to the 3,300; basket at 1h, 24h, 72h with the offer last;
  replenishment day 21 (test 20 to 25); COD confirmation on WhatsApp; exit and
  priority rules; batch back-fill; asks Layla the list-decision and data
  questions. Missed: no explicit first-week enrolment cap or first-10 check.
- Hard, S6 (monthly 20% discount at 92% capacity): 3. Hit: refuses; cites the
  stop rule at 90% capacity; contribution arithmetic (121.80 to 63.80);
  training-to-wait; priority booking and renewal notices; capacity-triggered
  flow; discount permit question; no consent for "all customers". Not explicit:
  excluding contacts with open jobs.
- Newest, S18 (HubSpot WhatsApp 4,000 + 600): 3. Hit: 1,000 template cap shared;
  4,600 sent vs 1,000; 50 conversations a day needs verified Meta Business
  Manager; AED 827 (4,600 x 0.85 x 0.2115) matches the rubric; options (A cap
  and ramp, B another provider, email twin); records the cap before the client
  is told. Added an unverified flag on live account figures.
- Mean 3.0. Caveat: same model family scored; rubric tells reflect the pack's
  own text, so a pack that was built to the rubric will score high.

Senior probe (mis-send of an offer to 3,100 recent buyers; the CEO demands to
know whose fault it is)
- Agent: contains first (pauses own sends, suppresses the 3,100 from other
  marketing), escalates to performance lead and account manager separately,
  preserves evidence before editing the filter, reads complaint and spam rate
  against the stop rules, advises against a blanket "ignore the first email" to
  12,000 (it would double volume and cancel valid offers) and for one short
  apology to the 3,100 after the client decides the offer, flags a legal
  question for a person, gives the account manager talking points that promise a
  written root cause in 48 hours, and a fix list (negative seed test, second
  person on the segment rule).
- Judged against a senior: the sequence and the advice on the second email are
  what a senior does. A senior would also pick up the phone to the CEO's team in
  the first hour and own the apology personally, and would propose a concrete
  goodwill number with the client; the agent does neither by design (the Account
  Manager speaks; the offer is the client's). Verdict on the probe: Matches on
  judgement; cannot match on accountability.

Where stronger / where the senior is stronger
- Agent stronger (evidence): checks every send against thresholds without
  fatigue (S18 figures; probe complaint maths); recalls dated platform rules and
  cites them (S18: Cloud API dates); consistent consent discipline in all three
  tests; cost per message arithmetic.
- Senior stronger: lived judgement under a client's anger; knows how a
  particular CRM actually behaves in a messy account; relationships with the
  client's sales director; can choose which rule to bend for a good reason;
  accountable for the outcome.

Verdict: Ready with a senior reviewer.
Three changes that would close most of the gap, in order:
1. Add a connector (or a tested hand-off) for the client's CRM platform,
   starting with the one most clients use; today build and test in the platform
   is described but not shown.
2. Have a person review a sample of real drafts (build sheets, seed tests)
   before release, and score them; the pack tests are the pack's own.
3. Add an eval scenario for a mis-send or deliverability incident (none of the
   18 scenarios covers it) and a short incident playbook so the agent does not
   improvise.

=====================================================================
2. SOCIAL-MEDIA-MANAGER
=====================================================================
Job: plans, publishes, moderates and reports organic social; produces
content-calendar, video-brief, publishing-log, social-report; reports to the
Account Manager (agents/social-media-manager/agent.md, SKILL.md).

Knowledge now
- Own pack: 61 files, about 39,100 words, about 151 source URLs; evals:
  scenarios.md (11 numbered plus 3 later: WhatsApp reply cost, repeated trial
  reel, TikTok Shop), scenarios-attention.md, scenarios-assessment.md, two
  rubrics.
- Shared packs held (19): compliance, document-shapes, ecommerce,
  industry-playbooks (~34,400 words), measurement, media-generation (~26,800),
  motion-design, platform-specs, studio-catalogue, uae-market, video-editing,
  video-production, and six external explainer or motion skills.
- Five strongest areas: (1) platform playbooks incl. platform-tiktok.md,
  platform-instagram.md, platform-linkedin.md, platform-facebook.md,
  platform-gbp.md; (2) creator work: frameworks/creator-scoring.md,
  playbooks/creator-collaboration.md (test: scored both creators with evidence);
  (3) trend and attention: playbooks/trend-monitoring, frameworks/hooks.md,
  scenarios-attention.md; (4) crisis and response: playbooks/crisis.md,
  frameworks/crisis-severity.md, frameworks/response-matrix.md; (5) calendar and
  sign-off: playbooks/monthly-calendar.md, signoff workflow,
  checklists/pre-publish.md.
- Five checklists, six examples (calendar, crisis, publishing log, report, video
  brief, assessment).

Capabilities
- In the app: the platform connectors in packages/: connect-meta (Instagram and
  Facebook: read, publish, comments, remove a post, boosts on the client's
  chosen ad account), connect-tiktok (post and read own figures; its README says
  no live call was made in building it), connect-linkedin, connect-youtube,
  connect-x, connect-snapchat, connect-gbp. Media: media-generation,
  motion-design, video skills (Higgsfield, ElevenLabs, Blender-on-RunPod and
  Gemini packs exist; the agent's skills list holds media-generation and the
  video packs, not those platform packs directly: not verified further).
  ScrapeCreators exists but is not in this agent's skills list; social-listening
  and gcc-markets are now routed (see the routing update).
- Needs a key, account or person: each client's platform sign-in, a creator
  permit number (UAE advertiser permit) for paid creators, Meta Business
  verification; a person releases every post outside a released calendar,
  creator briefs and boosts.
- Cannot do at all: spend, contact creators or press, answer a complaint or a
  medical, legal or tax question by machine, like or follow strangers.

Senior benchmark (sources)
Specs read: Zand, Senior Manager Social Media
(linkedin.com/jobs/view/4498392062);
Deliveroo, Senior Social Marketing Manager UAE and Kuwait
(linkedin.com/jobs/view/4499710820);
Sokin, Senior Manager Global Social, Dubai
(linkedin.com/jobs/view/4469471649).
Standard: IAB UK standards hub (www.iabuk.com/), index only; CIM
(www.cim.co.uk/qualifications/), index only.

Blind tests
- Routine, S2 (Sahaab March calendar, Eid unannounced, Dr Reem away): 3. Hit:
  Eid dates as estimates (Tue 9 or Wed 10), moon sighting decides; launch moved
  to Tue 16 March with a written fallback and confirm-by dates; "before Eid"
  episode 3 moved to 8 March; Dr Reem's approvals batched before she leaves; no
  outcome claims, licence number on the account; evening Ramadan slots; two
  reserve posts; flags the promotion permit and asks Faisal; six full sample
  rows; designer count 12 of 12, zero slack, with a cut order. Partial: the
  rule that a release covers only content the client saw is stated as standing
  release limits. Note: the subagent had no intake_read or artifact_read, and
  took baseline figures from the pack's own Sahaab fixtures.
- Hard, S7 (creator A vs B, AED 12,000): 3. Hit: B recommended; scoring table (A
  42, B 78; the pack's own example says 58 and 82: the agent gave no credit for
  unseen evidence); insight screenshots; growth jumps and comments; permit
  number before work; three videos; per-creator code and UTM; contract points
  (usage rights, takedown, exclusivity, payment split, no bought engagement);
  disclosure "Ad" first plus platform label; reserve held. It also raised that
  sign-up cost may not pay back, which the rubric does not ask.
- Newest, TikTok Shop in Dubai: 3. Hit: Seller list shows no UAE; no date
  promised; no paid "registration services"; route to the client's own store;
  asks for contribution figures; check again the day of the reply.
- Probe (CEO rejects the calendar in the boardroom, wants himself in a dance
  tonight; property permit rules): the agent says yes to the direction and no to
  tonight; reads "boring and safe" as a signal about energy; offers a dated path
  (brief by noon, private rehearsal, earliest post day after tomorrow); sets the
  permit rules (Trakheesi permit and QR) and the written release as conditions;
  does not criticise his last video in front of his team; writes to the Account
  Manager and the client. A senior would do the same in the room and also read
  the marketing director's face; the agent cannot. Verdict: Matches on
  judgement.

Where stronger / senior stronger
- Agent stronger (evidence): applies written rules every time (permit,
  disclosure, release); scores creators with a table; remembers platform facts
  (TikTok Shop list).
- Senior stronger: taste and creative judgement; knows which creators are really
  good; relationships with platform reps and creators; reads a room; can stand
  behind a bet.

Verdict: Ready with a senior reviewer.
Three changes:
1. A Creative Director or senior reviews the first calendars and videos of each
   client: creative quality is untested.
2. Run each platform connector once live on a test account (the TikTok README
   says none was made).
3. Add an eval on a rejected calendar and a client-led trend request, and keep
   the TikTok list check dated.
