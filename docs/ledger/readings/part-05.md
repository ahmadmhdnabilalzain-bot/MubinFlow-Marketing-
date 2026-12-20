# Ledger readings, part 5 (4bt to 4dh)

The lead's text and the full original of each entry as it stood in
LEDGER.md before the second 4uh pass. The ledger keeps the owner's words.

### 4bt. Keys for the media providers, and no test spend (owner, 2026-12-10)

- **The providers** (the lead's call on the owner's four needs):
  video, Higgsfield (Seedance 2.5 first, for stills put in
  motion), with Google's Gemini Omni Flash 1.2 for a client's own
  footage; sound, ElevenLabs (voice, music, effects); the viewer
  that watches and hears, Gemini 4 Carbon; editing, DaVinci
  Resolve Studio, deferred by the owner. Alibaba's newest video
  model is tested blind against Seedance once it is released and
  its terms are read.
- **Keys** are given by paste only, never in chat. They live in
  the personal cloud environment named after this repository.
  Google reads its key from a header the session's form cannot
  set, so two relays on the owner's Cloudflare account carry it
  (one for Places, YouTube and PageSpeed, one for Gemini); they
  store and log nothing. Each key passed one free live call.
- **Training is off** at Higgsfield and ElevenLabs, and the
  Google project is on the paid tier (owner, confirmed).
- **No test spend.** The first paid generation is a real brief
  for the example client, not a sample.

### 4bu. Apify is dropped; rivals are read through Firecrawl (owner, 2026-12-10)

- **Apify is cancelled entirely**, not kept as a fallback. The
  public figures port gets a ScrapeCreators adapter reached
  through Firecrawl (paid per call; Instagram, TikTok, Facebook,
  and X, YouTube, LinkedIn); the Apify adapter is removed when
  it lands. The app takes its own Firecrawl key by paste.
- **The Claude key waits** (owner): until the build ends, the
  agents run on the session's own access; the app's own key is
  given at launch, in the production host's secrets.

### 4bv. Editing: Blender on rented machines, by the hour (owner, 2026-12-10)

- **Pay per use, no licence** (owner). The editor is Blender,
  driven by code, on a graphics-card machine rented from RunPod
  per second and stopped after each edit; FFmpeg and the studio
  code beside it. Resolve Studio and Adobe are not bought; free
  Resolve stays in reserve for a type of film a test shows
  Blender cannot finish.
- **Every type of film** (owner): before the editor is accepted,
  one real test per type on the example client (live action,
  creator style, product, generated), judged by the viewer that
  watches and hears, and shown to the owner.
- The RunPod key is given by paste for `api.runpod.io` (the v1
  address was retired on 2026-11-15) and passed a free call.

### 4bw. The lead builds nothing; workers in sub-sessions (owner, 2026-12-10)

- **A standing rule** (owner): every task is built in a
  sub-session on Sonnet or Haiku, never in the lead's session. The
  lead plans, briefs, monitors, reviews and merges. Haiku takes
  small, closed units; Sonnet the rest.

### 4bx. Each agent masters the platforms of its step (owner, 2026-12-10)

- **The rule** (owner): for every interface the product uses, the
  agent responsible for that step masters its platform fully.

### 4by. Every agent masters its job at the top of the field (owner, 2026-12-10)

- **The direction** (owner): check every agent of the app for what
  it must know to do its job as the best agency in Dubai would, and
  add all that it lacks.

### 4ca. Each agent compared with a 20-year senior (owner, 2026-12-10)

- **The direction** (owner): a breakdown of every agent, its updated
  knowledge and capabilities, compared with a senior person with 20
  years in that field, so the owner can judge whether it is good
  enough.

### 4cb. The assessment may sit in the public repository (owner, 2026-12-10)

- **The rule** (owner): the agent assessment may be pushed even
  though the repository is public.

### 4cc. The minimum bar is a senior capability list (owner, 2026-12-10)

- **The direction** (owner): three files, a senior social media
  content creator, a senior SEO expert and a senior website designer,
  sent as "examples for the minimum standard required. i cant create
  for each agent but i am showing you an example". Kept as
  `docs/direction/2026-12-10-owner-direction-58.md`.

