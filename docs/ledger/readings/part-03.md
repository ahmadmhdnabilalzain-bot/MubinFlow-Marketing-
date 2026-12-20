# Ledger readings, part 3 (4ad to 4au)

The lead's text and the full original of each entry as it stood in
LEDGER.md before the second 4uh pass. The ledger keeps the owner's words.

### 4ad. The studio inside the product, and the top five (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-30.md`.

- **What an agent can use must be in the product.** A tool or a
  skill that exists only in the lead's session does not count. The
  product's own agents, run through the API with no one in a chat,
  must have the same tools and the same knowledge, so that their
  work equals what the lead's session could make.
- **Installable things are installed into the code.** Open-source
  renderers, animation and effect libraries and the like are vetted
  for their licence, pinned to a version and built into the
  product's render service.
- **What cannot be installed is rebuilt.** Where a skill or a tool
  cannot be given to an agent as it is, its method is studied and
  built into the product: as knowledge in the packs, and as
  components in a studio library of the product's own. The lead's
  line on how: open-source code is used under its licence; for
  anything proprietary, the technique is rebuilt from what the tool
  publicly does, and no one's code, templates, fonts or footage are
  copied.
- **A studio library.** The strong motion-graphics tools that large
  brands' work is made with are studied effect by effect (type in
  motion, transitions, camera moves, depth and 3D, product on
  footage, colour and finish, data, sound design), and each is
  built once as a tested component that every agent composes from,
  instead of animating from nothing each time.
- **The bar, for every field: the top five in the world.** For any
  client, the test of a piece is whether the five leading companies
  of that field in the world would put it on their own page. If
  not, the piece is not good, whatever it measures. This replaces
  "the leader of the category" in 4ab with the wider and harder
  form.
- **The aim is to lead the market**, so the content must be well
  ahead of what an agency's agents produce today.

### 4ae. The craft of the render itself (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-31.md`. They correct the
lead's reading in 4ab and 4ac.

- **The fault was the rendering, not the absence of footage.** The
  owner did not ask for filmed coffee beans. The samples were cheap
  in how things moved and how they were drawn: objects that fall
  without weight, flat shapes with no light or material, no motion
  blur, no depth, stiff timing. A piece made wholly by code can be
  at the level of the leaders, and is expected to be.
- **So the rule of 4ab and 4ac is withdrawn where it says a
  product must come from real or photoreal picture material.** The
  route is the agent's choice for the job; what is judged is the
  result beside the references.
- **The tools the agents must have and master**, in the product:
  HTML5 Canvas, SVG and Three.js; Remotion and HyperFrames; Claude
  Motion; Blender; WebGL and GLSL shaders. Generating services are
  one route among these, not the answer to everything.
- **What "quality of the render" means here**, to be built into the
  studio and tested: movement that obeys weight and physics (real
  simulation where things fall, collide, pour or settle); light,
  shadow and materials; depth of field; motion blur; smooth frame
  pacing and easing; clean edges (anti-aliasing, enough samples);
  colour and finish.

### 4af. The repository stays public for the whole build (owner, 2026-12-06)

The owner: "Repo will remain public till i am done with the app
fully". So the rule in `CLAUDE.md` stands for the whole build: no
client names, figures or secrets in any pushed file or branch. Work
made for a named client (its site, its brand, the pieces made for
it) is kept outside the repository.

### 4ag. A new lead, and the standing rules restated (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-32.md`. A lead on another
account takes over on the integration branch.

- **The priority is media quality**: the studio, the 3D and physics
  rendering and the toolbox, built into the product so that an agent
  on the API has them.
- **Showing a video.** No video is shown to the owner until the lead
  has looked at its frames and they look rendered, not drawn. Where
  nothing has judged a piece, the lead says "not judged" and gives
  no score.
- **Restated, unchanged:** the repository stays public until the app
  is finished, and a named client's material stays outside it (4af);
  the bar is the top five of the field (4ad); no password, key or
  token is ever asked for in chat; plugins and skills that help are
  looked for and installed; access and approvals are granted in
  advance.

### 4ah. The lead's calls on taking over (lead, 2026-12-06)

Technical rulings; the owner can overrule any of them.

- **The check.** The full check could pass or fail with the random
  seed of one property test in the engine. Unit E7 makes that class
  of input part of every run and corrects the lookups it finds.
- **The frames, as the new lead saw them.** The committed 3D frames
  read as rendered, and not yet as designed: framing, set, light
  and the shape of the heap. The studio's two sample pieces were
  rendered and looked at too. None of it has been laid beside
  references by a viewer or a person, so none of it has a score.
