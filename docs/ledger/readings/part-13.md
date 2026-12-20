# Ledger readings, part 13 (4oy to 4sg)

The lead's text and the full original of each entry as it stood in
LEDGER.md before the second 4uh pass. The ledger keeps the owner's words.

- **4oy** (2026-12-18) Owner, on what the Gemini note hands to Opus
  or Sonnet: first six parts (format and style anchor, colour and
  lighting, time-coded choreography, camera and lens, typography and
  assets, synced sound), then "actually this way better even", a
  seven-part sheet that replaces them: (1) visual anchors: opening
  frame, end frame, style and texture; (2) canvas and delivery: aspect
  ratio, safe zones (critical action in the centre 70%), duration and
  tempo; (3) locked art direction: background, surface and one accent
  colour as hex, material and lighting physics, environment; (4)
  second-by-second choreography: hook 0-2 s, core action, settle and
  lock-up in the last 2 s, with motion physics verbs; (5) virtual
  camera: rig and move kept apart from object motion, lens and depth;
  (6) typography: exact on-screen words in quotes, entry and exit,
  words baked in versus overlay space left; (7) audio: impact cues
  with timestamps, music bed tempo (BPM) and instruments. Rule: every
  motion note is written as this sheet, on top of the 4ou sections;
  figures (aspect, duration, cuts, loudness) stay measured by code;
  Arabic words stay with Claude (4na). The same sheet is the brief
  our video makers hand to a video model, so judge and makers share
  it (4ol). Unit w-motion-notes (notes); maker brief: w-video-brief.

- **4oz** (2026-12-18) Owner: the 4oy sheet is "for motion graphics.
  and these could also be used for other types", giving a universal
  pre-production sheet for live-action, UGC and cinematic video:
  archetype; continuity anchors (start frame, talent, product,
  location); subject, wardrobe and performance; cinematography (lens,
  move, lighting, grade); time-coded action and dialogue (about 2.5
  words a second at most); audio (voice, foley, room); realism
  guardrails; a pre-flight checklist. Rule: a note names the archetype
  and writes the matching sheet (both for a mixed film, by time
  range); makers brief video models with the same sheet. Text in
  docs/standards/video-sheets.md. Units w-motion-notes and
  w-video-brief.

- **4pa** (2026-12-18) Owner: "the only models for videos that we
  will use from now on are: the new muse from meta, the new happy wan
  from ali baba. these are the best in terms of cost to value." Rule:
  video is made only by Muse Video 2.0 and Happy Wan (not Prime),
  enforced by an allow-list in code with no fallback; footage costing
  moves from Seedance (4hi) to the dearer of the two. Unit
  w-video-models (docs/briefs/w-video-models.md).

- **4pc** (2026-12-18) Owner: "and for images just nano banana 3.
  anything else in the code remove it". Rule: pictures are made only
  by Nano Banana 3; every other picture model, and every video model
  but the two of 4pa, is removed from the code (adapters, routing
  rows, prices, prompt dialects), not just blocked, and a test fails
  if a model off the two lists is named in a generation path.
  Non-generating tools (vector tracing, upscale-free crops, ffmpeg,
  Blender) stay. Unit w-video-models, widened to w-gen-models.

- **4py** (2026-12-18) Owner: "in regular case scenario, the
  conversation itself would carry on all that. Everything should be
  registered ... there might be a client who want to upgrade and as
  well adjust some stuff in his website, add products, remove previous
  products, whatever ... your role is basically to make sure that this
  is programmable and going in the right direction for any future
  inquiries." Rule: (a) everything a client says about an order is
  registered in that order (intake, transcript, reintake), never only
  in the ledger or the lead's chat; (b) an upgrade order records a
  change list against the current site, each product, page and
  service marked keep, change, remove or add, with names; concepts
  and builds are checked against it; (c) the onboarding transcript
  is part of the shared order context (4px).

- **4qa** (2026-12-18) Owner, asked how to name the live products:
  "Mention live", then chose "Keep names, mark Live". Rule: the live
  products keep the names in the signed brief ("MubinFlow for
  Insurance Brokers", "MubinFlow Marketing"); the six coming-soon
  products keep the "MubinFlow - X" names (4ir). Every product whose
  status in the order is live shows a visible "Live" mark, as
  coming-soon products show "Coming soon" (4is); a product not live
  never shows it. Status follows the order's record (signed brief
  plus amendments, 4py): the signed brief has Marketing not live yet.

