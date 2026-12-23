ROLE: WORKER

# W-SECTOR-BAR: the owner's minimum website, sector by sector

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Your
lane is in the message that started you. Do the work yourself, start no
sub-sessions, skip any plugin set-up prompt. Never read `HANDOVER.md`
or `LEDGER.md`.

## Goal (rule 5af)

The owner named the least he expects of a client's website in each
sector: `org/sector-bar.json`. Our agents must know what those sites do
and how, and no site of ours may be weaker.

## Study lanes

- `study-a`: gaming (second session, branch ...-study-a2).
- `study-b`: tech (second session, branch ...-study-b2).
- `study-j`: finance (Igloo is done). Four are filmed and stored, none
  written.
- `guides`: when a sector's sites have passed their second look, one
  session brings its guide to the level below, and writes `any-site.md`.
- `study-c`: food; then `any-site.md` (below), when all sectors are in.
- `study-d`: real estate.
- `study-e`: healthcare.
- `study-f`: climate. First studies are on claude/w-sector-bar-study-c,
  recordings in the store.
- `study-g`: automotive. First studies are on claude/w-sector-bar-study-a.
- `study-h`: energy. Nothing written; ask the store what is recorded.
- `study-i`: luxury. Nothing written.
- `second-look`: Igloo and the museums; see its own section below.

A lane that takes over a study first merges the branch it is on, then
owns that file: the former lane edits it no more. Recordings come from
the store (`kept <site>`, `kept fetch`); film only what is not there.
Recording safely: after every `record off`, `fetch`, open the local copy
(ffprobe), `keep`, see it in `kept <site>`; only then the next one. Never
`stop` on an error of `status`, never `start --replace`.

The trades of UAE clients that the owner's list does not name (beauty,
retail, law, contracting, schools, events, logistics) wait until his 54
are done; until then `any-site.md` is their bar.

The model for depth is the Igloo study (claude/w-sector-bar-second-look,
`skills/taste/library/websites/igloo-inc.md`): the same 21 numbered
headings in the same order.

Money: a graphics machine is about USD 0.90 to 1.40 an hour. No Google
model watches for us (rule 5al): you look at the pictures yourself. End
the machine whenever you only look or write.
Every recording and kept frame goes into the store with `keep` before
the machine ends. A site is finished when its study is at full depth,
pushed, and `kept <site>` lists its files; write "ready for the second
look" in the commit line then, and do not edit that study afterwards.

The full list of what a study holds, how it is kept and the second look
are in `docs/briefs/attachments/site-study-list.md` (rule 5aj). It
stands above the shorter list in steps 2 and 4. A site already visited
is visited again for what that list asks and the notes do not have.

For every reference:

1. Find its own address (search; where none is given check that it is
   the right project and studio, and correct a wrong credit). A project
   that is offline is studied from the studio's case page and the award
   page; say so.
   `ownerSees` holds what the owner says makes each site the bar: find
   it on the site, and say so when it is not there any more.
2. Visit it as a person, with the recorder of `docs/briefs/
   w-site-visitor.md` (a real browser on a graphics machine, at full
   speed): wait through the loading, press enter, turn sound on, move
   the pointer slowly over the scene, scroll at a reader's pace and back
   up, open the menu and go through it, hover every kind of button,
   open one page of every kind, drag or play what can be dragged or
   played, reach the contact or buying step (send nothing, buy nothing).
   Decide each next move from what you see. Then the same on a phone
   size. A site that refuses automated visits is left alone: no way
   round it; use the studio's own film and case page.
3. Look at every recording yourself (rule 5al):
   `node tools/visit-shots.mjs <rec.mp4>` cuts it into sheets with ten
   pictures a second wherever anything moves. Every hover, click and
   page change again at thirty a second and close up: `--from s --to s
   --rate 30 --crop w:h:x:y`. How many to open is in the list's part
   "How many pictures": all of the main walk and the phone walk. Then
   write the timed list from what you see on them. `sound.png` and
   `sound.txt` draw and time the sound: say when it starts, stops and
   what happens on screen then; do not claim to have heard it. Accounts
   Gemini wrote earlier stay in the store and may help you find a
   moment; they prove nothing.
