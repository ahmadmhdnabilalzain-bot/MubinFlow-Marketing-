# Ledger readings, part 6 (4di to 4ep)

The lead's text and the full original of each entry as it stood in
LEDGER.md before the second 4uh pass. The ledger keeps the owner's words.

### 4di. Build and study first, proofs later (owner, 2026-12-10)

- **Owner's words**: "no you need to finish the build and the
  higgsfield study. what i have in mind is totally a different
  standard."
- **Meaning**: no proof pieces are asked for now. The lead finishes
  the code build rounds and the Higgsfield study (4dh), then wires
  the chosen tools, before any proof is proposed again. The owner's
  bar is far above anything shown so far; the Higgsfield samples
  are the floor, not the target.

### 4dk. Prompts are a method, not a library (owner, 2026-12-11)

- **Owner's words**: "When it comes to prompts. I believe its not about
  copy and paste blindly, you should basically generalize the concept
  so that it works with whatever media created needed. So basically
  you need to reverse engineer the process"
- **Meaning**: the samples, recipes and cookbook are evidence, not
  templates. From them we derive the method: why each move works, as
  rules that hold for any piece. A prompt is then built from the brief
  through that method, for any media type and any model, including a
  kind of piece no sample shows. The recipes become worked examples of
  the method. The code builds prompts from a structured spec through
  one shared grammar, with a thin layer per model family, and can take
  any reference piece apart into the same spec.

### 4dl. Go direct to the makers; keys from the owner (owner, 2026-12-11)

- **Owner's words**: "Fine give me a prompt for the local session to
  generate all those api's key"
- **Meaning**: the owner approves going direct to the makers where
  Higgsfield's public API stops: OpenAI, Google, BytePlus, Topaz,
  Sync and ElevenLabs, plus Higgsfield's own API and a Claude API
  key for live evals (`MARKETING_CLAUDE_API_KEY`). The owner creates
  the accounts and keys from a local session; keys go only into the
  environment's secret forms, never into chat or the repository.

### 4dm. 10 out of 10 on Higgsfield mastery (owner, 2026-12-11)

- **Owner's words**: "We have to reach 10/10 on them all except
  proven mastery since it depends on the previous ones"
- **Meaning**: knowing the tools, knowing why they work, and being
  able to use them from our system must each reach 10 of 10; proven
  mastery follows from those once proofs are allowed.

### 4do. Topaz dropped; fal.ai studied as one key for many (owner, 2026-12-11)

- **Owner's words**: "Topaz is useless i tried it before ignore it
  Btw what about fal.ai ? Would it get your more access with the
  api?"
- **Meaning**: no Topaz adapter, key or study. Upscaling and frame
  rate come from routes on fal.ai, Higgsfield or the makers. The lead
  maps fal.ai's current catalogue against the gaps in Higgsfield's
  public API (unit FA1 in `docs/briefs/round-10.md`) before
  recommending whether a fal.ai key replaces any direct key.

### 4dp. Study the repositories the owner sent (owner, 2026-12-11)

- **Owner's words**: "check all these", with nineteen GitHub links:
  Seedance and GPT Image prompt collections and skills, film and
  montage tools, fal.ai studios and picture workflows.
- **Meaning**: each repository is read, its licence noted and its
  method compared with our pack; the verdict is adopt, adapt or skip.
  Nothing is installed or run from them and no code or prompt is
  copied (units RP1 to RP6 in `docs/briefs/round-12.md`).

### 4dq. Words as strong as the media (owner, 2026-12-11)

- **Owner's words**: "Also i think in parallel you need to make sure
  that not only the media creation is perfect. A big part is
  actually the content copyrighting, stories, hook and such stuff.
  You need to build this gap perfectly as well."
- **Meaning**: copywriting, story and hooks get the same programme
  as Higgsfield (4dm), run in parallel with it: study the best
  primary sources, measure the copywriter, creative director and
  social media manager with blind answers and independently written
  questions, score strictly, then close every gap and make the packs
  agree. Units WS, WB, WQ and WC in `docs/briefs/round-16.md`.

### 4dr. Work the way a real agency works (owner, 2026-12-11)

- **Owner's words**: "You have to build their workflow the same way a
  real human marketing agency would operate. So create whatever
  environment is needed for them to actually do so."