### 4cd. The lead writes to Higgsfield itself (owner, 2026-12-10)

- **Owner's words**: "yea reply to higgsfield yourself", answering
  the lead's question whether to ask Higgsfield to confirm its
  training and commercial-use terms in writing.
- **Done**: on 2026-12-10 the lead emailed Higgsfield support (privacy
  in copy) from the owner's mailbox, signed "MubinFlow Marketing". It
  asks two things: whether the API's "Exclude data from training"
  switch covers a non-Enterprise API account (including third-party
  models and earlier content), and whether outputs bought on a paid
  balance may be used in paid client advertising. It names no client.
- **Until they answer**: the opt-out stays on, client material is
  treated as possibly used for training, and free-plan outputs stay
  out of client ads (`skills/higgsfield/terms-and-ownership.md`).

### 4ce. Build the Gulf Arabic reader as an agent (owner, 2026-12-10)

- **Owner's words**: "for the native gulf arabic reader you have to
  build him", answering the lead's question who checks Arabic by ear.
- **Decided**: a 27th agent, the Gulf Arabic Reader (`gulf-reader`),
  in the creative group under the Creative Director. It is a second,
  separate reader of finished Arabic, never of its own text, and is
  added to those who may review Arabic in the gate. Brief:
  `docs/briefs/gulf-reader.md` (unit GR1).
- **Limit kept**: it is a model, not a native person. Launch lines and
  anything legal, religious or royal still wait for a person's release
  under the existing release rules.

### 4cf. ScrapeCreators key on the free tier (owner, 2026-12-10)

- **Owner's words**: "for the scrapecreaters give me a prompt for the
  local session to create an api key", then "i have the key for
  scrape".
- **Done**: the owner signed up on the free tier (no payment details)
  and entered the key in the secure form; it is a network secret on
  the marketing environment for `api.scrapecreators.com`, header
  `x-api-key`. A free balance check answered: 200 credits.
- **Still the owner's**: buying credits. Agents spend the free
  credits only on real work, never on trial runs.

### 4cg. The trial runs on the owner's own website, later (owner, 2026-12-10)

- **Owner's words**: "we will test on my own website later when the
  build is fully done", answering the lead's proposal of a trial
  month to get a real score per agent.
- **Decided**: no trial now. When the build is complete, the agents'
  first real work is the owner's own website, each output checked by
  a person and every correction logged per agent, which gives the
  first performance score. No client is used for it.

### 4ch. A costing agent (owner, 2026-12-10)

- **Decided**: a 28th agent, the Costing Analyst (`costing-analyst`),
  under the Operations Manager. For each package offered it lists
  every API call the package needs (models, providers, counts, sizes,
  lengths, expected retries) and prices it from the providers' stated
  rates on a dated rate card, in AED at a stated exchange rate. The
  selling price is that total times five. The Managing Director
  quotes that figure; it does not set its own margin. The standing
  price band (`standing-price-band.md`) is withdrawn.
- **Open, owner's**: whether costs that are not API calls (ad spend,
  permits, music or stock licences, printing, a person's review time)
  are billed on top at cost, and whether a package has a minimum
  price. Until answered, the quote lists them as separate lines
  marked "to be confirmed", and no minimum is applied.
- Brief: `docs/briefs/costing-analyst.md` (unit CA1), started after
  GR1 merges, because both units add an agent to the same files.
- **Owner, same day**: "so anthropic api / gemini / higgsfield /
  elevenlabs / scrapecreator / run / and any other cost should be
  included". Every paid service the agents use goes into the cost
  that is multiplied by five: Claude (Anthropic API) tokens for every
  agent's work, Gemini, Higgsfield, ElevenLabs, ScrapeCreators,
  RunPod GPU time, Firecrawl, Google APIs, the Cloudflare relays and
  hosting, and any service added later. Still open: the client's own
  ad spend and third-party licences or printing (on top at cost, or
  not), and a minimum package price.