4. Write `skills/taste/library/websites/<id>.md` in the form of the
   files there, and add what those lack: first ten seconds; the shot
   list (what the camera does, chapter by chapter, with scroll share);
   the models (what, how detailed, how lit); materials and shaders;
   colour and theme with values; type and sizes; menu and how one moves
   between pages; buttons, cursor and small reactions; what reacts to
   the pointer; sound; how text sits with the scene; loading; the phone
   version; what makes it feel expensive; what a small business would
   need instead. No line without having seen it.

Then the guides, filed through `node tools/pool.mjs ingest`:

- `skills/taste/library/sector-bars/<id>.md`, one per sector: the least
  a site must have there as points a reviewer answers yes or no from
  looking, principles for a scene (never a scene to copy), how it still
  sells (offer, proof, contact and price within reach, words readable
  without the scene), and typical weak versions. Set `guide` and
  `studied` in `org/sector-bar.json`.
How high the points are set (the owner: "anything below these will never
be accepted"): at the level of the references, never at what any tidy
site does. A plain page with one moving picture must fail most of them.

- Each point carries a figure or a fact counted in the studies, and the
  sites it was seen on: how many chapters the subject or the camera
  travels through, what share of the screen the subject holds, how long
  a page change, a hover or a reveal takes, frames a second, how many
  controls have a state of their own, how soon one can act.
- The set covers, in this order: the subject (modelled in 3D and lit in
  real time, or filmed at that level; its material and light named), the
  camera, one signature moment that answers the visitor, page changes and
  loader, menu, buttons and cursor, colour and ground by chapter, type and
  its scale, words beside the scene, pictures and film made for this
  client, sound, the phone's own version, speed, and how it sells.
- What the owner says makes each site the bar (`ownerSees`) is in the
  points, not only in the study.
- A point most plain sites would pass is written as a floor in a last
  part, "Also", so nobody takes it for the bar.
- Test before filing: answer the points for the weakest reference and for
  an ordinary good business site. The reference passes at least nine in
  ten, the ordinary site fails at least half; both answers are in the
  report.

- `study-c` also writes `skills/taste/library/sector-bars/any-site.md`
  from all lanes' studies: what every one of these sites does whatever
  its sector. This is the floor for any website we make.

Study only. Copy no code, model, picture, text or layout; keep captures
out of the repository; describe in your own words.

## Lane `second-look`

You wrote none of the studies. Base: `claude/dazzling-meitner-68qe52`
with `claude/w-site-visitor` merged. For every study marked "ready for
the second look" on the lanes' branches (Igloo first): fetch its files
with `kept fetch`; look through the frames and the recordings from start
to end BEFORE reading the study and write your own notes: every scene in
order, its first and last frame, what moves, colours, words, buttons.
Then read the study against your notes and against each of the 21 points
and "How deep". Correct what is wrong, add what is missing when the
recording shows it, and check every number you can count on frames. What
the recording does not show is visited again (rent a machine once for
several sites). End with a short table in the study, "Second look": date,
what was corrected, what stays unseen. Only then set `studied` in
`org/sector-bar.json`. A study that is thin is not repaired quietly:
list it in your report with what it lacks. Take the lanes' study files
over by merging their branches, never by copying text. Same money rules.

Several checkers work side by side, each on the sites its message names,
branch `claude/w-sector-bar-check-<n>`; two or three sites each, so that
every sheet can be opened. Nobody marks a site from a sample.

- Open six to eight sheets in one turn, each at full size, and write your
  notes on them before the next lot: it costs far less than one by one.
- Finish one site to `studied` before the next one is begun. Order: both
  walks, close-ups of what is timed, then the study, then the return
  visit for all your sites on one machine, then the table and the mark.
- The table says how many sheets each walk has and how many were opened;
  the two numbers are the same, or the site is not marked.
- Notes of an earlier checker in the study are a help, not evidence.
- Set `studied` for your own sites only, so branches join cleanly.

## Lane `wire`

- Every website call that plans, makes or judges opens `any-site.md`
  and its sector's guide, and its answer says point by point how it
  meets them. A call without them is refused by the door.
- An order's sector finds its row (nearest row when none fits, recorded).
- The order of work is fixed: brief and questions, study, concept, media
  generated for this client's brief (Nano Banana and the film and 3D
  makers), then the build. No media before the concept has passed.
