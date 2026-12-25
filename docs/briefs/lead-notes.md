# Lead's working notes

What the next lead needs and cannot see in the code. HANDOVER.md holds
the state; this file holds the how, the open points and the ideas. Keep
it true at every handover (LEDGER 4zr).

## Visuals (5ad)

- Never give a worker session a design to make. Our own seats make every
  visual, through the coded order; the lead briefs code only.
- Show the owner one finished design before a second is started.
- The bar is the 54 references of org/sector-bar.json (5af, 5ag). They
  are watched moving, never judged from page code: this container draws
  real-time 3D at about 6 frames a second, so visits run on a rented
  graphics machine (tools/site-visit.mjs, branch claude/w-site-visitor).
- Look at each recording and each finished piece yourself, at full size,
  beside its references, before a word about it to the owner. Say
  "applied" only with that proof, and say what is not reached.
- A brief names the paid calls a worker may make and their most; check
  its spend at every visit (one search test ran far past its estimate).
- Recordings of visits go into the private store with `keep <site>` and
  are checked with `kept <site>` (tools/site-visit.mjs); files left in a
  worker's container die with it.
- Rounds of single patches do not converge on code that spends money or
  writes on a client's host: ask for one rule every path goes through,
  failing tests first, stand-ins that behave like the real service, and
  a fresh reviewer after every round.
- A conflict in org/pool-ingests.json is joined by keeping the entries of
  both sides; the pool files are then made again by regen.sh.
- When a sector moves to another lane, tell both lanes in the same
  minute and have the first one store and hand over what it recorded.
- After each round of visits check that no rented machine still runs.
- About 19 cloud sessions run at once: above that, archive one first.

## Line audit (5bg)

- A reader's "0 faults" is a claim: re-read one long clean file per unit.
  Both first tries missed something that way.
- Rows: faults column a number, the faults file names full paths, every
  last column its own. `check` before and after the join (a mended file's
  hash only matches after it).
- Study answers can be invented: compare them with data.json and the
  caption, and look at the tokens in.

## Joining

- One join a command, or stop the chain at the first clash: a chain that
  ran on committed the conflict marks once (nothing was pushed).
  `git grep -nE "^(<<<<<<<|>>>>>>>) "` before every commit of a join.
- Tests that read the pool fail with "port run failed" when the generated
  index is stale: run regen.sh first, then judge.
- GitHub's "types" check is the judge of types: a full local typecheck
  takes over ten minutes here.

## Commands

