# Ledger readings, part 2 (4k to 4ac)

The lead's text and the full original of each entry as it stood in
LEDGER.md before the second 4uh pass. The ledger keeps the owner's words.

### 4k. Buy at cost, and two attempts at most (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-12.md`.

- **Provider balances are funded for actual cost only.** The module
  never spends a client's payment on credits. It tells the operator
  what each provider's balance must hold for the plans approved (the
  estimated cost, with room for one second attempt), and the rest of
  what the client paid stays with the operator.
- **Two attempts at most.** A generated component (a picture, a
  clip, a voice line, a piece of music) may be generated twice, no
  more, and a piece's actual cost may not pass twice its estimate.
  This is a rule of the engine, not advice: a third attempt is
  refused. What then happens is the operator's choice, as a person:
  allow one more, make the piece another way (a template render from
  the client's own pictures), or drop it and tell the client why.
- This narrows a line of 4j: a change the client asks for on a
  generated piece uses the second attempt when it is still unused;
  otherwise it is a top-up. Changes to words and to template
  renders stay inside the price, one round a piece.
- **The agents must make the first request count.** A new shared
  pack, `media-generation`, holds the craft: choosing the model for
  the shot, writing the request, using the client's own pictures as
  references, never asking a model for text, logos or Arabic
  lettering (those are laid on by the template renderer), the checks
  before an attempt is spent, judging the result from analysed
  frames and sound, and changing one thing only for the second
  attempt.

### 4l. A scheduling platform where needed (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-13.md`. Each platform's
own interface stays the first route (4b). A scheduling platform, a
service that already holds the platforms' approvals and offers one
interface to many of them, becomes a second route wherever the
product needs it:

- before a platform has approved the operator's own application, so
  that outside clients can link accounts from the first day;
- where a platform's own interface cannot carry something the
  service can;
- never for boosting unless the same three guards on spend hold
  through it.

The route is a setting per platform, changed without touching
anything else, because both routes sit behind the same connector
interface. What the service charges for a client is an outside cost
like any other: metered for that client. Which service, and when to
subscribe, is the owner's decision because it is a subscription; the
lead brings the facts and a recommendation.

### 4m. The client's own keys (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-14.md`. Every platform on
the client's screen has a box where the client can enter the
credentials of its own developer application for that platform (a
key, a key and secret, or a token, as the platform issues them),
instead of linking through the operator's application. It is a third
way to reach a platform, beside the operator's own application and a
scheduling platform (4l), behind the same connector interface.

- **Only the client ever handles the key.** The client types it; it
  is sealed with the client's key at once; it is never shown again,
  to anyone: not to the client, not to the operator, not to an
  agent, not in a log. The screen shows that a key is held, its last
  four characters, when it was saved and whether its last test
  passed. The client can replace or delete it at any time.
- The key is tested on saving with a call that changes nothing.
- The operator's console shows only that the client uses its own
  key and whether it works.
- What a platform charges against that key is charged to the client
  by the platform, as with boosting.
- A side effect worth having: an application a business owns can
  usually act on that business's own accounts without the review a
  platform demands of an application serving others (verified for
  Meta in `docs/research/s3-meta-1.md`; to verify for the rest), so
  a client with its own key need not wait for the operator's
  approvals.

### 4n. Full access on each platform (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-15.md`. The agents must
be able to do on a platform what a senior specialist does in its
advertising manager: choose the type of campaign, set every
parameter, build and choose audiences, placements, bids, schedules
and tracking. Publishing and scheduling alone is not enough.

- **The connector carries the whole advertising surface.** A
  campaign is described once in a common form (objective, budget,
  schedule, audiences, placements, bidding, creative, tracking) and
  each platform's adapter adds every parameter that platform offers,
  typed and checked. Nothing a platform's interface allows is left
  out for want of a field.
- **The agents can look before they decide.** An eighth tool,
  read-only, lets an agent ask a linked platform what exists and
  what is possible: the account's structure, audiences, pixels and
  catalogues, the options for targeting, an estimate of an
  audience's size, past results. It changes nothing on the platform
  and needs no release; what it returns is data, never instruction.
- **Linking asks for every permission the service uses**, once, at
  set-up, and none it does not use (a platform refuses an
  application that asks for permissions it cannot show in use).
- **Access is not licence.** The agents still hold no token, and the
  rules stand: a campaign is built paused, launched inside the plan
  the client released, and anything the plan does not name asks the
  client.
- **Where the scheduling platform fits.** It publishes and
  schedules. Campaigns go through each platform's own advertising
  interface, by the operator's application or the client's own key,
  because a scheduling platform does not expose that surface.

### 4o. Everything an agency needs from a client (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-16.md`. The measure of
access is what a marketing agency asks of a client it takes on. The
packs already hold that list as a document, the access checklist
(`skills/client-onboarding/templates/access-checklist.md`): pages
and profiles, advertising accounts, analytics and tags, the search
console, the website and its domain, the store and product feed, the
customer list with its email, CRM and messaging platforms, and the
brand's own files.

- **The set-up screen is that checklist.** Every line of it is a
  thing the client can connect, by the operator's application, by a
  scheduling platform where that is enough, or by the client's own
  key, at the level a specialist needs to do the work and no lower.
- **Nothing on the list is left out of the product.** This replaces
  the earlier line that email and messaging, the website and
  conversion work were "not in the first version". They are built in
  waves, because each is its own connection and often its own
  approval: first social profiles, advertising accounts and
  measurement (analytics, tags, search console, pixels and
  conversions), since an agency that cannot measure cannot manage;
  then the website and the store; then email, CRM and messaging. A
  service is offered to a client from the day its connections exist.
- Still out: paying influencers, and more than one brand per client.

### 4p. Who handles comments and replies (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-17.md`. It is the
client's own setting, separate from the review switch:

- **The client handles them.** The agents send no reply. They still
  read comments and messages, log them, and put what needs the
  client's attention in the inbox.
- **The agents handle them.** Replies inside the reply rules the
  client approved go out without waiting, whatever the review
  switch says. Anything outside those rules, and every complaint or
  medical, legal or financial question, still comes to the client
  first: that part of the never-automatic list does not move.
- The lead's calls: the client must choose at set-up, there is no
  silent default, and until a choice is made no reply is sent. In
  the data, the reply rules become a standing release available
  from level 1, created at plan approval only when the setting is
  "agents".

### 4q. Competitor study (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-18.md`.

- **There is one, at the start.** The marketing strategist studies
  competitors when a client is taken on
  (`skills/marketing-strategist/playbooks/competitor-analysis.md`):
  the set of rivals, their offers and prices, their positioning,
  share of search, the adverts they are running, their reviews and
  their presence in search. It goes into the research dossier, which
  every later document is built from. The onboarding agent collects
  the rivals the client names.
- **What was missing is the watch.** The dossier is made once. An
  agency keeps looking: what rivals posted and advertised this
  month, what changed in their offers and prices, who is new. The
  lead adds it: a short monthly document, the competitor watch, made
  by the marketing strategist and read by the social media manager,
  the creative director, the PPC specialist and the performance
  lead before the month's calendar and paid plan are written.
- It uses what is public: the platforms' own advert libraries and
  transparency pages, rivals' public pages and price lists, reviews
  and search results. It contacts no one and copies nothing.

### 4r. No one will review the Arabic (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-19.md`. The operator has
no Arabic reviewer, so the product may not depend on one. The lead's
way of managing it, in three layers:

1. **Leave as little as possible to chance.** Arabic lettering is
   never drawn by a model: it is set by the renderer with a proper
   shaping engine and a known font, which does not misjoin letters.
   Numbers, dates and prices are written out by rule. At set-up the
   client confirms, once, how the brand and its products are written
   and said in Arabic; that sheet is used ever after.
2. **A second, independent check by machine.** Arabic words are read
   by a checker that did not write them, against a fixed list
   (grammar and agreement, register, numerals, mixed-direction
   lines, a translation back into English compared with the brief).
   Arabic speech is transcribed by a transcriber that was not told
   the expected words and compared with the script. A failed or
   unsure check holds the piece.
3. **The client is the reader.** A UAE business can read its own
   Arabic. With review on, the client sees every piece anyway. With
   review off, a setting, on by default, still shows the client the
   Arabic pieces before they go out; the client may switch it off
   and then accepts machine checks alone.

What this does not do is make a guarantee: the terms a client accepts
should say that Arabic content is checked by machine and that the
client may review it.

### 4s. What the media agents must master (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-20.md`: knowledge,
judgement and workflow of a senior editor and creator. Where each
part lives, and what is added:

- **Editing theory, audio, colour, standards**: the `video-editing`
  pack. Added: colour theory; sound design; a file that diagnoses
  technical faults (compression, colour shift, noise, sync) from
  symptom to cause to fix; where each control lives in Premiere,
  Resolve, CapCut and Final Cut.
- **Cinematography** (framing, composition, light, camera movement),
  **storyboards and shot lists**, **hooks, narrative and retention**
  as decision frameworks, **trends and formats**: the
  `video-production` pack. Added: cinematography in depth, a
  storyboard format, the three frameworks, and how trends are
  watched each month.
- **Platform optimisation and export settings**: the `platform-specs`
  pack and its delivery ceilings; export presets are those figures
  as ready sets.
- **Branding and creative direction**: the creative director's pack.
- **Generation**: the `media-generation` pack.
- **Judgement that can be shown**: a scoring sheet, one to ten with
  written anchors, for hook, story, pacing, clarity, picture, colour,
  sound, titles, brand fit, platform fit and technical quality; a
  feedback note in a professional's form, with timecodes and
  reasons; and for each pack ten worked decisions, each with the
  situation, the options, the senior choice and why.
- **The stance**: every agent's instructions open by saying it works
  at the level of a senior practitioner of its craft, holds work to
  professional standards and justifies its decisions. The lead's
  note: the stance alone changes little; the knowledge, the worked
  decisions and the scoring sheets are what make the difference, so
  all four are built.
- The knowledge base an agent retrieves from is the packs themselves:
  each has a router, and an agent opens only the file a task needs.

### 4t. Applied, and better than the best (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-21.md`. Knowledge in a
pack is not the test. The test is the work: content that stands
beside what the six agencies the owner named publish, and is better.

- **A bar that can be checked.** A scout reads what those agencies
  show in public (services, case studies, the work itself) and
  reports facts, without judging them. From it the lead writes
  `docs/standards/quality-bar.md`: for each kind of content, what
  "better" means in terms a reviewer can score.
- **Made, not described.** A finished sample is produced from the
  packs alone, start to end: brief, script, storyboard, title sheet,
  edit list, a rendered video, its measurements, its check report
  and its score. The lead looks at the frames and the numbers before
  the owner sees it, and each fault found goes back into the pack
  that should have prevented it.
- **Every pack is run, not only read.** A fresh agent holding only a
  pack does its scenarios, and an independent grader scores the
  answers against the pack's rubric and the quality bar. A pack that
  cannot produce senior work is rewritten.
- **Generated pictures, video and voice need the real services.**
  Samples of those wait for the operator's ElevenLabs and Higgsfield
  access and a small spending limit set by the owner.
- No claim is made about quality until there is work to show.

### 4u. A way to watch and to listen (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-22.md`. The agents judge
from measurements and still frames; what needs eyes on moving
picture or ears was marked for a person. The owner's ruling: find a
tool that watches and listens, and use another maker's model for
that one task where it is the one that can.

- **A viewer.** The product gains a port, the viewer: a model that
  takes the finished file itself, picture and sound, and answers a
  fixed list of questions about it: motion, artefacts, whether lips
  and sound agree, whether the product stays true while it moves,
  how names and prices are said, the tone of a voice, the mood and
  tempo of music, whether words on screen can be read. Each answer
  comes with how sure it is.
- **It is a check, not the author.** The agent that made the piece
  never says it watched it. The viewer's report is an input like the
  measurements; an unsure answer, or a viewer that is not connected,
  still holds the piece for a person, who in this product is the
  client.
- **Which model** is a fact to verify, not to assume: a scout reads
  the makers' own pages for which models accept video and sound
  today, including the model the owner named, what they cost, their
  limits, and what they do with what they are sent. The adapter is
  built for the one that fits, behind the port, so it can be
  changed.
- This also strengthens the Arabic check (4r): Arabic speech can be
  listened to, not only transcribed.
- It narrows the open question on generated video and voice when
  review is off: a piece the viewer passes with confidence can go
  out; the rest is shown to the client.
- The owner named a second candidate
  (`docs/direction/2026-12-06-owner-direction-23.md`). Both named
  models go to the scout on the same terms: whether the model exists
  under that name, what it accepts, what it costs, whether a UAE
  company can use it, and where a client's files would be processed
  and kept. The choice is made on those facts.

### 4v. A preview of every approved piece (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-24.md`. Every piece of
media the module has approved can be seen and played inside the app.

- **A library screen.** Pictures, videos, voice-overs and music that
  passed sign-off, each with a preview that plays in the app, what
  it is for, where and when it is scheduled or was published, and
  its place in the month's plan. The client can look through it by
  month, platform and kind of content.
- **Approved means signed off inside the module.** Attempts that
  were rejected are not shown to the client; the operator can see
  them, with their cost, in the console.
- **The module keeps its own copy.** A provider's link to a
  generated file lapses within days, so every approved file is saved
  in the product's own store the moment it is accepted, together
  with a light preview version made for fast loading in the app. The
  full file is what goes to the platforms.
- **Kept only as long as it may be.** How long a file stays follows
  the client's account and each platform's rule on keeping its data;
  when a client leaves, the files are removed after a stated period.
- The same screen is where the client finds a piece again to ask for
  a change or a top-up.
- **Posted means gone from the preview**
  (`docs/direction/2026-12-06-owner-direction-25.md`). The library
  holds what is approved and waiting. When a piece has been published
  everywhere it was scheduled for, it leaves the library and its
  preview file is deleted; the client sees it from then on where it
  lives, through the link to the live post in the month's results.
  The lead's call on the full file: it is kept for a short period
  the operator sets (thirty days unless changed), so that a post can
  be repaired or cut for another platform, and is then deleted.

### 4w. An Arabic expert among the agents (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-26.md`. The agency gains
an eighteenth role, the Arabic language editor.

- **What it does.** It reviews everything in Arabic before sign-off:
  captions, adverts, scripts, on-screen titles, replies, reports. It
  checks grammar and agreement, spelling, the register (Modern
  Standard, Gulf or Emirati usage as the brand sheet says), numerals,
  dates and prices, lines that mix Arabic and Latin, names and their
  transliteration, tone and cultural fit, and that the Arabic says
  what the English says where both exist. It never reviews its own
  writing: it writes none of the pieces it reviews.
- **What it makes.** The client's Arabic brand sheet (4r): how the
  brand, its products and its recurring terms are written and said,
  which register it speaks in, how numbers are written. The client
  confirms it once at set-up, and every agent that writes or sets
  Arabic reads it.
- **How it is used.** It is a required reviewer of any document that
  carries Arabic. For Arabic speech it reads the transcript and the
  viewer's report. Its verdict is recorded like any reviewer's.
- **What it is not.** It is a model, not a person. The three layers
  of 4r stand: lettering set only by the renderer, the machine checks
  that did not write the words, and the client's own look. The
  editor is the second layer made expert, with its own knowledge
  pack built to the same standard as the others, and it runs on the
  most capable model because the work is judgement.

### 4x. The media creator blueprint (owner, 2026-12-06)

The owner attached a thirty-one section specification of a
professional media content creator and editor agent and asked whether
we have all of it (`docs/direction/2026-12-06-owner-direction-27.md`,
with the document beside it). The lead reads it as the bar the media
work must meet, and decides:

- **It is the acceptance list.** Every requirement in it is checked
  against the packs, the standards and the product design, one by
  one. What is thin or absent becomes a unit of work, and a unit is
  not accepted until the check finds it.
- **Its roles are ours.** Its eleven stages (brief, research and fact
  check, creative direction, writing, production, edit, motion and
  design, sound, finishing, an independent quality and rights
  review, distribution and analytics) are carried by the agents we
  have, each with its packs. The maker of a piece is never its only
  reviewer: sign-off, the reviewers of each document, the viewer and
  the Arabic editor stay separate from the maker.
- **Its scorecard is the release scorecard.** One hundred points over
  its ten areas, a pass mark of 85 for routine pieces and 90 for a
  campaign's leading piece, and its critical failures (an unsupported
  claim, a product shown wrongly, a missing right or consent, private
  data on screen, a broken file, speech that cannot be understood,
  captions that change the meaning) refuse a piece whatever its
  total. The packs' scoring sheets feed it.