- The concept step gets the sector guide and must state, per scene, the
  subject, its model or picture source, the camera's path and what the
  visitor can do. The creative director returns a concept that would not
  reach the sector's points.
- A finished site is compared blind with the sector's references: same
  number of frames, desktop and phone, no names. The judge says which is
  weaker and why. A site weaker than all of them goes back, with the
  reasons to the seat that can mend each. `org/judging-hold.json` rules
  stay as they are: build it, prove it with scripted seats, and leave
  the hold alone.
- A test fails when a website order can pass without its sector row, the
  concept's scene lines or the comparison. Planted faults for each.
- The study wins over the pool (rule 5ah). In every website call it
  stands above the other passages, and the call is told that it wins
  wherever they differ. A pool card listed in `org/bar-conflicts.json`
  as beaten reaches no website call; test both with a planted conflict.
- Access, search and Arabic gates stay as they are. A speed or size
  limit that the references themselves would fail is a conflict: list
  it with the measured figures of the references, do not work round it.

What the lead's reading of 719c6935ca still asks:

- The concept, design, 3D, motion and picture seats get, besides the two
  guides, the whole studies of the sector's sites (at least the three
  nearest to the order), the building recipes included; the other seats
  the guides. No length limit.
- The comparison judges movement, not six stills: our finished site is
  walked and recorded as the references were (`tools/site-visit.mjs`, or
  the same recorder on our own machine), and both are cut into the same
  sheets: main walk, menu, a page change, hovers, phone. The references'
  sheets come from the private store by a command, kept outside the
  repository, found by the study's own store name, not by a guessed one.
- The floor is not "stronger than the weakest": our site stands at or
  above the middle of its references, and none of the guide's points is
  answered no by the judge. Each no goes back to the seat that mends it.
- A seat saying it met a point is a claim. The reviewing seat answers
  every point itself, yes or no with what it saw, and only that counts.
- When only some lines of an action guide are beaten, only those lines
  go, never the whole guide.
- Tests for each, with a planted fault; one live run of a real order
  through brief, concept and comparison.

## Conflict lane (`conflicts`, once every study is in)

Compare the finished study with everything that reaches a website call:
packs, cards, templates, checkers and limits. Go through the study point
by point and search the pool for what says otherwise (words, numbers,
"never" and "always", and what a checker would refuse on the references
themselves: run our own checkers over the recordings' figures).
`org/bar-conflicts.json` gets one row for each: the study's point and
its source, the pool's file and line, what differs in plain words, and
the correction made. Correct the pool side at its source and regenerate;
never bend the study. Only a true conflict counts: say where both hold,
each for its own case. Where the study meets one of the owner's own
decisions, change nothing: put it in the report, for him. The test fails
when a row's old text is still in the pool.

## Rules and checks

Lines at most 80 characters, files about 300, functions about 30,
British spelling. A foreign site is studied for design only: no other
country's law, prices or market enters a guide. The repository is
public: no client name, no list of our weaknesses. Never skip or loosen
a test, never delete a folder, do not edit `LEDGER.md`, `HANDOVER.md` or
the ledger files in `org/`. You make no visual. Run `npm run gen:check`,
`node tools/check-lines.mjs` and the tests of what you touched.

## Report

Branch `claude/w-sector-bar-<lane>`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request, at
least every 30 minutes. Do not stop to ask: decide and say so. Your last
message is the report: which references you saw yourself, which only
through a case page, which you could not find, and what the lead must
check.