- **Meaning**: the agents run the rituals and flow of a real agency,
  not only documents and sign-offs: internal meetings (kick-off,
  ideas session, creative review, weekly work-in-progress, retro), a
  quick question to a colleague (consult, round 19), client amend
  rounds, traffic and capacity, and a standing rhythm per client.
  The lead builds the environment for this in our own code (4dg).
  Study and units in `docs/briefs/round-20.md`.

### 4ds. Our own web reader, in place of Firecrawl (owner, 2026-12-11)

- **Owner's words**: "Reverse engineer firecrawl. Find a way to build
  something in the code that let the agent browse. Check github or any
  source to build this feature"
- **Meaning**: we build a reader of our own that does what we used
  Firecrawl for: read any public page (rendered when it needs a
  browser) into clean text, map a site, crawl a few pages, and read
  PDFs. It uses the browser we already ship (`playwright-core`) and
  open libraries under permissive licences. Firecrawl's own code is
  AGPL: we study its public documents and API shape only and copy no
  code. Search stays with the agents' built-in web search; a search
  engine of our own would need a paid search API (an owner decision).
  Brief `docs/briefs/round-22.md`.
- **Owner, same day**: "We dont need to copy firecrawl, we need
  something stronger that actually captures websites not just by
  text, it should include visuals. There are many stuff already
  similar to this on github which could help you in the build"
- **Meaning**: the reader also captures what a page looks like:
  full-page and screen pictures at desktop and phone sizes, the page
  cut into its sections with a picture and the words of each, the
  look of the brand (colours, fonts, logo, buttons, spacing) as
  tokens, the images it uses, a short scroll recording, and an
  optional description by a vision model. Open-source projects on
  GitHub are studied for method; only permissively licensed libraries
  are used, as dependencies; no code is copied. Brief
  `docs/briefs/round-25.md`.

### 4dt. Agents learn over time (owner, 2026-12-11)

- **Owner's words**: "Also our agents should develop with time. So
  mistakes are not repeated and knowledge is growing. A loop is
  needed for sure"
- **Meaning**: a learning loop in our own code. Every return in
  review, client amend, failed check and retro finding can become a
  short written lesson. A named role approves it before it counts.
  Approved lessons are put in front of the right agent at the start
  of each matching task. A repeated mistake is counted and sent up.
  Lessons that hold across clients are collected for the lead to
  turn into pack changes, which go through the normal checks and
  tests, so the packs grow. One client's lessons never reach another
  client or the public repository. Brief `docs/briefs/round-27.md`.

### 4du. Product name and home (owner, 2026-12-11)

- **Owner's words**: "Btw the app will be \"mubinflow - marketing\"
  And it will on the same website of \"www.mubinflow.ae\" as an app
  extension"