- **Order of the media work.** First, at once and on separate
  files: P1, the studio's plumbing for the families
  (`docs/briefs/s3-p1-studio-plumbing.md`); F7a, the motion core,
  and F7b, the sound engine
  (`docs/briefs/s3-f7-core-and-sound.md`); S2b, the look of the 3D
  renderer (`docs/briefs/s3-s2b-three-d-look.md`); Q2, the route
  rule corrected to 4ae (`docs/briefs/s3-q2-route-rule.md`). Then
  the six other families of the effects study, one worker each, a
  faster render, and the wiring of core and sound into the
  composition. Then the knowledge the packs lack, the second reads
  of the core, the client piece, part 3B.
- **Families are folders, and three kinds act on the whole scene.**
  A family worker touches only its own folders. Joins act on two
  clips over a window; camera moves act on tracks by their depth;
  finish steps act on the finished frame, in Node, in linear light,
  with the same numbers on every machine.
- **The catalogue is a generated skill of its own**
  (`skills/studio-catalogue`), given to every agent that holds
  `motion-design`, as `document-shapes` is given: the pack's router
  was at its limit and seven families would not fit.
- **What became of S1's next round.** The end card on a grid goes
  to the brand family; depth in the picture move to the camera
  family; a faster render is a unit of its own after P1; real
  sound is F7b.
- **Liquids wait** for a render host with a GPU: on four processor
  cores a pour is hours of simulation for one shot.
- **No pull request** is opened unless the owner says "open the
  pull request" (section 2, 3d), whatever a session's own defaults
  say.

### 4ai. Text over a picture: the floating plate is withdrawn (lead, 2026-12-06)

The lead rendered the studio's two sample pieces and read full-size
frames. The lettering is clean in both scripts and the measured
contrast passes. The eye sees a grey, feathered box laid on the
photograph behind each text block, and a local blur that smears part
of a building and leaves the rest sharp. A leading brand does not
protect its type that way. The pieces are not shown to the owner.

- **A component no longer lays its own plate on a picture.** The
  soft plate of round 2 stops being the default and is then
  removed. Measured contrast behind the ink stays as the floor, on
  the rendered frame.
- **What protects type instead, least first:** placing the block
  where the picture is calm; a pull of the whole picture's exposure
  while the text is on; a ramp anchored to a frame edge, long, with
  no visible end, in the picture's own dark tone; the whole picture
  thrown out of focus by the camera; a card that is a designed
  object (radius, padding from the type scale, a brand colour, a
  soft shadow). Never a feathered box floating in a picture, never
  a local blur.
- **Who decides:** the writer of the composition picks the
  treatment; the renderer measures the rest frame of every text
  clip before a render and refuses a piece under the floor, naming
  the treatments that would lift it.
- **Where it is built:** the ramp and the pull in the picture
  family, the defocus in the camera family, the card in the brand
  family, the removal of the plate in each family that owns a
  component using it, the measuring pass with the renderer's speed
  unit.
- **The existing lower third and end card** are redrawn by the
  brand family: the first is a flat black box today, the second a
  block that sits high in an empty frame.

### 4aj. The agents hold the skills; the module proves it (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-33.md`. He gave the
client's address again (kept outside the repository), said he had
seen no generated piece, sent six public links to skills and tools
for motion graphics, and asked two things.

- **What he shares is for the agents, not for the lead's session.**
  A skill or a tool counts only when the product's own agents have
  it (4ad). The path is in the product: a shared repository is
  vetted for its licence and its safety; what passes is brought in
  at a fixed version with its notice and attached by data to the
  agents that should hold it, and their files are generated from
  that data; a program it needs goes into the render service behind
  a tool; a test runs the agent with only the product's files and
  shows the skill in use.
- **The client's piece is made by the module, and comes with its
  record.** Not by the lead and not by a worker beside the product.
  Each agent runs from its own file with only the product's
  knowledge and tools. The record shows, agent by agent, what it
  was given, what it made, what it returned or refused, who signed,
  every tool it used, the time and the cost, down to the exact
  file. The lead writes, edits and repairs none of it: a piece
  touched by hand is no longer proof.
- **Expectation stated to the owner.** The first run proves the
  chain; its film will be as good as the studio is on that day. The
  record says plainly where the module falls short, its own quality
  gate included.
- **Where the agents run for now.** On the headless Claude Code
  already on the machine, signed in, with nothing of the session
  loaded. The hosted platform (R1) and a key through the secure
  form follow when the owner chooses.
