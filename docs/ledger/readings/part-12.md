# Ledger readings, part 12 (4lu to 4ox)

The lead's text and the full original of each entry as it stood in
LEDGER.md before the second 4uh pass. The ledger keeps the owner's words.

### 4lu. Keep an existing brand; no logo, logo first (owner, 16 Dec)

- **Owner**: if the client has a brand, we maintain it: logo,
  colours and the rest carry on; we never change an existing brand.
  If the client has no logo, we direct them to the logo service
  first, and the website is built from that logo.
- **Decided by the lead**: the intake records the brand source:
  "existing" (logo file, colours, fonts, tone taken from the client
  and their current site, confirmed by the client) or "none". With
  "none" the website job cannot reach concepts until a logo job is
  delivered and approved. Every concept and design must use the
  recorded logo and brand colours; a concept that changes them is
  refused. A full brand-guidelines document is required only when
  the client bought one.

### 4lv. The chart matches the code exactly (owner, 16 Dec)

- **Owner**: the chart has to be as perfect as the code; until it
  is, the job is not done.
- **Found by the lead**: the chart was generated, but whether a step
  was "in code" was hand-written in `tools/lib/flow-map-spec.mjs`
  and went stale after the day's merges with no test failing.
- **Decided by the lead**: every requirement on the chart names the
  file, export and test that do it; the generator checks each one
  and marks a step built or missing by itself. A test fails when a
  named file, export or test is gone, or when the chart file is
  older than the code. The page is drawn from the chart file only.

### 4lw. No per-website budget is set (owner, 16 Dec)

- **Owner**: there is no budget per website; a figure of 100 USD
  quoted in a worker report was a guess, not a decision.
- **Decided by the lead**: no budget figure is recorded or enforced
  per website. Per-run caps for live tests stay the lead's call.

### 4lx. The chart is a flowchart of the real paths (owner, 16 Dec)

- **Owner**: like an organisation chart, with arrows: inquiry, intake
  chat, then a split: has a website or not. With a website, every
  step after it, to payment, final delivery and the domain connected.
  Without one, a second split: has a logo or not. No logo: we send
  the client to the logo service (a link) first; with a logo the
  chat carries on, then the council and the rest, to payment and
  delivery. Every step is labelled with the agent doing it; every
  loop is drawn, and every approval shows who it goes to. It is not
  a picture: it is the code.