- **Meaning**: the product is named "MubinFlow - Marketing" (written
  with the brand's own capitals; Arabic "مبين فلو - التسويق" [AU]).
  It is not a separate website: it runs on www.mubinflow.ae as an
  extension of the main MubinFlow app, at the path `/marketing`, and
  will share the main app's sign-in and accounts once it is linked
  (`docs/link/mubinflow.md`). Until then the path is set by one
  setting, so the app also runs on its own for testing. Brief
  `docs/briefs/round-28.md`.
- **Owner, same day**: "MubinFlow - Marketing This way": the name is
  confirmed with these capitals.

### 4dv. Standalone services and two new agents (owner, 2026-12-11)

- **Owner's words**: "And in terms of the web developer we have, he
  need also to master website designs models including webgl, gsap,
  three.js,,,etc. and it will definitely get the help from the team
  when it comes to media generation related to the website he is
  building for a client. Regarding pricing, its the same concept (x5)
  And about the logo designer, he also need every skill related to
  that task, and it can work with all file formats required and common
  in the business standard. Also we will add another agent for company
  profile creation and media and business kits needed for any
  business. Since we already build alot knowledge already, adding on
  the top of it to add such services would make it easier. And so
  single agent works on his own. Everyone is part of the team but the
  reporting and approvals differ as per the service requested. For the
  website, the agent will communicate with the client for an access to
  the host so that the agent will upload and his website and do the
  full set up, the same way you build websites for me and host them
  after i give you access"
- **Meaning**:
  - The web developer masters creative web: WebGL, Three.js, GSAP,
    shaders, scroll and 3D scenes, with performance, accessibility and
    reduced-motion rules. The team makes the site's media for it
    (generation specialist, motion, copy, Arabic).
  - A new **logo designer** agent: the whole identity craft, Arabic
    and English marks, and every standard file format (vector, print,
    screen, favicon and app icon, colour spaces), with guidelines.
  - **Company profile and business kit**, the Brand Identity
    Designer's: company
    profiles, stationery, cards, email signatures, decks, brochures
    and the kits a business needs, built on the existing brand kit.
  - Website, logo and company profile can each be bought on their
    own. One agent leads each service, the team helps, and each
    service has its own reporting and approval route; a client who
    buys a logo does not go through a full marketing strategy.
  - Price is API cost times five (4ch), for these services too.
  - For a website the agent asks the client for access to the host
    through the app's secure form (never chat or email), uploads and
    sets the site up fully, staging first, live only after the
    client's approval, then tells the client to change or remove the
    access.
  - Built on the knowledge we already have. Studies in
    `docs/briefs/round-29.md`, builds after.

### 4dw. Award-level websites from a short brief (owner, 2026-12-11)

- **Owner's words**: "Our website builder should be easily able to
  generate any website like these:" (twenty sites: Lando Norris,
  Igloo Inc., Messenger by abeto, Lusion, Active Theory, Zentry, Apple
  AirPods Pro, Stripe, Linear, Raycast, Vercel, Shopify Editions,
  Dropbox Brand Guidelines, Stripe Press, Monument by SERIOUS.BUSINESS,
  Cartier, Locomotive, Unseen Studio, OFF+BRAND., Rive) "Apart from
  that, he should have the ability to go even further when it comes
  to 3d websites and animated content. The client will select the
  colors and tell us briefly what he wants and the agent will do the
  whole thing. Payment will be taken in advance once the client
  shares the inquiry so that can estimate the cost. Integrations with
  shopify and typical stuff that clients might ask about should be
  available too"
- **Meaning**:
  - The web developer reaches the craft level of those sites and goes
    further in 3D and animation. "Like these" means the same level of
    technique and finish, never a copy of their design, code, assets
    or brand: each client site is original.
  - The twenty sites are studied for technique (stack, scenes,
    motion, sections, speed) with our own capture tools; pictures
    taken for study are never committed.
  - The client picks colours and writes a short brief; the agent and
    the team do the rest, from design to live site.
  - Inquiry, then an automatic estimate (API cost times five, 4ch),
    then the client pays in full before work starts. Work beyond the
    estimate goes through a change order.
  - Integrations clients ask for are ready: Shopify first, then UAE
    payment gateways and buy-now-pay-later, WhatsApp, booking, CRM,
    email lists, analytics and pixels, maps, chat, content systems.
    Keys come from the client through the secure form.
  - Brief `docs/briefs/round-30.md`.

### 4dx. No GSAP; open tools of the same quality (owner, 2026-12-11)

- **Owner's words**: "Find an alternative with similar quality i dont
  mind"
- **Meaning**: GSAP stays out of our product (its licence is not an
  open one and bars tools that compete with Webflow). The default
  motion stack is open source: Motion (timelines, springs, scroll),
  anime.js 4 (timelines, scroll, SVG morph), Lenis (smooth scroll),
  Three.js with React Three Fiber and drei (3D), Theatre.js core (3D
  sequencing), native CSS scroll-driven animations and View
  Transitions, and our own Arabic-safe text splitter. Each GSAP
  effect gets a named open equivalent in the web developer's pack. A
  client site that already uses GSAP keeps it under the client's own
  licence.

### 4dy. Client pays hosting and domain; we set it up (owner, 2026-12-11)

- **Owner's words**: "Yea the client will pay and give us the access.
  It could be tasjeel.ae or godaddy or whatever service he bought the
  domain for. Our job is to fix the settings for him and run the
  website perfectly from the first shot"