- **Owner, same day**: "of course those need to be included",
  answering whether third-party licences and printing are added to
  the quote on top at cost. Decided: the client's ad spend, permits,
  third-party licences (music, stock, fonts, creator rights) and
  printing are separate quote lines at what they cost the agency, not
  multiplied by five. Still open: a minimum package price (none until
  the owner sets one).
- **Owner, same day**: "we use the standard services from higgsfield
  and eleven labs and such stuff. unless the client strictly request
  something that requires a license then we wont include that".
  Decided: a package is made with the agency's own services
  (Higgsfield, ElevenLabs and the like), whose cost is already in the
  API cost times five. A third-party licence line (a known song,
  stock, a paid font, creator rights) appears only when the client
  asks for something that needs one, at cost.

### 4cj. Paid services and commercial use (owner, 2026-12-10)

- **Owner's words**: "we dont do plans. its api usage so how come its
  not commercial usage" (ElevenLabs), then "draft whatever email you
  need to and send it".
- **Found**: ElevenLabs lists "Free / Pay as you go" as one tier and
  its terms make Free non-commercial; whether paid usage on that tier
  carries commercial rights is not stated. The Higgsfield workspace is
  on the free plan (5.5 credits on 2026-12-10); its terms give
  commercial use on Plus and Ultra only.
- **Done**: on 2026-12-10 the lead emailed ElevenLabs (the address
  its terms give for questions) from the owner's mailbox, signed
  "MubinFlow Marketing", naming no client. It asks whether
  pay-as-you-go API audio may be used commercially, including in paid
  client ads; if not, the lowest plan that allows it; and which plan
  a company under 10 people needs for Eleven Music in clients' paid
  online ads.
- **Until answered**: ElevenLabs and Higgsfield output is treated as
  not cleared for client work. No client work runs before the build
  ends (4cg), so nothing waits on it now. Upgrading a plan spends
  money and stays the owner's decision.

### 4ck. Confirm the app can serve a global brand (owner, 2026-12-10)

- **Owner's words**: "i need a confirmation that this app will be
  able to hand a client like "nike" and "starbucks" for example. this
  is the type of confirmation i need", then "cause we have added all
  the tools you asked me about earlier. so there is no reason not
  to."
- **Decided by the lead**: an enterprise readiness audit (what a
  global brand's marketing, procurement, legal, security and media
  teams require, each item Ready, Partly or Not yet) and two full
  rehearsals of the client journey on fictional global brands (a
  sportswear brand and a coffee chain), judged blind afterwards.
  Real brand names stay out of the repository. Brief:
  `docs/briefs/enterprise-readiness.md`.
- **Correction, owner, same day**: "nothing is on free plan. we are
  using api and we pay for that". The lead's "free plan" reading came
  from the website workspace seen through the read-only Higgsfield
  connector, not from the paid API account the app uses
  (api.higgsfield.ai, paid balance). The Higgsfield pack already reads
  the Terms as allowing commercial use of outputs for all users, with
  the paid API on the safe side. So Higgsfield API output is cleared
  for client work; the training opt-out question to Higgsfield stays
  open. ElevenLabs is paid pay-as-you-go API use; its written answer
  on commercial rights is awaited (4cj) and is not expected to block.

### 4cl. No minimum price; one content piece is one post (owner, 2026-12-10)

- **Owner's words**: "no minimum package price. content is any post
  no matter what it is."
- **Meaning**: the selling price is the cost sheet x 5 (4ch) with no
  floor. A package of 9, 17 or 30 pieces (4ci) is 9, 17 or 30
  posts; a picture, a carousel, a story or a film each counts as one
  post. The Costing Analyst costs each client's actual mix of post
  types, so a film-heavy plan prices higher than a picture-heavy
  one. Brief: `docs/briefs/costing-analyst.md`.

### 4cm. "Big clients" means quality of work (owner, 2026-12-10)

- **Owner's words**: "when i am saying we should be able to handle
  big clients. my main concern is the quality of work."
- **Meaning**: the test for 4ck is whether the work reaches the
  level a global brand accepts from its lead agency. Contracts,
  insurance and the like stay listed in the readiness audit but are
  not the measure. The judges of the two rehearsals score the work
  only (brief: `docs/briefs/enterprise-readiness.md`, units EJ1 to
  EJ4), and the per-agent confirmation round continues.