- **Decided by the lead**: each split, loop and approval on the chart
  is read from the code that makes it (the lifecycle's conditions,
  the loops' gates, the sign-off fields), never drawn by hand; a
  path the code lacks is drawn red as missing (4lv).
- **Owner, later**: a client with a website already has a logo; do
  not read the owner's words literally where logic fills the gap.
- **Decided by the lead**: on an upgrade the brand is read from the
  current site (logo, colours, fonts) and the client confirms it;
  the logo question is asked only on a new site. An upgrade recorded
  with no brand is refused unless the site survey itself found no
  logo on the site.

### 4lz. "Do you have a website?" is the first question (owner, 16 Dec)

- **Owner**: whether the client has a website is asked at the start
  of the chat, before any requirements, because everything after
  depends on it.
- **Decided by the lead**: the intake records "has a website" (and
  its address) before any other brief item; the chat refuses to
  record requirements, run the survey or read the scenario until it
  is recorded. Everything after branches on it (4ls, 4lx).

### 4lz-a. On an upgrade, ask for the logo file (owner, 16 Dec)

- **Owner**: with a website the logo is there, but we still ask the
  client for the logo file; it is easier than pulling it off the site.
- **Decided by the lead**: on an upgrade the chat asks the client to
  upload the original logo file (vector or large picture), and reads
  the colours and fonts from the site for the client to confirm. The
  copy pulled from the site is kept only as a fallback, recorded as
  such, when the client has no file; the brand source says which.

### 4ma. Cache shared material; batch what is not live (owner, 16 Dec)

- **Owner**: cache the brand material and tool definitions every
  agent of a client shares (90-95% cheaper reads on Claude and
  Gemini); run deliverables that need no live answer (monthly SEO
  audits, keyword clustering, content calendars) through the batch
  endpoints (about half the price).
- **Decided by the lead**: every agent's system prompt and tool list
  stay byte-identical per step, with the client's shared material in
  that cached prefix, on Claude and on Gemini; a test fails when a
  run's prefix changes between runs of a step. A step marked "not
  live" in the lifecycle runs through the batch endpoint when its
  work is a single request, and its cost line says so.

### 4mb. Connecting the domain is one link for the client (owner, 16 Dec)

- **Owner**: deployment must be very simple for the client. They say
  which service they use (GoDaddy, Cloudflare or any other); we send a
  link in the chat; they press it and grant us access (for a time,
  such as 24 hours, or open-ended); the agent then does the domain,
  hosting and link settings itself, checks all is right, and the job
  is done.
- **Decided by the lead**: the hosting step offers, per provider, the
  simplest grant that exists: the Domain Connect standard (one link,
  the client approves our DNS template at their provider; supported
  by GoDaddy, Cloudflare, IONOS and others), else the provider's own
  sign-in grant (OAuth) or a scoped, expiring token, else the
  provider's delegate-access invite. The grant is recorded with its
  scope and expiry; the agent acts only through tools that use it
  (DNS records, hosting link, certificate), every change is logged,
  the live check runs, and the grant is revoked or left to expire
  when the job is delivered. The client never pastes a password.
- **Owner, later**: providers will not accept our template until the
  product is live.
- **Decided by the lead**: the template and link signing are
  prepared but not submitted; until a provider accepts it, the
  provider's own sign-in grant, a scoped expiring token, the
  delegate invite or plain steps are the working path, and the chat
  offers the best of those per provider. Submission waits for the
  owner once the product is live.
- **Owner, later**: until providers approve us, the client gets a
  set-up guide document with pictures.
- **Decided by the lead**: the hosting step sends a per-provider
  set-up guide (English and Arabic), filled with the client's exact
  records and values, each step with its picture of the provider's
  screen; the agent then checks the records and the live site and
  tells the client what is still wrong. The pictures are taken from
  our own provider accounts, never invented.
- **Owner, later**: no general guide: each provider has its own
  (Cloudflare, GoDaddy, Etisalat by e&, du, Tasjeel and the like).
- **Decided by the lead**: one guide per provider, chosen by the
  provider the client names (or the one discovery finds from the
  domain's name servers); a provider with no guide yet gets one made
  for it from that provider's own help pages, checked before it is
  sent, and kept for the next client. No generic guide is sent.

### 4md. No spending caps until the work is done (owner, 16 Dec)

- **Owner**: "dont put limits till we are done".
- **Decided by the lead**: the units now running (council, delivery
  wiring, chart, adjustments and guides) carry no USD cap. Every paid
  call still goes through `tools/lib/usage.mjs` and is metered, and
  each report states what was spent. The owner is told the total.

### 4me. No human Arabic reviewer; the agents own Arabic quality (owner, 16 Dec)

- **Owner**: "there wont be an arabic reviewer. you have to sort it
  out".
- **Decided by the lead**: no Arabic a client sees waits on, or is
  said to need, a native human reader. Every fixed Arabic text (set-up
  guides, plain "what is still wrong" sentences, job and checkout page
  strings, site copy) is served only with a passing Arabic record:
  the engine's Arabic checks (`marketingCheckArabicText`, bilingual
  equivalence by `arabic-compare`), then the arabic-editor agent's
  review, then a second review by a model of the other family
  (gemini-4-carbon beside a Claude seat); a failed review goes back
  to the writer, and a text with no passing record is not served.
  Live chat replies pass the engine checks before they are sent.
  Modern Standard Arabic; provider screen labels are quoted as the
  provider's own screen shows them.
- **Owner, later**: "you have to find a tool or upgrade the code so we
  sort that".
- **Decided by the lead**: real checking tools go in front of the
  agents, run on our own machine so no text leaves it: Hunspell with
  the Ayaspell Arabic dictionary (spelling), LanguageTool's Arabic
  rules (grammar and style, run as a local server), and CAMeL Tools
  (NYU Abu Dhabi; morphology, used to confirm agreement and MSA
  forms). Each is vetted on known-good and known-bad Arabic before it
  is trusted; a finding from any of them is a fault the agents must
  clear or explain line by line.

### 4mf. Stripe connected; one legal name on every bill (owner, 17 Dec)

- **Owner**: Stripe is connected for every account: live, sandbox
  and test. Every bill is in the trade licence's name, quotesdone
  technologies (Dubai DET licence 1633275). MubinFlow is part of
  QuotesDone Technologies.
- **Decided by the lead**: one Stripe account, the company's; no
  second legal entity. Invoices, receipts and checkout pages name
  quotesdone technologies as the seller, with MubinFlow as the
  product. Tests and live runs use the sandbox; live mode takes real
  money only from real clients once the product is open. No VAT line
  while 4j stands. The account's public profile describes only the
  quotes marketplace today; widening it to the MubinFlow services is
  the owner's call (asked 17 Dec).

### 4mg. A floor of 47 reference sites (owner, 17 Dec)

- **Owner**: gave 47 sites (Granola, Baseten, Voiceflow, Harvey,
  Glean, Clay, Linear, Decagon, Sierra, Lindy, Relevance AI, Dust,
  LangChain, Raycast, Oura, Polène, Arc'teryx, Unimatic, Aardvark
  Book Club, Merit Beauty, Gorgias, Daydream, Delta Cafés, Casa
  Malka, UND NY, Thunderbuns, FineDine, Nothing, Daylight, Shift5,
  Seasats, Attio, Cal.com, ALH Law, Podhurst, Bick Law, One Medical,
  Tia, Parsley Health, Maven Clinic, Northwestern Medicine, Compass,
  Agent Frank, C2 Montréal, and three Awwwards sites: BBF, OFFF Forum,
  Susie Jay) as "our minimum standard... a reference which we can
  never go below".
- **Meaning**: the 4dw set is the ceiling we reach for; this set is
  the floor. No concept and no built site may be judged below the
  floor sites of its sector. Studied for technique in our own words,
  never copied; no picture of theirs is committed.
- **Decided by the lead**: the list lives in code, grouped by sector
  (software and AI, consumer goods, food and drink, law, health,
  property, events and culture), so the council and the reviewers
  load the floor sites of the client's sector. A floor gate compares,
  blind, our concept pictures and our built pages with live captures
  of the sector's floor sites; the judge seat on gemini-4-carbon must
  find ours at least equal on named criteria (type, layout,
  imagery, motion, content clarity, speed), or the work goes back.
  A sector with no floor site uses the whole set.

- **4no** (2026-12-17) Owner, answering whether the system may give
  credits or refunds: "no credits or refunds because the api cost was
  paid already. and our terms and conditions should be extremely
  clear about it. if someone is asking for a service and we do it,
  and he gets one minor revision free and thats it. cause already the
  chat should include a proof of what he selected and requested. so
  if we match that then i see no reason for a refund since we
  delivered our end of the deal". Meaning: no agent, flow or policy
  issues a credit or a refund, on any service; the master plan's
  credit and refund line (4nn) does not apply. The price holds one
  minor revision (4ea); anything more is a change order. The order
  chat keeps, unchanged, what the client selected and asked for, and
  delivery is checked against that record. The terms say all of this
  in plain English and Arabic, and the client accepts them before
  paying. Where a law gives the client a right, the law prevails
  `[judgment]`; no claim of legal compliance is made. The older line
  "A refund can be partial" (4a-era billing) and the operator refund
  for a dropped piece give way: a dropped piece is replaced (4ea,
  "no excuse").

- **4nq** (2026-12-17) Owner, on UGC under 4no: "for ugc the client
  can share a common request as per the criteria he needs so after
  who ever approves, then the client payment will be released
  otherwise it will be reversed". Meaning: the client posts one open
  request with their criteria to all matching creators. The client's
  payment is held, not taken, while the request is open. When a
  creator accepts it, the payment is released into the job (held by
  the agency for the payout as 4gb says). If no creator accepts by
  the deadline, the hold is reversed: the money never left the
  client, so this is not a refund and 4no stands with no exception.
  A creator who accepts and then does not respond (4gb, 3 working
  days) is warned or banned as 4gb says, and the request reopens to
  the other matching creators under the same deadline rule. This
  replaces 4gb's "refunded in full" line.

- **4nr** (2026-12-17) Owner, asked whether to answer the USD 99 a
  month social offers with a cheap entry plan: "we dont have monthly
  plans. its per job and our packages". Meaning: we sell per job and
  as our packages; there is no monthly plan, subscription or
  month-to-month contract, and no cheap entry plan. Code, prices,
  terms, packs and pages that offer or assume a monthly plan (4lt "a
  monthly plan is one order per month", the paid-month pay gate,
  plan sizing per month) change to per job and package. Rival rows
  for monthly plans are declined, not gaps.
- **Owner, same day**: "we will decide those later once i get the
  actual cost of each service". Meaning: package and job prices, and
  whether any small entry package exists, wait for the measured cost
  of each service; nothing is priced against the rivals' offers now.

- **4ns** (2026-12-17) Owner, on our sample digital card page:
  "extremely cheap design. are you checking the references i am
  sharing?", "i seriously feel like you dont actually check", and
  "visuals are far more important than text". Finding: the brand,
  social and SEO rival studies read the rivals' pages as text
  (prices, features) and captured none of their visuals, so the
  "beat" scores said nothing about how our work looks. Meaning:
  every rival or reference study captures the rival's actual
  visuals (screenshots of the product pages and of the delivered
  work they show, phone and desktop) before anything is scored;
  visual quality is scored first and weighs most; no unit may claim
  to match or beat a rival on design without a side-by-side picture
  of ours against theirs, reviewed by the lead by eye. Text facts
  (prices, features) are secondary. A rival that blocks capture is
  marked "not seen", never scored as beaten.

- **4nt** (2026-12-17) Owner: "from now on never generate or build
  for me anything that has visuals below any of the whole reference
  list that i shared. its totally un acceptable. and the agents
  should also thinking like beginners". Read as: the agents think
  like beginners now, and must not. Meaning:
  1. The floor is the whole reference list, not three sites: every
     rival and reference site the owner has named (website design,
     SEO, logo and business kit, social, HorizonX), grouped by the
     kind of work. Every visual piece we make (page, concept, logo,
     kit file, card page, post, story, ad, report, deck, guide,
     email) is judged beside the references of its kind and must be
     at or above every one of them (4mg rules: every point at least
     the best reference; aesthetics, usability and originality above
     it by the margin).
  2. Nothing visual is shown to the owner or a client, or delivered,
     without a passing verdict; this holds for the lead too.
  3. Every agent that makes or reviews visual work thinks and checks
     as the senior practitioner the references show: it names the
     references it is measured against before it starts, compares
     its draft to them before hand-off, and rejects its own
     beginner-level work (plain lists, default type, stock layouts,
     no imagery, weak hierarchy).

- **4nu** (2026-12-17) Owner: "once you finish a category i need a
  confirmation that i has been studied fully from aspects including
  text, visuals, motion, icons, texture, templates, menus,,,etc and
  now its fully injected to the code in a way the agents will use it
  as a reference that they can never go below." Meaning: a category
  of references (website, SEO, brand and card, social, and any later
  one) is closed only when every reference in it is studied on every
  aspect: text and copy, visuals and imagery, type, colour, layout
  and grid, motion, icons, texture and surface, templates and
  repeated formats, menus and navigation (desktop, phone, footer),
  interaction and states, forms, Arabic and right-to-left where
  shown, speed and the phone experience. Each aspect per reference
  has evidence (pictures, a recording for motion, notes) or is
  marked absent from that site with a reason. Then the category is
  injected: the floor gate and the agents' reference routine read it,
  a test proves an agent and the gate use it, and a piece below it
  fails. The lead then sends the owner a confirmation per category,
  produced by code from those checks, never written by hand.

- **4nv** (2026-12-17) Owner, on the USD 2 image cap for the card
  samples and the rival captures: "no cap. i need everything
  captured". Meaning: no spending cap on studying the references or
  on the sample pictures our own visual work needs during the build;
  the metered gateway still records every call, with a high ceiling
  kept only as a guard against a runaway loop (it is not a budget),
  and spend is reported. "Everything captured" widens 4nu: each
  reference is captured across all of its public pages that differ
  in kind (home, every service or product page, work, case studies,
  pricing, about, blog article, contact, footer and menus), phone and
  desktop, first screen and full page, with motion recorded, not one
  home page and one sample.

- **4nw** (2026-12-17) Owner, on the rival pictures their local
  session committed to the public branch `claude/owner-captures`:
  "Delete branch after". Meaning: once the study holds those pictures
  untracked (checked against `lab/owner-captures/pictures.sha256`),
  the lead deletes that branch from the public repository. A one-off
  approval; 4mg already rules that no rival picture is committed.

- **4nx** (2026-12-17) Owner, on keeping rival media off the public
  repository while still studying it: "fine do a seperate private repo
  that the agents have access to and keep the media there". Meaning:
  rival pictures and videos live in the private repository
  `ahmadmhdnabilalzain-bot/MubinFlow-References`, each at the same path
  it has here; this public repository keeps only what was learned (the
  aspects, guidelines and gates) and the `lab/*/*.sha256` lists that
  name every held file. Agents pull the media from there to study or
  judge, check each file against its hash, and push new captures there,
  never here. The owner created the repository; the lead holds 263
  pictures there as of this entry.

- **4ny** (2026-12-17) Owner: "just make sure always the knowledge,
  references and whatever needed information is accessible and
  utilized in the way it supposed to be". Meaning: every agent, gate
  and judge that makes or checks a piece reaches the knowledge packs,
  the floor guidelines and the reference pictures it needs before it
  acts, and refuses to act when one is missing; it never runs on a
  partial set. Rival media is fetched from the private references
  repository (4nx) by hash, automatically.

- **4nz** (2026-12-17) Owner: the learning library "is definitely
  important" but "it's still early to build it now. We have to finish
  the build fully and make sure that we are done with these categories,
  and then this thing can be built." Meaning: after the four categories
  (website, SEO, brand, social) are certified, build the learning
  library: every piece that passes the bar, every lesson from a
  rejection, and every client choice kept with the options the client
  did not pick, so the agents learn why a client chose one over the
  others ("reverse engineer his decision") and start from the agency's
  own proven work, as a doctor stops opening the textbook for every
  answer. The final check against the reference list stays (4nt).
  Until then, no option shown to a client is ever deleted.

- **4oa** (2026-12-17) Owner: "for horizonx its not just pictures.
  those guys have many things", "you need to confirm to me that our
  agents can do anything horizonx claim to do", "no matter how complex
  and advanced the designs are". Meaning: every thing HorizonX offers
  (all /explore items, collections, families, editors, the agent
  interface, exports, sounds, 3D) and every claim it makes about what
  it can do is listed, captured and held by a file of ours that really
  does it, or carried as a named gap with its unit until closed. The
  lead confirms to the owner only from that list, with the proof for
  each row; complexity is never a reason to leave a row out.

- **4og** (2026-12-18) Owner, on tea-house posts that carried dental
  pictures: "so all the previous judgement was wrong since they never
  check if the post is actually logical" and "how would the agent
  generate such picture at the first place?". Rule: every judged
  piece must make sense: each picture shows the business and subject
  named in its copy, and a judge fails any piece where it does not,
  whatever its other scores. A verdict made without that check is not
  a pass; past passes are judged again with it. Pictures are made
  through the flow from the business's own brief and carry the
  business they were made for; a template takes only pictures made
  for its business.

- **4oh** (2026-12-18) Owner proposed a creative-director rubric
  (hook and big idea, narrative arc, brand distinctiveness and art
  direction, copy punch and voice, proof and risk reversal, editorial
  restraint; deductions for a template look, buzzword headlines,
  clutter and passive calls to action; a critique per category, the
  score math and three creative-director notes), then: "do what you
  think is best. eventually i need the judgement to cover all
  aspects. otherwise he is not acting like a creative director".
  Rule: the judge covers every aspect a creative director would,
  copy and story as well as the look. Each verdict gives a critique
  per aspect, its score math and three creative-director notes. A
  piece passes only when it beats the references (4nt) and clears
  the rubric. Countable faults (buzzwords, headline length, passive
  calls to action, focal points) are counted by code, in English and
  Arabic. Proof is never invented: no real result means the proof
  aspect is not applicable. Aspects that a piece cannot have (copy in
  a background effect) are not applicable for it, never scored
  zero. Past passes are judged again with the rubric.

- **4oi** (2026-12-18) Owner: "when the judge is scoring something,
  is he informing the agent who generated what was the mistake? are
  you sure they are in a loop communication and wiring?" and "the
  standards that the judge is following need to be applied to the
  agent generating and who ever is involved cause that would reduce
  the amount of errors". Found: the judges write verdicts with
  reasons, and the live flow only blocks on them; no code hands the
  reasons back to the maker. Rule: in the live flow, a piece the
  judge sends back goes back to the agent that made it, with the
  judge's reasons, per-aspect shortfalls and creative-director notes
  in its next input, and is judged again, up to the round limit, then
  held for the operator. Every maker, reviewer and anyone else on the
  piece works from the same standards the judge uses (aspects,
  rubric, deductions, picture fit, the references) from the start.

- **4ok** (2026-12-18) Owner: "i dont want judging anymore until i
  am confident the wiring is done correctly and the other agents are
  briefed based on the judge parameters and benchmark". Rule: the
  judging hold (4oj) is enforced in code and lifts only on the
  owner's word, after (a) the judge-to-maker loop is wired in the
  live flow (4oi) and (b) every maker, reviewer and worker brief is
  built from the judge's parameters and benchmark (aspects, rubric,
  deductions, picture fit, the references). The lead shows the owner
  the wiring and the briefing before asking.