- **4qh** (2026-12-19) Owner: "The preview will basically help the
  customer understand how the landing page will look like. Cause thats
  the main reason the concepts are important. If they just words that
  wont be applied then they are not concepts anymore". Rule: a concept
  binds the build.
  - The preview image must show the landing page as it will be built.
  - The judge refuses an image that does not match its concept.
  - The chosen concept and its preview image are recorded with the
    owner's go, and every later step (pictures, design, build) is
    given them as the reference.
  - The built landing page is captured and judged against the chosen
    preview. A page that departs from it is refused, and does not
    reach the owner.

- **4qj** (2026-12-19) Owner, with five sample images: "The concepts
  preview should be in similar style". Rule: each 4qf preview is the
  landing page's first screen as a desktop shot, in that style.
  - Landscape 16:9, the page inside a browser window or on a desktop
    monitor, hero section only (header, headline, lead line, two
    buttons, one proof line).
  - One rendered 3D centrepiece that stands for the concept, with a
    few floating glass data cards beside it.
  - The real MubinFlow wordmark and the concept's palette and type.
  - The samples set the style only. Their claims (certified,
    compliant, ministry badges) and their invented logos are not
    copied: no compliance or certification claim reaches a prompt.

- **4qm** (2026-12-20) Owner, on the five concept previews: "all
  these concepts in terms of the text that is written are trash ...
  What do you mean approved? ... imagine you go to Apple's website, or
  ... any tech company that has a lot of solutions ... we are a
  software solution companies that literally doing everything for
  different sectors ... Quiet by Design, it's the best of them all,
  but still it's shit ... Visuals are fine, but the text is horrible."
  Rule: a landing headline, lead line and proof line read like a
  leading software company's first screen: they say plainly what the
  company offers and for whom (business software for UAE companies,
  across sectors), never an inward slogan, a process word ("Approved."),
  a language claim ("Arabic first") or a status line as the headline.
  The visuals of the previews stand; the words are redone.

- **4qn** (2026-12-20) Owner: "Not only redo only the [words] ... if I
  am a client ... browsing this website ... I wouldn't understand this
  is a tech company that has solutions for different sectors ... this
  tech company ... is massive. This is literally the strongest, most
  advanced tech company in the world ... with the solutions that I'm
  going to finish ... a client ... doing another tech company ... will
  be expecting something like really advanced, text-wise,
  visuals-wise, everything ... I really need you to figure out why is
  this happening ... if I open a new session that doesn't know
  anything about my repo ... it will come with better options than
  this. So what's going on here?" Rule: the mubinflow.ae concepts are
  redone whole, not only their words: the site presents MubinFlow as
  a major, advanced multi-sector software company; the positioning is
  the owner's, registered in the order (4py); and for any client, the
  concepts must beat what a fresh model with no repository knowledge
  makes from the same site and brief.

- **4qo** (2026-12-20) Owner: "I need a huge step up in the mentality
  and how the agents are working ... This is nowhere near from being
  the best marketing agency in the UAE ... I can name a lot of people,
  a lot of agents, companies, even random chats that can do better
  outputs than this ... I've injected so much ... and yet I'm getting
  trash." Rule: the way agents make work changes, not one output:
  quality of the idea and the craft comes first and is measured
  against the best (leaders and a fresh model), and compliance rules
  check the work after it is made instead of shaping it.

- **4qp** (2026-12-20) Owner: "audit the whole workflow ... This is a
  fully automated company that there won't be any human interface in
  terms of the operation or anything ... If there's anything that
  doesn't make sense, or you can upgrade to make the customer
  experience ... smoother and better, do it. I'm giving you green
  light." Then: "Yea client interaction is definitely needed. But i
  mean there is no human from the app side." Rule: no step of an
  order waits on a person from our side (operator, owner, lead,
  managing director): every such step is done by an agent or by the
  code, with a fallback when it fails. The client still sees, answers,
  picks, approves and pays; those steps stay the client's, with
  reminders. Money, public-brand and outreach terms the owner sets
  (prices, included rounds, deposits) are data the flow reads, not a
  person it waits for.