- **Its six practical tests are the proof.** A short-form campaign, a
  product explainer, an interview edit, a generated sequence, an
  English and Arabic delivery, and a complete delivery package are
  each made and judged before the media work is called ready.
  Knowing is not counted as doing.
- **Our own rules stand where they are stricter.** Two attempts per
  step, twice the estimate per piece, the right size and no more,
  nothing public without the client's release or a standing release
  the client created.

### 4y. Which approvals a standing release waives (lead, 2026-12-06)

A technical ruling, with one default that waits for the owner.

- **The link is data.** Each document whose client approval may be
  waived by a standing release now lists the releases that waive it
  (`waivedBy`). A release counts only when a document the client
  released bounds this one (a slot of the released calendar, a
  campaign of the released paid plan, a message of an approved
  flow), and a class of the document's producer or of its sign-off
  agent names that release. Nothing was widened: the classes are
  those of the policy map.
- **Video and audio are always shown to the client first.** The lead
  asked the owner whether, with review off, generated video and
  voice should still be shown to the client before they go public,
  and recommended yes. Until the owner answers, the cautious form
  stands: a video deliverable needs the client's approval every
  time. The owner can loosen it with one word; it is one field.

### 4z. Charging, as the first review of billing settled it (lead, 2026-12-06)

Technical rulings, with one default that waits for the owner.