- **Meaning**: the client buys and pays for the domain, hosting and
  provider services (payment gateway, Shopify) in the client's own
  name, directly with the provider; we charge only for our work (4ch)
  and never add the times-five on provider fees. The client gives us
  access through the secure form, at whichever registrar or host they
  use (for example tasjeel.ae or GoDaddy). Our agent does the setup
  there: DNS records and, where needed, nameservers, SSL, redirects,
  email records kept working, with every record copied first and each
  change approved by the client owner. Ownership, contacts, transfer
  and the domain's authorisation code are never touched. The site
  must work fully at the first launch: the pre-launch checks
  (staging, speed, links, forms, payments in test mode, mail, SSL,
  Arabic and right-to-left, phones) must all pass before go-live.

### 4dz. Names of the three services (owner, 2026-12-11)

- **Owner's words**: "Yea the service names are fine"
- **Meaning**: the services are shown in the app as "Website Design &
  Build" (تصميم وبناء المواقع), "Logo & Brand Identity" (الشعار
  والهوية البصرية) and "Company Profile & Business Kit" (ملف الشركة
  وأدوات الأعمال). The Arabic names go through the attested-usage
  check (4cx) before launch.

### 4ea. No cancellations; one free revision (owner, 2026-12-11)

- **Owner's words**: "There is no cancellations. He gets one revision
  free that has to have clear feedback that is workable, not a full
  rework"
- **Meaning**: for the three standalone services (4dz), payment in
  advance is final: no cancellation and no refund of work in
  progress. The terms say so plainly, and the client accepts them
  before paying. The price includes one revision round. Its feedback
  must be clear and workable: specific points on the delivered work,
  within the signed brief. The account manager checks it before the
  round starts and asks the client to clarify any vague point. A full
  rework, a new direction or a change to the brief is not a revision:
  it is quoted as a change order (API cost times five, 4ch) and paid
  before work starts. The rounds meter sells one round on these
  services. Where a law gives the client a right, the law prevails
  `[judgment]`; no claim of legal compliance is made.
- **Owner, same day**: "There is nothing called we cant deliver.
  Literally no excuse at all"
- **Meaning**: delivery is guaranteed; failure to deliver is not an
  outcome the product allows. Every service route is built with no
  dead end: each step has a second maker or route when the first
  fails (route table, 4db), a blocked task is escalated to the
  operator within the day instead of waiting, a missing client input
  is chased by the account manager with a dated reminder, and the
  hot list and rounds meter flag any job at risk before its date.
  No agent may close a paid job as undeliverable; only the operator
  can act on a stuck job, and the job stays open until delivered.

### 4eb. Right first time; weak quality forbidden (owner, 2026-12-11)

- **Owner's words**: "Weak quality is strictly forbidden. We are
  building things perfectly to avoid any api cost wastage. We do
  stuff perfectly from the first shot. You need to make sure that is
  in the code. We cant tolerate loses so make sure you are building
  things that way. This applies to every service we do"
- **Meaning**: for every service, the code makes the first paid call
  the right one. No paid call runs until its spec is complete and
  confirmed (brief, colours, words, sizes, rights), every free check
  has passed (rules, prompt lint, locks, preflight, ceilings) and
  the best route is chosen (4db). A cheap paid draft is not the
  answer (4db); free checks, plans and stills from our own tools
  are. Before delivery the quality reviewer scores the work against
  the brief, and weak work never reaches the client. Any paid call
  whose output is not used is recorded as waste with its cause; a
  second paid attempt needs a named cause and fix, and the cause
  becomes a lesson (4dt) so it is not repeated. The first-shot rate
  and the waste are shown to the operator. The tests prove it.

### 4ec. A glance at linked social pages is allowed (owner, 2026-12-11)

- **Owner's words**: "We dont need access to actually check the
  client social media pages initially. Who said its not allowed?",
  then "Thats a general check not insights. The same way any person
  would press that link"
- **Meaning**: an agent may open a client's or prospect's public
  social profile page that the business itself links (from its site
  or brief) once, the way a person presses the link, even where the
  platform's robots file turns automated readers away. It is a
  general look: what the page shows to a visitor, no crawling, no
  following further links, no collection of posts or figures, no
  log-in, and a sign-in wall is recorded, not worked around. Figures
  and post data still come through `public_read` (4bu) or the
  client's own connection. The robots rule still binds every other
  automated read.