- **4qq** (2026-12-20) Owner: "Yeah, the prices, I didn't set them up
  because I didn't know the actual cost till now, so I couldn't set
  the pricing. So don't worry about the pricing and anything related
  to payment now." Rule: pricing and payment are parked: no work on
  prices, payment, deposits, receipts, change-order pricing or
  billing until the owner reopens them; the flow must not block on
  them meanwhile.

- **4qr** (2026-12-20) Owner: "Yeah, 2 rounds of revisions. That's
  the maximum that we can do." Rule: every client order includes two
  revision rounds and no more; the client is told this up front, the
  flow counts the rounds, and a third request is not taken as a
  revision round.

- **4qs** (2026-12-20) Owner: "No, there isn't a deposit. They pay
  the full amount in advance, which I'm gonna set later once I know
  the actual costing." Rule: no deposit; the client pays the full
  price before work starts; the amount is set later by the owner
  (payment work stays parked under 4qq).

- **4qt** (2026-12-20) Owner: "No, we don't host. In case someone
  doesn't have a host ... We give them a zip file for the website and
  everything. And we tell them this is the website. Once you get a
  host, we will help you in the link up. But from our end, we will
  deliver, because maybe they will not buy a host for some time ...
  So we keep a notification in our system later on, because our
  system should have sort of a CRM inside. So it knows every client,
  his history, everything should be registered in there." Rule: we
  never host client sites. A client with no host gets the finished
  site as a zip with plain EN/AR instructions, and the order is
  delivered and closed on our side; when they get a host, we help
  connect it. Our system keeps its own client record (CRM): every
  client, every order, its history and every message, with follow-up
  reminders (e.g. "no host yet") raised from it automatically.

- **4qu** (2026-12-20) Owner: "In parallel. Start building the app.
  It will be hosted on the same website "mubinflow.ae" so when
  someones presses "start" for mubinflow - marketing, the app should
  launch. Later also I will build a mobile map based on it." Rule:
  the client app for MubinFlow Marketing is built now, served under
  mubinflow.ae (it must feel like the same website); the Start button
  for MubinFlow Marketing on the site opens it; every screen's data
  comes through one API so a mobile app can be built on it later.

- **4qv** (2026-12-20) Owner: "You can use the knowledge we have and
  tools in the repo. I am expecting to see an astonishing Result in
  the visuals and user experience. It has to feel like a big company
  made it such as "anthropic" or any similar international company.
  The standards should very high." Rule: the client app's visuals and
  experience are held to the level of leading international product
  companies (Anthropic and peers): every screen is judged against
  their real product screens with the repo's own design packs and
  judges before it is shown, and the owner sees the screens before
  anything goes live.

- **4qw** (2026-12-20) Owner: "Emails for otp. Phones for database
  only". Rule: clients sign in with a one-time code by email only; no
  SMS or WhatsApp codes. The client's phone number is collected and
  kept in our client record only, never used to sign in.

- **4qx** (2026-12-20) Owner: "There is no mark paid. If stripe
  payment is done, it should be automatic. No one can mark something
  paid, this is an automated function linked to stripe". Rule: an
  order becomes paid only when Stripe confirms the payment, by the
  verified Stripe event, automatically; no screen, action or command
  lets anyone mark an order paid. (Prices themselves stay parked,
  4qq.)

- **4qy** (2026-12-20) Owner: "Change orders as well is not
  applicable, prices will be set and no manual adjustments". Rule:
  there are no change orders and no manual price setting or
  adjustment anywhere: every price comes from the set price list
  (when the owner sets it, 4qq); no screen, action or command lets
  anyone set or change a price on an order.

- **4qz** (2026-12-20) Owner: "Live checks are automated as well. It
  should require human intervention" (read, from "automated as well"
  and 4qp, as "should not require"). Rule: the check that a client's
  site is live runs automatically (fetch the domain, match the
  delivered build, record the result as the system); no person
  confirms it and the live-check screen goes.