- Website run (unset TMPDIR first): NODE_USE_ENV_PROXY=1,
  ARABIC_TOOLS_PYTHON and CAMELTOOLS_DATA as printed by
  `bash tools/arabic-tools-setup.sh`, MF_JOBS_ROOT=$PWD/jobs,
  SITE_APP_URL (the app's address), LIGHTHOUSE_BIN; then `node --import
  tsx tools/site-build-run.mjs jobs/mubinflow-ae-site/order.json --go`.
  Seat answers are cached: a rebuild is free.
- A client's change to approved words: `node --import tsx
  tools/client-wording.mjs <order.json> <change.json>`.
- Social order: MARKETING_SOCIAL_MODEL set to the current Sonnet, then
  `node --import tsx tools/social-order-run.mjs` with `next --spend`,
  `words p1 --spend`, `read p1 --spend`, `comment p1 "..."`,
  `approve p1`, `script-approve p2`, `redraw p1` (free), `status`.
- After a join: build-agents, the generators, `npm run defined` (names
  nobody defines), `node tools/check-lines.mjs`, the ledger-map test.
- A changed file under skills/ is recorded with `node tools/pool.mjs
  ingest <file> --service <id|common> --segment <segment>`.
- Merge conflicts in org/client-arabic/held.json and held-list.json are
  joined by a three-way union of keys, never by taking one side.
- No paid Arabic gate run before the launch (4wa): new client lines are
  held in English; the weekly upgrade writes their Arabic.
- Tests on a loaded machine: `--test-concurrency=1`; browser tests one
  file at a time; a timeout is run again alone before it is called red.

## Pictures and films (4zm)

- Pictures: Nano Banana 3, Flux 3.1, Muse Image 2, by kind of picture;
  Nano Banana 3 where parts must be isolated in layers (websites).
- Films: Muse Video 2 and Happy Wan ("Happy 1" was read as that).
- All through fal; `https://fal.ai/models/<id>/llms.txt` can be read.
- People are made in steps: cast, plain reference views accepted, person
  kept on file, scenes and films from them (4zk).
- Never show him a film nobody watched and listened to.

## Answered already: never ask again

- Form inbox is a host setting given at go-live (4xg); the Start button
  goes to the app (4xh); all five social accounts are his (4xi, 4yw);
  he judges his own site, no review window (4xe, 4xj).
- "AI" may be said where it is accurate, "smart" first (4yb); no prices
  on the site; coming-soon products are left out (4ya).
- No money limits while testing, but say what is spent (4ys); the done
  check keeps its trace of model calls (4yt).
- Sub-sessions run the current Sonnet (4yp); the app's agents run the
  current versions (4yr); no sub-session on Opus.
- Headline of the home page without "See" (4zc).
- His sister repository holds the product documents and the app the
  screens come from; its figures are demo data.
- Arabic never holds the launch; ungated groups show English (4wa).
  English first for social (4yz).

## Open points

Website and launch
- Merge to main waits for: three files over 5 MB in the order's folder;
  `npm run seo` on the old build; one full `npm run check`.
- Contrast fix cannot read `color-mix()`; the build gate must exempt
  filed lines from "AI once a page"; tidy the comment in
  tools/site-build-rounds.test.mjs.
- The product form still offers "Privacy request" as a product.
- Go-live needs: our staging account and its login, each client's own
  hosting access, a subdomain to send mail from, the inbox setting on
  both the web app and the runner, and the owner's yes to switch mail
  on. The host image was never built. The paid runner needs about 4 GB.
- Finished social pictures live as files: move them to the shared file
  store (six to eight files) before web and runner sit on two disks.
- A launch that fails has no manual override; roll back is one step.
- Card previews in the host smoke are refused without a spending cap:
  check where a real order gets it.
- The judging hold (4oj) stops every client order at the concept and at
  visuals, design and motion: the owner's word at launch.
- After our own site: prove the flow again from scratch, nobody
  stepping in.

Social and film
- An English-only order still says "in English and Arabic" in one client
  message; a resumed change may pay for a second picture; every senior
  repair calls the designer again.
- tools/lib/social-order-seams.mjs and social-agents.ts are over 300
  lines.

Knowledge
- Each call carries about 387 KB of general text; w-pool-use compares it
  with guides per action. No rule is dropped before the lead has read
  the list.
- Two files changed outside an ingest: record them.

Arabic lines waiting for the paid gate (ask the owner once): four labels
of the social start page, six lines of the site's frame, `me.launch`,
two approval lines, lines listed by w-comments and w-positioning.

## Ideas for later

- Films that zoom on clicks; a moving first frame for reels; a check that
  captions keep the first spoken words.
- Ad fatigue against each ad's own best week, and a daily check for odd
  figures.
- The same facts about a client on every page they have; the phone check
  also reads a page's own telephone links.
- Meaning-based search of the pool (4wt); app visuals by our own agents
  (4wx).
- Later questions: English as the site's default language (recommended);
  phone, address and hours on Contact; which HR services he offers.

## 22 December, 20:58Z

- Three forms were compared blind on a film script, a web text and a
  picture request: today's, guides beside the task, and guides with only
  the binding rules. The last won on film and picture (8.0 against 6.4,
  7.4 against 6.6; four samples each, so a direction, not a proof) and
  not on web text. Decided: film and picture makers take it, words keep
  all rules until six samples each say otherwise. No rule is deleted.
  Records: lab/w-pool-use/.
- Pictures of people: judge at full size, with the age against the cast
  sheet. Side light and glasses add ten years. Colleagues stand like a
  couple unless the brief says the distance.
- Disk: /tmp/gaps-*, /tmp/mf-size-*, /tmp/mf-rm-* are test leftovers and
  may go when older than half an hour; the npm cache may go too.

## 22 December, 21:25Z

- Carousel p1 words are final: walk round the office, sit down, their
  own app, month end, get up for coffee. Slide 3's headline was changed:
  "stop ringing to ask" promised too much.
- p3 must not repeat p1 (the walk) or p2 (the introduction). No clip is
  paid for before the owner approves the script (4xa).
- Website faults to refuse on sight: a phone frame with a white void
  under the content, the same screen on two pages, a blown-up crop as a
  first screen, yellow outlines that read as errors.
- Film models: Muse Video 2 first; Happy Wan for a quiet spoken close-up
  (calmer hands and mouth, but it comes out quiet: raise the loudness).

## 22 December, 21:50Z

- Film p2, first full version (lab/w-motion-art/film.mp4 on its branch):
  keep the structure and timing, not the look. The lead's own word
  "funnier" caused it; the brand is calm. The direction step must read
  the client's brand mood and refuse one that contradicts it.
- Cover p1: a normal UAE office with people at their desks, the owner
  mid-step with a coffee, four different screens readable on a phone.
- Website at 768: one post blown up over two screens, grey boxes behind
  phones, buttons over three lines, "Live" on its own line: sent back.
- Picture spending of 21 and 22 December was USD 1.09 too low (large
  pictures priced as small): corrected by a dated row. All figures are
  estimates from price pages; the provider's bill is the exact one.
- Independent reviews started for w-pool-use and w-real-people.

## 22 December, 22:15Z

- p3 script "Some Alarms Should Stay Hers": 30 s, 8 shots, one woman, an
  office in Business Bay, a flat in Sharjah, the abra on the Creek; no
  music, the alarm is the motif and its absence the ending. Frames are at
  film level. Changes asked: a true reason for the Saturday alarm (cover
  ends tomorrow), one thought a shot, the real screen on an office
  monitor, no drink that looks like alcohol, no stray man in the end.
- Accepted pictures must be pushed (JPEG), never left on disk only.
- Two reviews found faults that tests had not: each code unit keeps
  getting an independent review before or right after joining.
- Spending: a second correction row of USD 3.23 (text and input pictures
  were not counted); USD 73.90 recorded under the people and film
  branches, about USD 15.69 of it for the p3 script and frames.
- The cloud review of the buyer work never got a place: closed, and run
  in session.

## 22 December, 22:40Z

- Joined: w-join-6 (88 of 88 touched tool tests, 36 of 36 service tests)
  and w-pool-use (reviewed twice; its tests on the merged tree were
  still running when this was written: see the next note).
- Not proven live: the two-turn tool loop with guides (the machine has no
  API key of that kind): lab/w-pool-use/tool-loop.mjs, to run once the
  host has its key.
- Rule for hard and soft faults (w-buyer-fix): matters of taste may go
  through with their reasons recorded; an unproven claim or a refused
  thing never does. The sentence is cut, else a plain version is written
  from filed facts only. Nothing waits for a person.
- Lines saying "Our team is on it" become "We are working on it".
- The campaign direction the client chose binds the app's own ideas.
- Carousel: the drawn chair on slide 5 is out; slides 2 and 3 become
  scenes (the owner at one monitor; a client with the app on a phone).
- Each new artifact needs a row in org/artifact-actions.json and each new
  org file an entry in org/knowledge-map.json.
- Disk: old test folders door-, captures-, screens- in /tmp are cleared
  when older than 90 minutes.

## 22 December, 22:55Z

- Pushed: pool-use (361 of 362 tests; the one failure was missing copies
  of the picture and film model guides in four services; copied, and the
  pool test then passed) and chat-record (18 of 18).
- Chat record: run it as `node tools/chat-record.mjs <log>
  docs/history/chat.md --private <words>`. The word list is kept outside
  the repository, on this machine only; a new account must write its own
  before running the tool: the owner's other projects and session titles,
  and sentences on open security findings.
- Workers must not delete folders: a deletion waits for a permission that
  nobody gives at night (two workers stood still for it). Fresh folders.
- Carousel: scenes 2 (owner at one screen) and 3 (client at home with the
  app) accepted as photographs; words and screens come next.
- Film p3: eight frames accepted for realism; same bag in shots 4 and 8, a
  normal monitor in shot 6, then the script page for the owner.
- Marketing page: a row of finished posts is in; the month calendar and a
  stronger "what it covers" section are being made.

## 23 December, 06:35Z

- The account runs 19 cloud sessions at once. Join in a separate
  worktree, test there, push once: each push restarts the server checks.
- Vitest files that time out on a loaded machine are run again alone.
  Never edit the joined tree while its tests run.
- tools/lib/social-order-seams.mjs is split into social-order-*.mjs.
- A test that measures speed reads processor time, not the clock.
- Tests write to org/monitor/line-caps.json and lab/door-ab/gated.json:
  restore both, never commit them.
- A website rebuild from saved answers is free (tools/lead/replay.mjs).
  The order itself would ask for its system unit again, because the task
  text changed.
- Never ask the owner again: founder and founding date (answered, 4zw),
  prices on the site (none), social accounts (on file), whether his
  licence covers the work (settled earlier), whether the repository goes
  private (no: 4af, 4zy).

## 23 December, 06:30Z

- Did every website step use the pool? No, and he was told so. 228 calls
  of 18 to 20 December carry no pool record; of 470 since then 390 had
  rules and passages, 58 council calls rules only, 22 were picture
  makers; none opened its own guide. Read it from the usage files of the
  order, never from memory.
- Before saying that something was followed, read the record of the call.
- A rehearsal had filed three stand-in lines as his approvals in the
  client profile: taken out; the rehearsal now works on a copy.
- Fast mode is the owner's own switch (/fast); workers never use it.
- The audit is done only when every file is read, no serious fault is
  open and all checks are green (told to the owner at 06:36Z). Open
  points of the host and tools-core-b reports still need a worker each.
- A push of notes alone carries [skip ci] in its message: a newer push
  cancels the running checks, and one every 30 minutes would never let
  them end. Every push with code runs them in full.

## 23 December, 07:16Z

- Reading a branch is not enough: run `next build` in apps/web for any
  branch that touches it. A branch passed types and 117 tests and the web
  app still did not build. Delete the build folder after (a test scans it).
- When a branch holds something "for a person", look for the way that
  person lets it go, before joining.
- Failing on the main version too, each with an owner: "4yj: init and
  reintake" (the test looks too few letters ahead; ledger), cards-run (the
  site's build files are not filed; site), "every call site declares its
  actions" (guides).
- A cap of three times the estimate still stops the preview render (4qh);
  4xx and 4ys say no cap stops a run, and they are later: it becomes a
  notice to the team. Goes to a worker.

## 23 December, 08:55Z

- Check a finding against the code of today before it goes in the plan:
  a third of the old lists was mended already.
- A branch comparison with several merge bases shows work already joined.
  Merge first, then read the difference against the commit before.
- When two branches both add the same rule to org/ledger-debt.json, keep
  one entry.
- Work filed "for a person" needs a screen where that person sees it:
  check for the reader, not only the writer.

## 23 December, 09:30Z

- A test that needs a program (espeak-ng, OpenCV, pysubs2) is red here
  and green in CI, which installs it: read the error before chasing it.
- A nested `node --test` inherits NODE_TEST_CONTEXT, runs nothing and
  exits 0. Take the variable out of the child's environment.
- Files shared by two units of a wave are named with their owner in the
  session message, so neither waits for the other.

## 23 December, 09:46Z

- A CI job that renders needs the studio's fonts: `pnpm --filter
  @payroll/marketing-studio assets --fonts`, now in the shared setup.
- A test that measures lines of text names its own font file; the
  machine's default font differs from one runner to the next.
- Arabic a visitor sees comes from org/client-arabic, a pause button
  included. Code that ships to a page copies the few words it needs and
  a test holds them equal to the store.
- The record of guides sits inside the `pool` field of a usage line.

## 23 December, 10:07Z

- Read a worker's pushed branch while its session still runs: what comes
  back then costs one message, after the join it costs a second session.
- The function that writes "paid" checks the amount itself; a check in
  its caller is lost when the code is moved.
- Script that ships to a visitor uses no regular expression lookbehind:
  iPhones before iOS 16.4 stop the whole file.
- Anything read later about an outside account (spend, state) is read
  with the account the campaign was built in, never today's choice.

## 23 December, 11:48Z

- A page that keeps a phone hidden (an iframe at no size) draws it again
  when it is shown: a canvas drawn at no size stays empty.
- Test the joins of several finished units in ONE side copy: one run in
  place of five. Never merge into that copy while its run goes on.
- A limit in a test that comes from one machine's render is measured in
  the test itself from the source film, not written as a number.

## 23 December, 16:12Z

- When lanes are redrawn while sessions run, interrupt (priority now) and
  check their next summary: two kept recording sectors handed to others.
- Ask the store what it holds, never a report: `site-visit.mjs kept`.
- A video model samples pictures; it does not watch. For a fast effect
  look at thirty pictures a second yourself.
- A check that clips a page judges only its top: look at the whole.

## 23 December, 16:50Z

- A study session is spent after about five sites (700,000 tokens): end it
  with everything pushed and stored, start a fresh one for the rest.
- A lane that waits for others is idle: give the checker its own sites.
- When a test passes here and fails online, copy the online conditions one
  at a time; if none shows it, make the test say why and run it there.
- A test that is green only where Claude is signed in is asking a real
  model. The guard in tests/journeys/no-live-model.ts names it.

## 23 December, 17:40Z

- Lanes were sent back when a report said sheets were sampled: gaming
  (four sites) and the museums' long films. Real estate (study-d) closed;
  second-look-2 mends its texts itself.
- Guides: each point carries a figure counted in the studies; an ordinary
  good site must fail at least half, the weakest reference passes nine in
  ten. Lane `guides` starts when a sector's sites have passed.
- Every website-flow comparison is to use recordings, not six stills; our
  site stands at or above the middle of its references.
- One first-round lane had recorded a site whose robots file bars
  visitors; no study uses it and the tool now refuses such sites.
- Journeys: `no-live-model.ts` fails any journey that starts a real model.
  A journey green here and red online: look for a signed-in tool first.
- In the container: ads mends (lead-ads2), launch review. After them one
  code batch is pushed for the online checks.
- After every handover refresh run `node --test tools/done-gate.test.mjs`:
  a unit named there as done without a filed record turns it red online.
- Before a branch with new tools is joined, the whole of `npm run -s
  test:tools` (or its eight online parts), not only the tests beside it.
- Second looks: several checkers, two or three sites each
  (claude/w-sector-bar-check-3 to -5); nobody marks a site from a sample.

## 23 December, 18:15Z

- A machine needs half an hour of credit, not two hours; each site's
  recordings are stored before the next is opened.
- A study file may run to 500 lines (docs/standards/knowledge-pack.md).
- An online tools part once spent 20 of 30 minutes on a slow package
  server: eight parts now, 50 minutes each. Look at the timestamps in a
  job's log before calling it a hang.
- The approve button of a built site never hangs on payment: the build
  waits for payment, and our own site has no paid order.

## 23 December, 18:35Z

- The owner allows more sessions; every site has a lane or a checker.
- Checkers: 3 Lando, Messenger; 4 BBF, Primland, Casa Momo; 5 both
  Cartier; 6 Forge, Pebble; 7 Monet, ESA, ARTIS; 8 Oryzo, Kriss; 9 Kombu,
  GOOD Meat; 10 Siena, Star Atlas, Tracing Art; 11 Gucci, Moncler, Dior,
  Springs (public films only); 12 Animal Futures, Floema, Into the Storm;
  13 Montfort, Zentry; 14 Seed, Anima, Google Cloud; 15 Lightship,
  Polestar; 16 KPR, EverSwap; 17 Santioni, Chartogne-Taillet; 18
  Penderecki, Benno's Light, ON.energy. 7 and 8 run in the lead's
  container, worktrees check7 and check8.
- Hold every study's address against org/sector-bar.json when it comes in:
  one was written on a resort's sales site, not on its 3D map.
- A study claimed as passed is read by the lead. "Not rechecked", "not
  tried" or "could not be confirmed" in its table sends it back.
- A lane refused a machine for credit usually carries the old tool: it
  merges this branch first.

## 23 December, 19:20Z (the move)

- State and next steps: docs/handover/2026-12-23-*.md. The three bundles
  there hold branches that only the lead's container had: a lead pushes to
  one branch, so they travel as files. Unpack, push, then delete them.
- Checkers opened up to forty pictures at once; those above eight never
  reached them, and counts were too high for hours. Prove a count with
  tools/sheets-seen.mjs from the first site, not at the end.
- One site was counted as passed on a report and had to be taken back in
  front of the owner. The lead reads the study before the owner hears it.
- Give one site to one lane. Lightship, Seed, KPR and Santioni were given
  twice, and two texts must now be joined by hand.
- A recording over about 1 GB does not go into the store in one piece:
  cut it into parts of about two minutes (ffmpeg -c copy) first.
- A checker's session is full after two or three sites at ten pictures a
  second: give it two, then a fresh one.
- One full tools run takes over three hours in the container beside other
  work; online it runs in eight parts. Let the pull request do it.

## 23 December, 20:40Z (new account)

- The account allows about 14 of our sessions beside the owner's other
  project. A session refused at its start keeps its message: wake it later
  with one message.
- An edit of a file in the pool, a standard included, is filed at once
  with `pool.mjs ingest <file> --service common --segment rules`; the pool
  must be built first (`node tools/build-pool.mjs`).
- Read another session with `list_events` and kinds ["result"] only: its
  tool calls fill the lead's context.

## 23 December, 21:05Z

- The account holds about 24 workers at once. Started: r4, r5, r6, r13,
  r15, r16, r22; r7, r20 and the ads mends got their place. Created but
  refused for the limit, wake each with one message, never recreate:
  r23 session_013JoX2ehH8df32KgCK2Af5E, frame rate
  session_013JoX2eiWYqCi4evCoV1tu9, no drawn objects
  session_013JoX2fbNCdqSX52JB7jLqh.
- A file about writing packs is ingested as `craft`, never `rules`:
  `rules` is carried whole in every call and breaks the door sizes.

## 23 December, 21:15Z

- r1, r8, r17, r21 have read every sheet and wait only for a graphics
  machine (8 at once for the account); each asks again by itself.
- Pull request 68: failures found so far are mended (pool filing, door
  sizes, order service default, logo picture size); whole run going on
  6cfde715.

## 23 December, 21:20Z

- r12 accepted: Autopilot (arrival, step changes, climb, return visit,
  phone compared with the recordings) and Navigate (films only, the site
  answers 525). Session closed.
- Lanes hand in site by site and end the visit machine before they write.

## 23 December, 21:35Z

- r3: Messenger accepted (arrival, Begin, outfit, gesture tray, errand
  counts compared). Siena sent back: menu times name no recording and do
  not fit rec-117 or rec-014. Lando drift line still to be added.

## 23 December, 21:45Z

- 15 of 53 confirmed. Closed: r3, r9, r12, r18, r19, r22. Read whole,
  still to be compared with the recordings: Oryzo (r10), Dioriviera and
  Moncler (r23), Kriss and Terminal Industries (r11), Vibrant Wellness
  and M2 Clinic (r13). Gucci Dive (r23): three stills, no film found.
- The study store was full (error -122). Grown from 80 to 140 GB, about
  USD 4 a month more; nothing deleted. A store machine rented before
  the change still sees 80: stop it and rent a new one.
- Fetch kept files one after another: 17 at once gave one file.
- PROMISED TO THE OWNER: when mubinflow.ae is upgraded, it is also
  tried on ordinary devices (a laptop without a graphics card, an
  ordinary phone), not only on the graphics machines.
- He asked how useful 13 public video repositories are. Read, not run,
  nothing installed. Worth taking in, in our own words
  and with the source named: Vincentwei1021/mg-styles-15 (styles and
  jury sheet), bmz404/ReelCue (sound locked to the picture, sound
  checks), alisadiq-ai/favstash (reading the style of a film). Second
  line: tuzhechen2005/opus-video-skills, Melvynx/video-agent-skills,
  0xS4N4TG/papercut-explainer. Skip the other seven; the four that let
  Claude watch films break 4ox (no film frames to Claude).
  Remotion needs a paid licence above a company size; HyperFrames not.
- His answer (5ap): the three are taken in now, for the pool, only what
  we lack and only what is free for commercial use. One worker:
  docs/briefs/w-three-video-sources.md. The other ten are skipped.

## 23 December, 21:55Z

- 25 of 53 confirmed (20 visited, 5 from films). Closed: r2, r10, r11,
  r13. Read whole, waiting for the picture comparison: Forge, Rivian
  (r1), Anima, Seed (r14). ON Energy (r15) owes one hover.
- Gucci Dive: two public films were found on its Awwwards page; r23
  studies them. Google Cloud healthcare is offline: known from desktop
  films only, so the pass tool now takes one film count, and only when
  the study says "desktop films only; no phone film exists".
- r14 does one short visit more for Anima (keyboard, sound off, cue).
- Running: MF three video sources for the pool
  (session_013JoX2dZYWt4hugkNqdZ2sF, branch claude/w-three-video-sources).

## 23 December, 22:05Z

- 28 of 53 confirmed: Forge, Rivian (r1, closed) and Seed (r14) match
  their recordings. Anima matches too and owes one short visit (r14).
- Polestar (r6) read whole and sent back for one short visit: the contest
  winners, past contests and the concept cars' own pages, which are what
  the owner listed the site for. Primland went to a fresh worker, r24
  (session_013JoX2dcKx67EHgwNHTLBCd); its recordings are all in the store.
- 31 of 53: Google Cloud healthcare (r14, films only), Floema (r21,
  goes on with RSPCA) and Gucci Dive (r23, closed;
  from two public films) match their recordings.
- r15: ZettaJoule and ON Energy sent back. Their inner pages were told
  from stills while the store holds a film of those pages nobody opened.
  LESSON: before accepting, list the site's kept films and check that
  the second look counts each one, not only the main walks.

## 23 December, 22:15Z

- 35 of 53: Star Atlas, Tracing Art (r4, closed), RSPCA (r21, closed)
  and the ESA eclipse site (r20, goes on with ARTIS and Monet) match
  their recordings. The ESA site now answers 403 to robots: no visits.
- The rule from the lesson above is in w-study-close.md. Woken for one
  pass over side recordings nobody had counted, from the store only, no
  machine: r2, r9, r10, r13. Same pass asked of r14 (Seed, Anima) and
  r17 (Santioni, Chartogne). Those already counted stay counted; Anima,
  Santioni and Chartogne count when the pass is in and compared.
- sheets-seen.mjs reads a session record piece by piece now (it broke on
  records over 512 MB).
- Pull request 68: every check passed on ea71290cb.

## 23 December, 22:25Z

- ZettaJoule (r15) matches its films; one short visit for what was never
  pressed, together with ON Energy, then it counts.
- The owner asked whether 37 repositories are useful (question only, in
  the chat record). Already used: React, three.js, Motion, sharp, OpenCV,
  shadcn/ui (charts use Recharts, so ECharts adds nothing now).
  Worth taking: bradtraversy's design-resources list,
  as a map of free sources (its own licence MIT; each source it names
  needs its own licence check): queued behind the three video sources,
  same test. Worth a trial at go-live, when we pay per use: Headroom
  (Apache-2.0). React Bits stays reference only (MIT plus Commons Clause:
  no selling or passing on the components). Not taken: animate.css
  (Hippocratic licence, not plainly free), lux (downloads other people's
  videos), crawlee (declined in packages/site-audit/README.md); the
  other interface kits, helpers, foreign-language tools and link lists.

## 23 December, 22:30Z

- 36 of 53: Anima (r14, closed) matches its films.
- Read whole and matching, one short visit each still out for what was
  never pressed: ZettaJoule (r15), Lightship and Pebble (r5), ARTIS and
  Monet (r20, phone only), Santioni and Chartogne-Taillet (r17).
- Sent back to open the coarse recordings whole, then one visit:
  Anduril, General Fusion, Hanwha (r16).
- Being visited or written: ON Energy (r15), Polestar (r6), Explore
  Primland (r24), both Cartier (r7), Montfort and Zentry (r8).
- The extra pass over side recordings is done for r2, r9, r10, r13; all
  stay counted. r2, r10, r14 closed. One more short visit asked of r9
  (KPR holds and phone pages) and r13 (Vibrant panels, M2 stages).
- Launch mends: dfae7a11 on claude/w-launch-mends; the independent
  review runs in its own session on claude/w-review-launch-mends. Open
  there: promote or rollback for the way back on Vercel, and a locked
  deploy on Netlify, both to be read in the hosts' own pages.
- The demo plan asked for the UTC day, so tests/demo-seed failed from
  midnight to 04:00 in the UAE: mended in fe733d138, whose whole CI run
  decides the merge of pull request 68.

## 23 December, 22:50Z

- 42 of 53: Lightship, Pebble (r5), ARTIS, Monet (r20) and both Cartier
  (r7) match their films. r5, r7, r13 and r20 are closed.
- The eleven left each have one short visit out: ON Energy, ZettaJoule
  (r15), Santioni, Chartogne-Taillet (r17), Anduril, General Fusion,
  Hanwha (r16), Polestar (r6), Explore Primland (r24), Montfort, Zentry
  (r8). Montfort, Zentry, Polestar, Primland and ON Energy are read and
  match; only the visit's new recordings are left to compare.
- The chat record keeps the competitor he named (5aq): run
  `chat-record.mjs` with the private word list and nothing after it.
- Ads mends: 1e013086 on claude/w-ads-mends; the independent review runs
  on claude/w-review-ads-mends.

## 23 December, 23:05Z

- 43 of 53: Explore Primland (r24, closed) matches its films.
- Pull request 68 merged as 918e661a9 with all 30 checks green on
  fe733d138; 67 closed, it held nothing more. Main builds a new
  mf-gpu-studio image; the live endpoint is pinned to an older one and
  was not touched.

## 23 December, 23:15Z

- The owner: "i have also downloaded a collection of videos which are
  basically the standards for us in terms of the quality, editing, vfx,
  sfx". Asked to put them in one Dropbox folder (that connector works;
  his computer's folders are not offered to cloud sessions). When they
  arrive: a ledger entry, then a study film by film (shots, cuts, effects,
  sound), after the last website studies (5ag). The films are other
  people's: study only, stored privately, never in this repository.

## 23 December, 23:20Z: why our people look made (5as)

The owner put a fashion film beside the refused carousel. Causes in code:

- `people-cast.mjs`: a face is drawn by lot from four faces, four skins
  and four marks; nobody casts for the brand or the role.
- `social-people.mjs`: six plain outfits; no styling.
- `people-brief.mjs`: asks for "an ordinary, particular person" in "a
  used place"; nothing directs set, colour or attitude to a look.
- Screens and objects are made blank and unmarked.
- `people-judge.mjs` asks only "would a person scrolling take it for a
  photograph"; never "is it as good as the bar". Every picture with a
  verdict on file passed, with 4 to 10 faults listed.
- Film: at most two people are held (`social-genfilm-refs.mjs`), from
  one picture each; a spoken shot always looks at the camera.

Mend: casting, styling, set, light and posing directed per brief; judge
side by side with the bar; the cast kept with several views and
outfits; then film. Modest dress stays.

## 23 December, 23:47Z

- Count studies against the owner's list by name, never by files: two
  Dior files hid that Umami Land was missing.
- A shallow clone says "unrelated histories": `git fetch --deepen=60`
  both branches, then merge.
- Test a join in its own worktree while suites run in the main tree;
  remove the worktree after, `npm run org` reads it.
- CI's "quick" stops at its first fault: run every later step here
  before pushing the mend.
- A bot check is a refusal: no second network, no other machine.

## 24 December, 02:20Z

- Readers waited 20 minutes on full test runs they did not need: the
  brief now says the lead runs the suites. Look at what a session is
  waiting for, not only that it runs.
- An audit reader may cut a line a `landed` test asserts. After a join:
  `node --test tools/landed-*.test.mjs` (under two minutes).

- Pack checker: a link broken over two lines passes unseen (found in
  cro-specialist video-on-page.md). Mend with the pack-scripts review.

## 24 December, 02:41Z

- The pull request's own logs are the quickest full test run: list the red
  tests with `gh api repos/<repo>/actions/jobs/<id>/logs`, and wait for all
  eight shards before giving a number.
- Two lanes may merge the same studies: name one branch to join, once.
- `tools/lead/regen.sh` must be read, never sent to /dev/null: a stale line
  in org/knowledge-map.json stopped the pool build unseen for some joins and
  turned five more of the pull request's checks red.

## 24 December, 03:30Z

- Never name one unit to two sessions: messages cross. Ask the first for
  one line before the second starts. (Unit 48 was read twice by mistake;
  the second reading still found faults the first had missed.)
- A clash in the audit's own rows: keep both fault lists; for a row take
  the one whose hash fits the file on disk.

## 24 December, 10:15Z

- A message to a session deep in a long command is read only when that
  command ends. When the owner has just answered, send it with priority
  "now" and look a minute later that the work has truly begun; only then
  tell the owner it is running.
- Archive a finished session in the same turn its branch is joined: a
  finished one shows to the owner as waiting for input.
- A worker closes on the tests of its own files; GitHub runs the whole.

## 24 December, 11:15Z

- When the owner stops a call, check with `list_sessions` whether any of it
  went through before saying what runs; then wait for a yes, do not resend.
- Before telling the owner a mend is permanent, name the roads it covers,
  the ones it does not, and the test that fails if the gap returns.

## 24 December, 12:00Z

- Tests that load TypeScript run as `node --import tsx --test`; without
  it whole files fail on a missing module and look like a bad join.
- Before adding a row to a JSON table, look whether the id is there:
  writing 4pj anew in org/ledger-supersedes.json lost its text once.
- `card` holds one rule card, `more` the further ones; the card fidelity
  test names every clause that no card carries.

## 24 December, 13:05Z

- Reading every page is not an audit. A reader wrote down what a page
  offered and still passed it. An audit starts from each rule, looks for
  what breaks it by meaning, and is proved with planted breaks.
- The pool as one file for the owner: walk `pool/`, each page once with
  the services that use it, rules first; about 41 MB, sent with a zip.
- j.sh prints "NOT IN HEAD" when an earlier join is still uncommitted.

## 24 December, 13:50Z

- A hunt by search is no proof: planted faults must be worded unlike the
  rule, set mid-page, with equal file times, and the reader must read,
  not search (hunt-service: 5 of 5 by file time, 0 of 5 fairly).
- A client's later word is an amendment on the order, never a new intake.
  Everything reads the order with its amendments applied.
- An outside report is weighed claim by claim against the files; what is
  true becomes a unit, the rest is said plainly.
- A rule read is exempt at the door from sector bar and role knowledge,
  one named kind only (given to 2gQmW).

## 24 December, 13:50Z: why the lead kept missing things

He asked. The causes, so the next lead does not repeat them:

- "Done" was said on a worker's report or on a narrow check, and heard
  as the whole. Say what was checked, how, and what was not.
- A rule was written down and taken as followed. A rule counts only when
  a check stops work that breaks it, tried once with a planted break.
- Work was briefed by hand beside the coded flow (the walk-in), so the
  flow's inputs, the studies among them, never reached it. Every brief
  names the studies and rules it needs, and the lead asks for the trace.
- A question from him found the gap, not the lead. At each half-hour
  check take one thing reported as done and try to prove it false.

## 24 December, 14:30Z

- Put every built still beside the picked picture, one image, same size,
  before a word to him. The lead praised a build he then refused.
- "He dislikes it" about a build is not "he takes back his pick": ask
  what he looked at before starting anything new (5cc).
- A worker's screen choice is checked against docs/screen-choice.json:
  the opening used a screen nobody had chosen.
- A new file in docs/standards needs its rule in org/knowledge-map.json
  BEFORE the push: every CI job stops on "not in the map".
- A field added to a writer's answer must be added to its record in
  packages/contract in the same change.

## 24 December, 15:30Z

- A join that adds a gate breaks every scripted agent: run the journeys
  (`npx vitest run -c vitest.journeys.config.ts`) after a join that
  touches the interview, not only the package's own tests.
- `tools/lead/push.sh` is the only way to push: twice a file missing from
  the knowledge map turned every GitHub job red.
- One blind reader with a whole family finds nothing: at most 40 pages.

## 24 December, 16:30Z

- 73 of 100 GitHub runs were cancelled by the lead's own pushes: join in
  small batches and let each run end. Until green, only its mends go in.
- A join that adds a field to a shared input breaks the other package's
  tests in types only: push.sh finds it, vitest does not.

- Never `git fetch --depth=N` into the lead checkout: it cuts the shared
  history and the audit count jumps. Mend: `git fetch --deepen=4000`.

## 24 December, 17:14Z

- "Final" from a worker: ask for the exact number done of the number asked
  before accepting. Two finals today had whole lists untouched.

## 24 December, 17:22Z

- The rejected example pictures were made on a road the lead allowed by
  brief: briefs by hand, no director, no study, one take, no judge. That
  broke 4lc and 4nt. An example picture is an order like any other.

## 24 December, 17:48Z

- The spending stop ordered at 17:20Z for our own tests was wrong: 4ui and
  4ys let no money limit stand before launch. Withdrawn. In its place the
  true counted cost is printed before each paid call, then expected
  beside actual. Whoever finds a stop turns it into a flag.
- "659 pages" was a wrong reading by the lead: they are 659 flagged
  lines, each judged (docs/verification/rule-hunt/pictures-659.md on
  claude/w-hunt-visuals).
- Audit stamps were measured over every open branch: 602 pages stay
  without one after all of them join. 407 are given out now, 193 come
  after the join. Stamps are measured again after every join.
- The plate picture of the walk-in: its writer must see the picked
  picture and the judge's reasons; the task no longer asks for hairlines.

## 24 December, 18:16Z

- A planted fault shows that a reader is awake, not that they know every
  rule: 20 of 60 approved pages, drawn by lot, had a real fault. From now
  a reading is accepted by a fresh sample drawn by lot, not by plants.
- 4gc and 4hp stand (shooter's price plus 20 per cent once talent is
  registered); 5ca unsets only our own packages and services.
- We have no staff: pages on hiring, pay and team culture leave the pool.
- The interview seat did too much in one call; it is split into a talker
  and a silent recorder. Patching single replies did not converge.
- Local rivals: real Google places read for 0.044 dollars a study.

## 24 December, 18:46Z

- No order ever filed a strategy, pillars or a plan, though the pool and
  the contract define them. Knowledge that no step calls for is not used:
  after a rule or a method is taught, look for the step that makes it.
- Swapping word lists for a reader removes a check when the reader is
  switched off. Build the reader first, prove it, then take the list out.
- Two sessions mended one fault in two ways: name one owner per red file.
- The client picks the depth of a website; we advise one and say why.
- "Most are mended" is no report: found, mended, left, each a number.

## 24 December, 19:40Z

- He called it an endless loop, and he was right: 5,042 pages cannot be
  kept clean, and only about 850 are named in any record of work. The
  answer is a small new pool, not more reading of the old one.
- A search for faults under-reads; a page counts only when read whole.
- push.sh checks the types of every package when tools/lib changed: 15
  minutes with another load beside it. Never run a second one.
- regen.sh during a merge drops the other branch's spend rows: commit the
  merge first (mended on w-no-operator).

## 24 December, 20:15Z

- A worker that waits for a brief behind a slow push ends its turn: send
  the brief whole in the message instead.
- A worker for one page ran the whole test suite. Every brief now names
  the few checks it needs.
- The case list is 54, counted from the files; "52" and "53" were wrong.
- Two paid Sonnet calls were made by a test run on w-strategy-first before
  its guard; none since.

## 24 Dec, 20:45Z

- Reading one case of each clean-pool lane beside its sheets found a fault
  in five of six, never in the pictures, always in a sentence that claims
  more ("price on the cards", "every button amber", "one cold grade").
  The writer's own check does not see it: another lane must hold each case
  against its sheets, and the picture table is checked by the tool.

## 24 Dec, 21:15Z

- A list of refusals written from memory forbids good work too: hold each
  line against the master cases AND against what the owner himself asked
  (panels that lean, a border that lights) before a block is built on it.
- Second readers find about two faults a case; no writer found them alone.
- 21:46Z: whoever builds a block must not set its exam: the exam's maker
  found seven kinds the builder's list had missed.
- Sample code in a guide must carry no usable colours or sizes: agents
  copy them and every site comes out alike.

## 24 Dec, 23:50Z

- A ledger entry that says "replaces" needs its row in
  org/ledger-supersedes.json at once; run tools/ledger-*.test.mjs and
  tools/card-fidelity.test.mjs before any push, not regen alone.
- What is replaced is deleted in the same work (5cx). Told twice by him.

## 25 Dec, 03:00Z

- LATER UNIT, not in his present order: a change a client asks for on a
  finished website opens a round in the app, but nothing in the running app
  gives that round to an agent; it waits until the adjust tool is run by
  hand. Tell him when services are tested.
- Prove a loop with the real runner: `talk_close` was built, tested, and on
  no agent's list of tools. Only a live walk saw it.

## 25 Dec, 03:40Z: the owner's order for the night

Four tasks and nothing else: 1 the 23 agents, 2 the closed loops, 3 the
five services, 4 an owner for every task (LEDGER 5di to 5dl). One to three:
proof on the finished version, merge, the same proof on main. Then four,
the same way. "you wont proceed with anything after that and wait for my
5th task when i wake up." Paused units stay paused. No service is run.
Default told to the owner: the Conversion Specialist stays, checking that
website pages lead to contact; changed only by their answer.