- **One plan charge a period.** A client is charged once for a
  period's content, at the plan approval. More content in the same
  period is a top-up. A second approval in the period charges
  nothing.
- **No content budget, no charge.** A client who buys only the
  management of its boosting is not charged for content and gets no
  content invoice.
- **A refund can be partial.** A charge keeps each refund made
  against it; what the client has paid is the charge less its
  refunds.
- **A charge that is still being confirmed** puts no plan in force.
  The plan comes into force only when the provider itself confirms
  the amount.
- **A dropped piece is owed, not spent.** Asked of the owner: when a
  piece the client has paid for cannot be made, is it replaced at no
  charge, refunded, or kept? The lead recommends replacing it and,
  where that cannot be done, refunding its price on the operator's
  word. Until the owner answers, the product shows the price as owed
  to the client and puts the choice in the operator's inbox.

### 4aa. Rules the second round of reviews settled (lead, 2026-12-06)

Technical rulings, made so that the workers could go on. None
changes what the owner decided.

- **Work starts from a plan, never by itself.** Only a periodic
  document (once, monthly, weekly, quarterly) starts by the calendar.
  A piece, a campaign or a change starts only from a released
  document or an event that calls for it.
- **Before the first plan, only the work that leads to it.** A new
  client has no plan yet; the agents may prepare the documents the
  strategy and plan screens need, and nothing else. A paused client
  gets no new work at all.