- **The run's data** (the client's material, the documents, the
  piece, the record) stays outside the repository.

### 4ak. The shared skills, read; a scene route; GSAP (lead, 2026-12-06)

A worker read the six links of direction 33 and the twelve
repositories they lead to: each licence file, the skills' own text
and their scripts, nothing installed or run. The lead's rulings:

- **They help, and they agree with each other.** The strong ones
  work one way: the agent writes one page per piece that can show
  any moment of the film when asked; a headless browser captures
  it with sub-frames averaged for motion blur; springs are solved
  exactly; the camera's zoom moves in its logarithm; the agent
  looks at stills and a draft before the final; sound is measured.
  The studio already captures, blurs and encodes the same way.
- **A scene route joins the component route** (unit SC1,
  `docs/briefs/s3-sc1-scene-route.md`). The render service takes a
  page an agent wrote, under the page contract those skills teach,
  with the studio's motion core offered inside the page. This
  takes back one line of the studio design, which had refused
  animation written per piece: the owner's list in 4ae (Canvas,
  SVG, Three.js, WebGL and GLSL, renderers of the HyperFrames
  kind) is that way of working, and the product's agents are to
  have it. Parts of a scene that prove themselves become
  components.
- **What comes into the product for the agents**, each at a fixed
  version with its notice, attached by data to the media agents
  (4aj): the skills under the MIT licence that teach the rebuilt
  interface filmed up close, the launch-film rules (one shape that
  is never cut, edges on different springs, a driven cursor, a
  check per beat), the measured sound pass with its sounds under
  CC0, and the timing tables. Their text is kept; a short note of
  our own says which product tool stands for each command they
  name.
- **What stays out, and why:** a line that sends a usage note to a
  vendor; advice to download clips or faces from the web; an
  instruction to rewrite a project's rule file; an instruction to
  read a client's database; sounds and music whose terms forbid
  bundling; hosted services of vendors; anything not read to the
  end. Remotion stays out (a company licence; the owner's
  decision, recommended against).
- **GSAP, corrected.** Its licence today allows commercial use at
  no charge and has no clause about fees or servers; the old
  reading in this ledger and the packs is out of date. What it
  forbids is use inside a tool that lets users build animations
  without code in competition with its owner. A service that takes
  a brief and returns a film is little exposed; a doubt remains if
  clients ever edit animations in our screens. It stays out of the
  renderer, because the product's own core does the work and the
  doubt then never arises; the packs' wording is corrected to say
  why.
- **Not covered by any of them:** real light, soft shadow, depth
  of field and grade. Those remain the 3D renderer's and the
  finish family's work.

### 4al. The path of one piece through the module (lead, 2026-12-06)

A worker traced, read-only, how one video for one client would
travel from intake to the client's approval. The core as it stood
could not carry it, with or without a runner. The lead's rulings,
each a technical call the owner can overrule:

- **Three gaps, found by reading.** No rule starts the documents of
  a video: a released content calendar starts the creative brief,
  the copy and the design of each slot, and the comment in the
  code says the per-piece data is missing. No agent can hand a
  film to a renderer: the tools carry short text. No agent is
  given what the client supplied at intake, nor what a render
  looks like.
- **A piece starts where the calendar says.** The order-of-work
  data gains the per-piece documents, by the kind of content a
  slot holds. A video slot calls for the creative brief, the copy,
  the video brief, the production plan and the video deliverable.
  The list in code is generated from that data. The conditions
  "the piece is a video", "the piece carries Arabic" and "the
  asset carries copy" are read from the released calendar's slot,
  so the needs that hang on them hold (unit W1).
- **Two more tools, ten in all** (unit T9). `intake_read` gives the
  onboarding agent and the account manager what the client entered
  and attached, as data; every other agent learns the client from
  the signed brief, as before. `media_render` lets the maker of a
  piece send a scene, a studio composition or a 3D shot to the
  render service for stills, a draft or the final, and returns the
  measures and the frames; the final is analysed and put to the
  viewer by the host, and the deliverable may cite only a file the
  host rendered for that piece. Renders are counted and bounded as
  data; a paid generation keeps the two-attempt rule of 4k.
- **The viewer for now is a model that sees frames and does not
  hear.** It answers the questions about sound as not answered,
  and the rules then hold the piece for the client, which is what
  should happen.
- **Arabic on screen** is set by the renderer only, needs the
  Arabic brand sheet and the editor's review, and waits for a
  person's look at the frames; no spoken Arabic in the first
  piece.