- **Then, same day**: "so we should be able to generate content
  better than what they have now". The bar is the work a global
  brand in the category publishes in the Gulf today: ours must be
  better, not level. The judges score against that benchmark.
- **Then, same day**: "and i am not talking about the influencers
  used in their content. i am talking about the production quality.
  so lets say we generated the footage with AI, we should be able to
  easily match their quality". The measure is production quality of
  AI-generated footage against what the category ships. Brief:
  `docs/briefs/production-quality.md` (PQ1, no spend; it ends with a
  paid test plan for the owner to approve).
- **Limit stated to the owner**: pictures and films are judged as
  specs until real generation is run on the owner's website (4cg);
  their finished quality is not yet proved.

### 4cn. The first real test is on www.mubinflow.ae (owner, 2026-12-10)

- **Owner's words**: "no we wont generate content for sports wear. we
  will test on my website www.mubinflow.ae".
- **Meaning**: no paid generation for fictional brands. The paid
  footage test planned in `docs/assessment/production/test-plan.md`
  is not run; the first real generation, and the proof of production
  quality (4cm), is content for the owner's own website and brand,
  www.mubinflow.ae, once the build is done (4cg). The lead does not
  read or change the site before then.

### 4co. Merge what is green without asking (owner, 2026-12-10)

- **Owner's words**: "merge whatever is green and ready without asking
  me".
- **Meaning**: the lead merges every reviewed worker branch whose
  checks pass into the integration branch, and the integration pull
  request into `main` once its checks pass, without asking first.

### 4cp. 25 reference accounts set the minimum standard (owner, 2026-12-10)

- **Owner's words**: "these are references for the work which should
  be the minimum standard for us" (25 Instagram accounts: sportswear,
  tech, cars, coffee, food, real estate, law, jewellery, fitness,
  venues, travel, designers and an agency), "they need to be checked
  fully. not general browsing so that you understand what type of
  capabilities i am expecting from the app".
- **Decided by the lead**: each account is studied in full (data via
  ScrapeCreators, pieces watched via the Gemini viewer, within stated
  caps) in `docs/benchmarks/`. These are public reference accounts,
  not clients, so the study names them; it links rather than copies
  their work. The result becomes the app's minimum standard and feeds
  the taste pack and the judges. Brief: `docs/briefs/benchmarks.md`.

### 4cq. Launch gate: generate any media in the 25 accounts (owner, 2026-12-10)

- **Owner's words**: "basically we wont launch until you can confirm
  that we are able to generate any media included in these pages. and
  of course when there is no real human in the ad, we can always
  generate an AI character to replace that gap. clients are aware of
  that".
- **Meaning**: launch waits until the lead confirms the app can
  generate every kind of media in the 4cp accounts. People in a piece
  are judged as AI characters, which clients accept. The benchmark
  study names the gaps; confirmation needs real test generations.

### 4cr. Every piece, every aspect (owner, 2026-12-10)

- **Owner's words**: "they have to check every aspect of every content
  including the music, voice over used, captions, effects,
  transitions. literally everything".
- **Meaning**: the benchmark study opens every pulled post and reel
  one by one and records each aspect per piece; nothing is sampled.
  The units get 180 minutes in place of 90.

### 4cs. Other agencies' fees are not a measure (owner, 2026-12-10)

- **Owner's words**: "i dont care what these people pay for other
  agencies. its not important info at all".
- **Meaning**: no unit, judge or pack compares our price with what
  brands pay other agencies, or treats a low price as a risk or a
  weakness. Price follows 4ch and 4cl only. Judges score the work.

### 4ct. The benchmark results are kept for good (owner, 2026-12-10)

- **Owner's words**: "the report that comes back from these agents now
  is extremely important and need to be saved permenantly. i wont pay
  again for such thing".
- **Meaning**: every paid result of the study (each Gemini answer in
  full, the trimmed account data, the cost log, and the reports) is
  committed under `docs/benchmarks/`, pushed after each account, and
  merged into `main`. Media files are not stored; their links are.