- **4ra** (2026-12-20) Owner: "For the read only, thats a dashboard
  that i can open and check the status of the app in all its aspects
  and generate reports accordingly in all types needed." Rule: the
  owner has a private, read-only dashboard (owner sign-in only, never
  shown to clients) showing the state of the whole business and app:
  clients, orders and stages, health, costs, quality, standing and
  alarms; and it generates reports on any of these in every needed
  format (on screen, PDF, spreadsheet, CSV), EN and AR. Nothing in it
  lets anyone change an order.

- **4rb** (2026-12-20) Owner: "the vision should be always really big
  and ambition. every client would like to have the best thing. we
  can treat small business like they are weak and doesnt deserve a
  professional top notch quality" (read as "can't"). Rule: every
  order's vision is written big and ambitious, whatever the client's
  size; no read, brief, concept or copy frames a client as small,
  modest or limited, or lowers the bar for it. Every client gets the
  same top-tier standard; size changes scope, never quality.

- **4rc** (2026-12-20) Owner: "i think you should open sub sessions
  instead of more tasks here". Rule: new units of work go to full
  sub-sessions on their own machines (Sonnet), each on its own branch,
  not to in-session workers on the lead's machine; the lead's machine
  keeps integration and review only.

- **4rd** (2026-12-20) Owner: "yea it should not require. operation of
  the app should be fully automated and senior agents in the
  organization chart should approve stuff depending on the matter
  itself. agents should act like a real company rather than having one
  way workflow." Rule: 4qz is confirmed (no person confirms a live
  check). Every approval inside an order is made by the senior agent
  the org chart names for that matter (creative, copy, brand, build,
  quality, money, client), with escalation to the next senior seat on
  doubt or disagreement; agents consult each other as a company does,
  not one fixed line of steps.

- **4re** (2026-12-20) Owner: "once they start the service and share
  their documents and request and the agent gets all the information
  needed, a payment should happen prior even doing the concepts.
  otherwise clients might take our concepts and apply them somewhere
  else." Rule: the client pays the full amount once the intake is
  complete (documents shared, brief confirmed) and before any concept
  is made; no concept work starts on an unpaid order.

- **4rf** (2026-12-20) Owner: "yea we can do another 5 concepts. and
  btw concepts should be totally different from each other, so its not
  a matter of just changing the layout or font or colors, it should be
  literally totally different." Rule: the five concepts differ in idea,
  story, structure and visual world, not in layout, font or colour
  alone; a set that does not is remade. If the client likes none, one
  more set of five is made, not counted as a revision round.

- **4rg** (2026-12-20) Owner: "client goes silent after paying then we
  make it clear in the terms and conditions that after a month their
  request will be not valid and there is no refund and the case is
  closed so they have to make a new order. if they get silent before
  making the payment then its fine. however, we send reminders in both
  cases every 24 hours once on their registered email which they
  signed up with." Rule: a client silent on a step that needs them gets
  one reminder every 24 hours to their sign-up email, before and after
  payment. Thirty days of silence after payment closes the order, with
  no refund; a new order is needed. The terms state this.

- **4rh** (2026-12-20) Owner: "formal arabic always unless a client
  asked for something specific like gulf or anything else". Rule: all
  Arabic we write (app, messages, deliverables) is formal Modern
  Standard Arabic, unless the client asks for a dialect.

- **4ri** (2026-12-20) Owner: "all will be available, we wont launch
  partially". Rule: every service of the module launches together; no
  partial launch.

- **4rj** (2026-12-20) Owner: "telr? who said telr? we use stripe
  only". Rule: Stripe is the only payment provider; any other provider
  code goes.

- **4rk** (2026-12-20) Owner, on what is inside an order: a new page
  and an extra language are fine inside the order; "a logo is a
  different service so a different chat. every service has a different
  chat, so we direct them with a link to the other service"; social
  posts the same; "concepts cant be changed once approved". Rule: new
  pages and extra languages are accepted within the order. A request
  for another service (logo, social posts, any other) is answered with
  a link to that service's own chat, never handled in this one. A
  picked concept is locked: no change of direction after the pick.

- **4rl** (2026-12-20) Owner: "we can accommodate all those edits you
  mentioned such as phone number or staff name or price, our agent can
  update that in a minute thats not a big a deal". Rule: corrections to
  the client's own facts (phone, address, staff names, prices, hours)
  are made by the agent on request, at any time, and never count as a
  revision round.