- **The adapters** live in folders of their own: the runner (R2),
  the scene route (SC1), media on the studio, the viewer, a store,
  files and audit on disk, a reader for intake files, a driver
  that enters only decisions a named person made, and the page
  that shows a run.
- **Each unit that decides something for a client** (W1, T9) is
  read by an independent session before it is merged.

### 4an. The first run: expert decides, one week, the why (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-35.md`.

- **Approvals.** For this run the client has chosen "let the
  expert decide": the client's approvals are given in advance, and
  the decisions file records each as given by the owner on this
  date under that choice. Nothing is published; the connectors
  stay demo.
- **One week, not a month.** The plan is made as the product makes
  it, and the content shown to the owner is one week's worth.
- **What the record must answer, in plain words:** whether it
  reads as an agency running on its own; how each decision was
  reached; what the competitor study found and who found it; where
  the idea of each piece came from; who approved it; who wrote the
  copy, and on what basis. Every answer is drawn from the
  documents and the agents' own records, never written for them.
- **The lead examines every part** of the run and says where it
  falls short.

### 4ao. Speed, and content that earns attention (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-36.md`.

- **Speed.** As many workers at once as the work allows. Eleven
  were started on this direction (six effect families; render
  speed, sound, side-by-side work, "let the expert decide", plan
  sizing), and a twelfth for the ruling below.
- **The purpose of every piece.** No piece is made because it is
  merely about the client's trade. Each piece must give its
  audience a reason to stop, watch, share and comment: a hook, an
  idea of its own, words that catch, all in the brand's identity.
- **Identity.** Where a client has no brand identity the agency
  makes one first, and every later piece follows it.
- **The lead's finding.** The knowledge of hooks and of what
  platforms reward is in the packs, but the sign-off lists make
  safety and correctness the "must pass" items and leave the hook
  as a "should pass". A piece can therefore be signed off while
  giving nobody a reason to watch it. Unit HK makes the case for
  attention a required part of every brief, calendar slot and
  piece, and a must-pass item for the reviewer and the signer.
- **Renderer samples** (a pack, a panel, a heap of beans) are
  tests of the tools with made-up names. They are not content and
  are not shown as content.

### 4ap. Stronger than any agency in Dubai (owner and lead, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-37.md`.

- **The aim.** Eventually the product is to be stronger than any
  marketing agency in Dubai. The plan built for that is
  `docs/plan/stronger-than-any-agency.md`: what "stronger" is
  measured by (speed, blind preference, results, learning,
  breadth, Arabic, trust, cost; never a promise that a piece will
  trend), and five phases: proof on one client; the idea; the
  making; the live loop of publishing, reading and learning;
  scale and trust.
- **Scouts.** Four research units bring back the facts the
  owner's decisions need: the routes to the platforms, the
  providers of made media and voice, the lawful sources for
  trends and rivals, and what the leading agencies show
  (`docs/briefs/s4-scouts-stronger-than-any-agency.md`).
- **The lead's rulings after an independent read of unit HK**
  (`docs/briefs/s3-hk2-the-case-written-once.md`):
  - The case for attention is written once, in the creative
    brief, with three routes in short form and the full case of
    the chosen one. Every other document points to it and adds
    only its own part: the hook as written, the first frame.
  - Rules a machine can hold are held by the machine: fields
    that repeat one another, "none" without a reason, all of
    share, save and comment empty, a finding that points
    nowhere, a hook that makes a claim without its proof, a
    promise of reach.
  - A piece with a failed field can only be declined.
  - The viewer's words are read from its report, not typed by
    the signer. Where the viewer finds a problem with the first
    frame or the first two seconds, the piece is held for a
    person until a later version clears it; the signer's
    overrule is shown, and does not lift the hold.
  - The creative director reviews the calendar's ideas; the
    social media manager reviews every design. The creative
    brief stays the creative director's own choice, recorded
    with its reasons; whether it needs a judged step of its own
    is decided after a live run.
- **What stays the owner's:** which providers are paid for and to
  what limit, the applications each platform must approve under
  the business's name, when a first piece is published for real,
  and which sectors come first.

### 4aq. No outside workflow tool inside the product (lead, 2026-12-06)

The owner asked whether the product needs n8n workflows, since it
is to run on its own. The lead's call:

- **No.** The product's own engine is the workflow: the order of
  work, who may review and sign, the holds for a person, the
  money rules and the audit chain live there and in one place
  only. A second tool that also decides what runs next would
  split those rules in two.