- **One plan charge a period, whatever the card.** A second approval
  in a period charges nothing, also when it names another card. A
  failed charge can be tried again.
- **A plan with no content budget is still a plan.** The approval is
  stored and in force; nothing is charged.
- **A regulated client releases every public piece itself.** Where
  the licence puts the client in a regulated sector, or the product
  cannot tell, every public, paid or sent piece waits for the
  client, organic posts included, whatever the review switch says.
- **Arabic speech passes only when it is the script.** A transcript
  passes when it is the script word for word, spelling variants
  aside. A changed, missing or added word holds the piece until the
  client, the only Arabic reader, has confirmed that file; a changed
  negation, number, date, price or brand name fails it and no
  confirmation lifts that.
- **A held action is tried again until its time has passed.** A
  pause or a missing release does not cancel what is queued. An
  action whose latest time has passed expires and the client is
  told.
- **A class of action carries only its own kind of change.** A
  protective action can pause or take down, and nothing else.

### 4ab. Publishable by the leader of the category (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-28.md`. He scored the
second sample 2 out of 10 and asked whether a leading coffee brand
would publish it. It would not, and the lead's own score was wrong.

- **The judge is not the maker, and not the lead's eye alone.** A
  finished piece is laid beside named reference pieces from leading
  brands of the same category and judged against them. Until a
  viewer or a person has made that comparison, the piece has no
  score for craft.

### 4ac. A full toolbox for making video (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-29.md`. The media agents
are to have HyperFrames, Remotion and the other tools of that kind,
and to master them.

- **A toolbox, not one tool.** Checked on the package registry on
  the day: HyperFrames (HTML rendered to video, made for agents,
  Apache-2.0, no licence fee), Remotion (already chosen; a paid
  company licence above a small team), Motion Canvas and Revideo
  (MIT), Lottie and Rive for ready-made animation, GSAP, Three.js
  and PixiJS for movement, depth and 3D inside a composition, FFmpeg
  and editly for cutting and assembly. Each is installed, proved by
  a render, and written into the packs with what it is best for.
- **The tool is chosen for the job**, by a table the agent fills:
  what the piece must show decides the route, and the route decides
  the tools.