- **4ol** (2026-12-18) Owner: "knowledge is shared, the only
  difference is that the judge is on opus which makes him a bit
  sharper in notes and reviews". Rule: the judge and the agents who
  make and review a piece draw on the same knowledge (the same packs,
  standards, references and benchmark); the judge differs only in
  running on the Opus seat. No judge has knowledge a maker lacks.

- **4on** (2026-12-18) Owner: knowledge for one service (social media,
  say) "doesnt need to be triggered if a client is doing a website".
  Rule: an agent opens only the packs of the job's services plus the
  shared ones; no fallback to all packs. Unit w-pack-scope.

- **4op** (2026-12-18) Owner: "all previous judging scores are invalid".
  Rule: no verdict dated before the cut counts anywhere (rows, gates,
  wins, floor passes); old scores stay as history only. Unit
  w-void-verdicts.

- **4oq** (2026-12-18) Owner: "fix the business sector label. it will
  save tokens". Rule: every reference carries its sector, and agents
  and judges look references up by kind, sector and aspect instead of
  reading them all. Unit w-ref-sector.

- **4or** (2026-12-18) Owner: Gemini Flash "should watch all the
  videos and mention a detailed description of them so that opus can
  read them", once for the reference library when it is complete, and
  for every client video a project involves; "frames for me dont make
  sense". Rule: motion is judged by Opus from Gemini Flash's written
  description plus figures measured by code (frame rate, duration,
  dropped frames); Gemini judges nothing. A narrow exception to 4na.
  Unit w-motion-notes.