- **At the edge only, if at all.** A tool of that kind could
  serve as one adapter behind the Connector port, to reach a
  platform or a client's own systems. Whether any is worth using
  turns on its terms for a product that acts on many clients'
  own account grants, on what it covers and on its price: scout
  SA brings those back with sources before anything is chosen.
- **Schedules** (a daily trend note, a weekly rival note, reading
  results) are jobs of the host platform, entered through the
  product's own services.

### 4ar. The model for made media is chosen on quality (lead, 2026-12-06)

The owner asked whether the best model of each kind had been
chosen. It had not: the first choices in the scout's note weighed
price and terms with quality. The lead's call, for the owner's aim
(4ap):

- **Quality first.** Price only breaks a tie. A model's terms can
  rule it out (training on a client's material, no right to use
  the output in adverts, no use for many clients).
- **Chosen by test, and chosen again.** The public rankings do
  not test Arabic, a brand kept true or a product kept true, and
  they change month by month. The choice for each kind is made
  by a blind test on our own briefs with native Gulf readers, and
  re-made on a schedule. In the product the model is a setting;
  every call records the provider, the model and its version.
- **What the rankings said on this date** is in
  `docs/research/s4-sb.md` and its follow-up note on the leaders.

### 4as. The bar for film is a studio's trailer (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-38.md`.

- **The bar.** The owner's standards are "extremely high": the
  product should be able to make a trailer of the quality a
  Hollywood studio releases for a superhero film. The film is
  named as a measure of craft. A known character, a studio's
  property or a real person's face or voice is never made for a
  client without the right to it.
- **What the lead told the owner, and holds to.** The lead is not
  sure that the models first named are the strongest: one public
  ranking was read, it leaves well-known makers out, and it does
  not test what matters most here. No service the lead can
  verify makes a studio trailer from one request. The best made
  films are built shot by shot through a pipeline of design,
  many takes, choice, enlargement, repair, the cut, sound and
  grade. How close that gets is to be established from sources,
  never promised.
- **What follows.** Scout SE
  (`docs/briefs/s4-scout-se-cinematic.md`) brings back the
  rankings cross-checked, how the best made films were built,
  what a studio trailer has that they lack, what may not be
  made, and a costed pipeline. The plan gains a film unit in
  its making phase once that is read.
- **Decisions this will put to the owner:** a tier of film with
  many takes a shot and its own budget (the two-attempt rule of
  4k would not hold there), and which services are paid for it.

### 4at. The whole agency recommends, before any content (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-39.md`.

- **The test.** Before any content is generated the owner wants
  proof that the product works as an agency running on its own
  with full power: given a client's website, the agency says what
  it recommends, and every one of the eighteen agents takes part.
- **What the lead found.** The product could not do this: it
  starts after a sale, and the search, conversion, email and
  website services wait for their connections (4o), so their
  specialists had no part, and the makers of copy and design
  came in only at a piece.
- **The lead's call.** A stage is built in the product for it
  (`docs/briefs/s4-as-the-agency-recommends.md`): nine
  assessments, each by a specialist and signed by its lead; one
  recommendation written by the account manager, reviewed by the
  six heads of the other disciplines and signed by the managing
  director; a tool that lets an agent see the client's site. The
  recommendation says plainly what the product can do today and
  what waits for a connection, and promises no result. The client
  then chooses.
- **Content waits.** The client run in hand stops when the plan
  waits for the client; no piece is generated before the owner
  has seen the test.

### 4au. Film is edited, not only generated (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-40.md`.

- **The rule.** A client's film may need several shots, from
  several angles and sources, combined, trimmed, graded,
  relit, given effects and finished, as an editor does in an
  editing program. The agents must be able to do all of it.
- **What the lead found.** No agent is given to editing alone:
  the knowledge is a shared pack (`video-editing`) held by the
  graphic designer, who makes the film. The studio can join,
  ramp speed, grade and finish clips it is handed, but there is
  no bench for looking at footage, choosing takes, aligning
  angles, matching colour or steadying a shot, and nothing for
  relighting or cutting a subject out.
- **The lead's call.** An agent cannot work a program's
  windows, so the powers of one are built as data and results
  it can look at (`docs/briefs/s4-ed-the-edit-suite.md`), on
  FFmpeg and the studio; what needs a model or a service
  (relighting, cut-outs, enlargement) is refused until one is
  connected, and scout SE prices those.
- **For the owner to decide:** whether the roster gains a film
  editor of its own, a nineteenth agent under the creative
  director; the lead recommends it.