### 4cu. Gemini prepay topped up USD 20 (owner, 2026-12-10)

- **Owner's words**: "added 20 usd", after the lead recommended USD 20
  to finish viewing the benchmark pieces when the prepaid balance ran
  out.
- **Use**: finish the 4cr viewing pass; each unit keeps its USD 5 cap.

### 4cv. The 25 accounts do not cover every field (owner, 2026-12-10)

- **Owner's words**: "i havent included all types of business for the
  instagram links cause its extremely tiring. but that doesnt mean
  that these are covering all fields we need".
- **Decided by the lead**: the lead picks further public reference
  accounts for the fields the 25 miss and studies them the same way
  (4cp, 4cr, 4ct). Fields: clinics and aesthetics, beauty and
  perfume, fashion retail, hotels and hospitality, fine dining and
  cafés, schools and training, banks and fintech, telecom, e-commerce
  and supermarkets, home and interiors, events, B2B and industry,
  government and semi-government services. Needs more ScrapeCreators
  credits: the owner's decision.

### 4cw. No credit pack; a local session gathers more (owner, 2026-12-10)

- **Owner's words**: "no thats a lot. give me a prompt for the local
  session to help you with that" (on the USD 47 ScrapeCreators pack).
- **Meaning**: no ScrapeCreators purchase. The owner runs a session on
  their own computer that studies the 4cv fields the same way and
  pushes its results to `claude/bm-local`; the lead reviews and merges.

### 4cx. No native Arabic speaker (owner, 2026-12-10)

- **Owner's words**: "there wont be a native speaker. fine a
  solution".
- **Meaning**: no step may wait for a native reader or listener. The
  lead's solution, the attested-usage check
  (`docs/briefs/arabic-proof.md`): two blind reads by different model
  families (the gulf-reader and Gemini), a back-translation, and every
  dialect word, idiom, slogan and call to action found in real Gulf
  use (two dated public sources) or replaced by one that is. When the
  reads disagree, the plainer Modern Standard line wins. Voice is
  transcribed and judged by Gemini against the script. Nothing tells
  a client a native speaker checked the work.

### 4cy. Proof by two or three posts (owner, 2026-12-10)

- **Owner's words**: "360 USD for testing??? why, we will create only
  2-3 posts to test".
- **Meaning**: the 19-test plan is replaced. The launch gate is two
  or three posts chosen to cover the most gaps at once; the lead
  picks them and caps the spend near USD 50 in all.
- **Owner's words, after**: "and still not now. you didnt give me any
  confirmation till now".
- **Meaning**: no test generation now. First the lead confirms, on
  paper and with free reads only, how each kind of media in the study
  will be made (`docs/briefs/gap-routes.md`); the owner then says
  when the two or three posts are made.

### 4cz. Build what is missing (owner, 2026-12-10)

- **Owner's words**: "i need the confirmation first that the app is
  capable of generating any type of media from all those pages we
  checled" and "if you cant confirm we simply cant launch. you need
  to build whatever is missing".
- **Meaning**: launch waits on a confirmation for every kind of media
  in the study. Where no route exists (`docs/benchmarks/routes/`),
  the lead briefs units that build one (pipelines, compositing,
  trained references, tools), not a narrower promise. Paid proof
  runs still need the owner's word (4cy).

### 4da. Master AI film, as the best do (owner, 2026-12-10)

- **Owner's words**: "and for consistency. i asked you to make sure
  the agent is mastering the generations skills needed. if there are
  people who are doing full movies with AI. then our agent should be
  able to do so".