- **4rm** (2026-12-20) Owner: "if a client refuses to approve after
  the 7 days, we share an email asking for his issue exactly. and on
  the website their should be a support page with FAQ and form to fill
  for complaints or any related matters". Rule: when the 7 days after
  the last round pass with no approval, the client is emailed and asked
  what exactly the issue is. The site has a support page: FAQ and a
  form for complaints and related matters; each form entry is filed
  and handled by the senior agent for that matter (4rd).

- **4rn** (2026-12-20) Owner: "they cant change the concept after 5
  mins of approving one". Rule: for 5 minutes after the pick the client
  may change it to another concept of the same set; after 5 minutes the
  pick is locked (4rk) and no work starts on it before then.

- **4ro** (2026-12-20) Owner on prices: "will do it once all services
  pass and i get the exact cost of each (all API's used)". Rule: the
  price list waits; each service's real cost per order (every paid API
  call) is measured and reported to the owner first.

- **4rp** (2026-12-20) Owner: "we will share concepts directly after
  payment (i dont think it would take more than 2-3 minutes to generate
  the concepts". Rule: the concepts are made and shown straight after
  payment, within minutes; there is no wait between paying and seeing
  them, so no cancel-before-concepts case exists.

- **4rq** (2026-12-20) Owner: "no third set. we ask for feedback to
  adjust one of the concepts (its a live smart chat so the agent should
  act like a proper sales guy and understand what is going on, i cant
  draft a reply for every case". Rule: after the second set, no third;
  the chat agent reasons like a senior salesperson, asks for feedback
  and adjusts one concept. No scripted replies per case.

- **4rr** (2026-12-20) Owner: "we have to fill in many text and even
  upgrade their existing text from previous websites if they exist ...
  all skills needed has to be injected in code for the agents to act
  like seniors". Rule: we write all text, and rework any existing site
  text, as part of the order; the skills for that live in the agents'
  code and packs.

- **4rs** (2026-12-20) Owner: "all websites come in english and arabic
  by default". Rule: EN and AR are always included; a third language is
  the "extra language" of 4rk.

- **4rt** (2026-12-20) Owner: complaints "they fill the form and i will
  check the email". Rule: every support-form entry is also emailed to
  the owner's management address. The address lives in configuration,
  never in this public repository.

- **4ru** (2026-12-20) Owner: "we are not vat registered so ignore vat
  totally". Rule: no VAT anywhere: no VAT line, rate or wording.

- **4rv** (2026-12-20) Owner: "make sure not a single sub session is
  left out with gaps. everything has to be closed fully and merged in
  green ... when you say something is done, am assuming its perfect
  and we wont end up with bugs later". Rule: a unit is done only when
  every gap its worker reported is closed, the full check set is green
  on the integration branch (not only the unit's own tests), and a live
  run is filed. No unit is reported done with a known gap.

- **4rw** (2026-12-20) Owner, the services of the module: "website /
  logo including (business cards, email signatures, stamps) / social
  media content creation / SEO, GEO AND RELATED SERVICES / social media
  scheduling and campaigns management. for UGC, photography and
  videography, we will need to start a campaign to collect talents and
  influencers first then we can launch it". Rule: five services launch
  together (4ri): website; logo with business cards, email signatures
  and stamps; social media content creation; SEO, GEO and related
  services; social media scheduling and campaign management. Each has
  its own chat (4rk). UGC, photography and videography launch later,
  after a talent and influencer recruiting campaign.

- **4rx** (2026-12-20) Owner: "for the zip file it includes the full
  delivery along with the guide for all possible domains in terms of
  the set up guide". Rule: the delivery zip holds the full delivery
  and a set-up guide that covers every common domain registrar and
  host, step by step.

- **4ry** (2026-12-20) Owner: "for the silence on social posts, yes
  after 48 hours its automatically approved. and whenever we have any
  content created an email with the preview link should be shared with
  the customer with 48 hours reminder. they have to log in and approve
  or share comments for a one free revision". Rule: every content piece
  made for a client (social and the other content services) is emailed
  to the sign-up address with a preview link at once; the client signs
  in to approve it or comment. One free revision per piece. A reminder
  is sent, and 48 hours of silence approves the piece. Websites keep
  4rm: silence never approves a website.

- **4rz** (2026-12-20) Owner: "we dont sell domains. we just guide how
  to host". Rule: we never sell, register or resell domains, and never
  host (4qt); our help with going live is guidance only: the zip guides
  (4rx) and answers in the chat.

- **4sa** (2026-12-20) Owner, on the app design: "would 'meta' for
  example accept this app by their standard of design? if not then
  you didnt do the right thing. think of me like 'meta' 'apple'
  'openAI'", and "i am expecting such design for the app or even
  better 'Smooth 3D UI motion graphics animation, a translucent
  frosted glass dashboard floating in dark space, glowing holographic
  data rings smoothly rotating and expanding, subtle camera push-in,
  iridescent light reflections gliding across metallic edges, 60fps,
  ultra-clean big tech product reveal style, Octane render.'" Rule:
  the pass mark for every app screen is that a big-tech design team
  would ship it unchanged. The app's look is dark space, frosted
  glass panels, live holographic rings for state, camera push-in on
  transitions and light gliding on edges, at 60 fps, with a
  reduced-motion fallback and full Arabic RTL. Owner: "the app
  visuals and pictures you shared with me earlier are 100% rejected
  and no where near my vision": every earlier app look and shot is
  rejected, none is a base.

- **4sb** (2026-12-20) Owner: "you can generate pictures using nano
  banana using google api you have and animate them as well. and in
  terms of my logo and brand identity you have to follow". Rule: app
  imagery is made with Nano Banana through the Google API and
  animated; the app follows the MubinFlow logo and brand identity as
  filed in the mubinflow.ae order (wordmark, ink 10151C and 232B36,
  slates, paper F4F6F8, never pure white, one yellow F7C948; calm,
  ultra-luxury, minimal, never loud).

- **4sc** (2026-12-20) Owner sent two app mock-ups: "at least something
  like this". Rule: those two are the minimum bar for the client app
  (kept in the private references repo, ours/app-look-owner/): a dark
  frosted glass panel floating in dark space, a warm amber rim light
  and glow, a glowing gold node on the progress track, glass buttons,
  cards and a glass pill language switch, a floating glass tab bar,
  quiet light type. The 4sa vision goes further than them.

- **4sd** (2026-12-20) Owner: "all our agents should have this as a
  rule: BANNED UI/UX & VISUAL PATTERNS (STRICT ENFORCEMENT)", followed
  by five lists: layout and containers, colour and lighting,
  typography and bilingual, iconography, motion and interaction. Rule:
  the full text is kept word for word in docs/standards/ui-bans.md.
  Every agent that designs, builds, reviews or judges a screen, site,
  app or visual works to it, for clients and for us, and every check
  that can be made by code fails the work that breaks it.

- **4se** (2026-12-20) Owner, on 4sd against older guidance: "which
  2 contradicts, pick what is better"; "add more guidelines that would
  prevent cheap and basic designs"; "anything that looks like it was
  made with AI we also need to avoid it"; "no one should look at any
  design we made and say 'it was made with ai in 2 minutes'; I want
  them to have a premium feel of what we deliver". Rule: the lead's
  ruling on each clash, the anti-cheap list and the machine-made list
  are kept in docs/standards/ui-bans-2.md (text in
  docs/briefs/w-k-ui-bans-2.md) and bind every agent like 4sd; every
  picture and page faces a "would a viewer guess this was generated?"
  judge, and a yes fails it.

- **4sg** (2026-12-20) Owner: "these guidelines i am sharing are not
  for the sub sessions only. they are for the repo code. my agents
  need to follow the guidelines fully." and "we always generate
  pictures with nano banana 3 so we have no issues." Rule: 4sd, 4se
  and 4sf are coded into the product: every MubinFlow agent that
  designs, writes, reviews or judges carries them in its prompt and
  its checks, and a test fails if one does not. Every picture is made
  with Nano Banana 3 through our Google door; no stock or free-library
  photographs anywhere (this replaces the free-library allowance in
  4sf).