### 4ed. A business card library by category (owner, 2026-12-11)

- **Owner**: "You can use this for inspiration and build a library
  for the business cards design:
  https://www.designrush.com/best-designs/print/business-cards They
  have them per category of business which is useful"
- **Meaning**: the brand identity designer gets a library of business
  card design patterns, grouped by business category, drawn from
  that gallery and other open sources as inspiration. The library
  records techniques (layout, type, colour, finish, stock, Arabic
  and English handling) in our own words, with a link to where each
  was seen; it never copies a design, keeps no downloaded images in
  the repository, and names no designer's work as ours. The site is
  read as a person browses it: allowed paths only, one request a
  second, no log-in, no forms.

### 4ee. Brochure templates as a second inspiration source (owner, 2026-12-11)

- **Owner**: shared the Envato Elements brochure templates gallery
  (elements.envato.com/graphic-templates/brochure) as "Another useful
  source for inspiration".
- **Meaning**: as 4ed, for brochures and company profiles: patterns
  in our own words with links, no copying, no downloads kept. The
  site sits behind a bot challenge that even its robots file
  answers with; agents do not solve or work around it. A worker
  tries one ordinary browser load; if the challenge stays, the
  source is recorded as not readable by agents and the library is
  built from open sources (printers' guides, open galleries,
  Envato's own public articles), with no dead end.

### 4ef. More inspiration sources for profiles (owner, 2026-12-11)

- **Owner**: "Alternatives:" Behance project search for company
  profile design, Magnific vectors for company profile design, the
  BrandPacks list of InDesign company profile templates, and
  Dribbble search for company profile.
- **Meaning**: sources for the brochure and profile library (4ee),
  under the same rules: patterns in our own words with links, no
  copying, no downloads kept, the real browser at one request a
  second, robots rules obeyed. Checked 2026-12-11: Behance and
  Magnific allow those paths; BrandPacks is open; Dribbble's robots
  file disallows `/search/`, so its search is not read and only its
  allowed pages (tags, single shots) are used.

### 4eg. No Claude API key until the build is finished (owner, 2026-12-11)

- **Owner**: "Leave claude api key. We didnt finish building still"
- **Meaning**: no live pilot run with the real agents for now. Case
  studies keep using a stand-in walk; the key question returns when
  the build is finished.

### 4eh. Build what we need instead of paying for others (owner, 2026-12-11)

- **Owner**: "No need for envato elements. From now on we build what
  we need instead of paying for others. Thats why there is something
  called reverse engineering"
- **Meaning**: no template or asset subscriptions. Where a paid
  product gives us something we can make ourselves at the same or
  better quality (templates, layouts, file writers, checkers,
  scrapers of open pages), we study how it works and build our own.
  Reverse engineering here means learning the technique, the file
  format and the method, then writing our own: never copying a
  protected design, code or text, never working around a block, a
  sign-in or a licence key. Paid model calls we cannot build (image,
  video, voice generation) stay paid under 4db and 4eb.

### 4ei. Our own app is client zero (owner, 2026-12-11)

- **Owner**: "What about the app design interface? Actually it would
  be the first actual test for our service"
- **Meaning**: the agency designs the MubinFlow - Marketing app
  interface through its own workflow, as for a client: assessment,
  creative direction, design system, screens, build, quality review.
  The audit and its weaknesses stay out of the public repository;
  the owner approves the new look before it ships, since it is what
  the public sees under the brand.

### 4ej. The owner is the first real client (owner, 2026-12-11)

- **Owner**: "So once you are done with the build. Actually i am
  gonna act as a client, and i am expecting mubinflow - marketing to
  build itself. The main logo is already on the other repo."
- **Meaning**: when the build is finished, the owner signs up and
  goes through our own onboarding as a client, and the agency
  designs and builds the MubinFlow - Marketing app interface (4ei)
  through its own workflow. The parent brand comes from the
  MubinFlow repository (`docs/brand/logo/final`): the MubinFlow
  wordmark, ink and paper colours; the brand accent is not chosen
  yet and is the owner's choice as the client. Until then, the
  client-zero audit only prepares; nothing is redesigned outside the
  workflow.

### 4ek. Client zero tests the design service end to end (owner, 2026-12-11)

- **Owner**: "So basically we will test the app capabilities in
  designing the website by actually asking it do design MubinFlow -
  Marketing app. It already knows the logo, the color palette and the
  font. Also you can tell it about the fields we require. And then we
  will be able to see what type of design, visuals, animation, and
  details its creating"
- **Meaning**: the lead prepares the client's hand-over (requirements
  screen by screen with every field and action, brief answers, brand
  files) without any design direction, so the agency's own design,
  visuals, motion and detail can be judged on their merit. The
  earlier client-zero audit's direction is not given to the agency.