- **Meaning**: the generation-specialist and the film chain must know
  and use the methods today's best AI filmmakers use to hold
  characters, products and places across a whole film, and the
  pipeline must carry them. Product fidelity starts from the client's
  own pictures (owner: "if a client has his product on his website
  then thats the real product"). Brief: `docs/briefs/ai-film.md`.

### 4db. Only the best model for each kind of media (owner, 2026-12-10)

- **Owner's words**: "we dont use cheap models. and accordingly you
  need to know the best model / tool for every type of media".
- **Meaning**: no cheap-model drafts or ladders. For every kind of
  media the agents name the single best model or tool today, on
  viewed evidence and public comparisons, and use it. The choice is
  dated and re-checked. Brief: `docs/briefs/best-tools.md`.

### 4dc. No 4K unless the client asks (owner, 2026-12-10)

- **Owner's words**: "and we will never generate 4k media unless
  clearly requested from the client".
- **Meaning**: the default output is the platform's delivery size
  (for example 1080x1920 for Reels); 4K is made or upscaled to only
  when the client's brief asks for it in writing. "Best model" (4db)
  is about the model, not the resolution.
- **Owner, 2026-12-11**: "we have to reach the best of each social
  media requirement, so we avoid compression." 4K uploaded to most
  networks is compressed back down, so it is wasted money. Every
  piece is made at the best upload specification of the network it
  goes to (packages/delivery-profiles), no lower and no higher. 4K
  only when the client asks for it in writing for a network that
  keeps it, which in practice means YouTube; LinkedIn compresses.
  Costing prices 4K only in that case.

### 4dd. A massive upgrade from the courses (owner, 2026-12-10)

- **Owner's words**: "i have collected as much as i can online to
  help you. honestly i am expecting a massive upgrade and you need to
  add as well on the top of what i shared in the similar strategy to
  fulfil every gap".
- **Meaning**: every gap the owner's courses show is filled, and the
  agents go further by the same method (current primary sources,
  senior practitioner standard) until no gap is left in any area.
  The material itself stays out of the repository; only paraphrased
  methods enter the packs. Brief: `docs/briefs/course-upgrade.md`.

### 4de. Estimate from published prices; 90% pass first time (owner, 2026-12-10)

- **Owner's words**: "it doesnt take a real try to actually
  estimate. the price per song exist online for every model and tool
  you will use. and for us we have to pass in the first generation in
  90% of the cases. thats why unless you confirm the agents are built
  perfectly for the task then we wont generate anything".
- **Meaning**: cost sheets use each provider's published unit price
  (per image, second, song, minute, token), not trial runs. The plan
  assumes nine in ten generations are accepted first time, so a
  generation line carries at most 1 / 0.9 (about 1.11) of its unit
  cost, not 1.5 or 2.0. First-time pass is a quality target the
  agents must be built to meet; nothing is generated until the
  agents are confirmed ready for the task (with 4cy and 4cz).

### 4df. One piece of content for every platform (owner, 2026-12-10)

- **Owner's words**: "we wont generate separate content for the
  client on different platforms. the size could be different yea but
  the content is the same".
- **Meaning**: a post is made once and published on each platform in
  that platform's size (for example 9:16, 4:5, 1:1, 16:9). Resizing is
  reframing, cropping or extending the same piece, not a new
  generation or a new idea per platform. Copy stays the same message;
  only what a platform forces changes (length limits, hashtags,
  links). Cost sheets count one generation per piece, plus the
  resizes at their own unit price.

### 4dg. Build it in our code; a licence is no excuse (owner, 2026-12-10)

- **Owner's words**: "dont give me excuses about commercial usage. if
  someonething doesnt have it, then you check its code and build an
  alterantive for us that can do the same exact thing. and all those
  have to be in the code, not just a skill for you here".
- **Meaning**: every capability the agents rely on exists in our own
  code (packages), not only as pack text. Where a public tool does a
  job we need, we build our own version that does the same job,
  written by us from its documented behaviour, with no code copied.
  Brief: `docs/briefs/build-in-code.md`.

### 4dh. Learn from Higgsfield and use its tools (owner, 2026-12-10)

- **Owner's words**: "this video for example is really a good
  standard" (a public Higgsfield sample) and "the whole website has
  many useful stuff to be honest. even tools and editing stuff. we
  need to use them if needed."
- **Meaning**: Higgsfield's best public samples set the quality bar
  for film, animation, motion graphics and pictures. Its tools and
  editing features (for example cut-out, enlargement, reframe, stems,
  voice change, editing room) are candidates for our pipeline: where
  one does a job best, we call it from our own code through an
  adapter in `packages/media-gen`, so the capability is still in our
  code (4dg). Brief: `docs/briefs/higgsfield-samples.md`.