- **4os** (2026-12-18) Owner: "you need to set a minimum length". Rule:
  a description has at least 300 words, plus 150 for every 10 seconds
  after the first 20; its timeline leaves no gap over 2 seconds; every
  fixed section is filled. One that falls short is redone, not used.

- **4ou** (2026-12-18) Owner: the description is "literally a full
  breakdown of the video ... length with caption, hooks, transition
  details, effects, sfx, vfx, literally everything". Rule: every note
  carries the full section list (unit w-motion-notes); "none" only
  where code confirms it; Arabic words are read by Claude, not Gemini.

- **4ov** (2026-12-18) Owner, on the second test video (a product
  launch film, kept in the private repo as
  lab/owner-tests/videos/gpt-astra-intro.mp4): "gpt astra video is a
  very good reference for the quality". Rule: it joins the reference
  floor for every video kind (story, ad, video-deliverable), with its
  motion note (4or) as its evidence, so every video we make is judged
  beside it. Unit w-motion-notes.

- **4ox** (2026-12-18) Owner: "since google is used for videos study,
  make sure sonnet or opus are not wasting tokens by splitting into
  frames". Rule: no Claude call receives frames cut from a video;
  Claude reads the Gemini note and the code-measured figures only.
  One narrow exception, from 4na: a cropped still of each on-screen
  Arabic caption, so Claude, not Gemini, reads the Arabic words.
  Every frame path (claude-ask filmFrames, floor-run, viewer-av,
  ig-study, beat-gate) is removed or routed to notes, and a test
  fails if any Claude input carries video frames. Unit w-motion-notes.