### 4ef correction (lead, 2026-12-11)

- Behance's robots file shuts out named AI crawlers, Claude's among
  them, though it allows plain search paths to others; the 4ef note
  read only the general rule. Agents do not read Behance. Envato
  and Magnific answer agents with a security block; DesignRush too.
  Visual galleries reach the libraries only through what the owner
  browses and shares as a person.

### 4el. The minimum standard for websites (owner, 2026-12-11)

- **Owner**: shared six galleries of 3D and award-level websites
  (awwwards.com/websites/3d, peachweb.io, dribbble.com/tags/
  3d-website, webflow.com/made-in-webflow/3d animation,
  landing.love/categories/3d-website, refs.gallery/category/3d) and
  said: "This is the minimum standard"
- **Meaning**: every website and app interface we make, our own
  included (4ei), is judged against the level of the work in those
  galleries; below it, the quality reviewer returns the work (4eb).
  The galleries are studied for technique only, under the robots and
  no-copy rules (4ed); a gallery closed to agents is studied through
  what the owner shares.

### 4en. Mastery for the web developer and logo designer (owner, 2026-12-11)

- **Owner**: "I am expecting perfection and mastery. Not just a
  beginner agent." The web developer must design any website at the
  level of the 4el references and master 3D animation, UI/UX, visuals,
  fonts, motion graphics, Three.js, WebGPU and HTML, plus: conversion
  UX; type scales, grids and 8-point spacing; accessibility and speed
  budgets (LCP under 2.5 s, INP under 200 ms); scroll choreography;
  interactive 3D and custom components; design systems and tokens;
  browser QA and visual checks; design rules and critique rubrics;
  typography, composition and colour theory. "The same applies to the
  logo designer." Search GitHub for skills and tools; where a licence
  forbids use, learn the technique and build our own.
- **Meaning**: each of the two agents gets a skill matrix with a
  measured proof per skill; an agent counts as built only when every
  skill has passed its proof against the 4el references and the
  owner has seen the proof work. Tools under MIT, ISC, BSD or
  Apache-2.0 are used; others are studied and rebuilt (4eh). 4dx
  stands for GSAP unless its licence allows our use.

### 4eo. Stronger than Lovable, Figma and Wix combined (owner, 2026-12-11)

- **Owner**: "The web developer service for us should be stronger and
  more capable than "lovable" "figma" and "wix" combined. Apart from
  all the other stuff i mentioned. Thats the bar"
- **Meaning**: on top of 4el and 4en, the web service is measured
  against what those three products give a business together: a
  working full-stack site or app from a brief (Lovable); design
  files, components, prototypes and a hand-off a designer can edit
  (Figma); hosting, a client-editable site, shop, bookings, forms
  and search basics run without a developer (Wix). Each becomes rows
  in the skill matrix with a proof; the agency's work must beat each
  product's best output on the same brief, judged side by side.
- **Owner, correction**: "No i dont want full softwares. The
  expectation is websites only"
- **Meaning, corrected**: the service makes websites, not apps or
  full software. From Lovable it takes only what serves a website
  (a working site from a brief, its forms); from Figma, design files,
  prototypes and hand-off; from Wix, hosting, client editing, shop,
  bookings and forms on a website. No accounts, databases of users or
  app back ends beyond what a website needs.

### 4ep. GSAP stays out (owner, 2026-12-11)

- **Owner**: "Keep gsap out"
- **Meaning**: 4dx stands after the licence review: GSAP is free but
  not open source, under terms its owner can change and with a bar on
  competing builders. Motion and Lenis (MIT) are the default; a site
  that uses GSAP is rebuilt on open tools.
