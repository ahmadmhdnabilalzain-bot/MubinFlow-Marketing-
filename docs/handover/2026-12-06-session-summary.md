# Session summary for a new lead (2026-12-06)

The owner is moving to another Claude account. This file is the
clean summary of the conversation so far; `HANDOVER.md` is the state
of the repository; `LEDGER.md` holds every owner decision with the
lead's reading. Read those two first, then this.

## Who is who

- **The owner** gives business direction only. Everything technical
  is the lead's, with access and approvals granted in advance. He
  wants short plain reports: what changed, what it means for the
  business, what is next, which decision is his.
- **The lead** (you) plans, briefs, monitors, reviews and merges.
  Every task is done by a Sonnet 5.5 sub-session (a worker), up to
  20 at once, checked every five minutes while any runs.
  `CLAUDE.md` is the rule book.
- Standing wishes: check for useful plugins and skills and install
  what helps; never ask him deep technical questions; never ask for
  a password, key or token in chat (only through a secure form).

## What is being built

An automated social media and marketing service for UAE businesses,
to become a module of MubinFlow: a client attaches files, sets a
content budget and a boosting budget, links accounts, and 18 AI
agents act as the agency it hired. The owner's words are in
`docs/history/chat-owner-*` (records 1 to 31); the product design and the core
design are in `docs/superpowers/specs/`.

## What happened, in order

1. **Stage 1**: 29 knowledge packs (one per agent, plus shared
   packs), a pack standard, checkers. Merged.
2. **Stage 2**: the org chart, 58 document types with schemas, the
   release policy, the workflow rules as code, the operating
   protocol, generated agent files. Merged.
3. **Stage 3, part 3A** (the core, no network): the contract's
   records, the engine's rules, ports with an in-memory host, and
   the services (meter and billing, flagger, action worker, tool
   host and orchestrator, release queue and plan approval, sync,
   intake, the Arabic check). All merged; `npm run check` exits 0
   (contract 2592 tests, engine 1474, marketing 999, tools 383,
   studio 216 when its fonts and browser are present).
4. **How quality was kept**: each money or consent unit was
   attacked by an independent reader (an in-session Sonnet agent
   given the code and its contract, never the lead's opinion); what
   it found became the next round. Several rounds each. The last
   rounds of M2a, M2b, M6, M8 and M4 went in on the lead's check
   alone and still want a second read.
5. **The media turn** (the owner's messages of the day, directions
   27 to 31, `LEDGER.md` 4x and 4ab to 4af):
   - He attached a blueprint for a professional media creator; it
     became the acceptance list and the quality bar.
   - Two sample videos were made for a fixture client by an agent
     animating in code. The lead scored the second 7.5 out of 10.
     The owner scored it 2 and asked whether a leading coffee brand
     would publish it. It would not. The lead's score was wrong: it
     measured legibility and file hygiene, not whether a leading
     brand would publish the piece.
   - The lead then misread the complaint as "needs real footage".
     The owner corrected it: the fault was the render itself:
     objects falling without weight, flat shapes, no light, no
     motion blur, no depth, stiff timing. "Extremely cheap."
   - His directions: the bar for any piece is whether the top five
     companies of the client's field in the world would put it on
     their own page; the tools must be inside the product so that
     an agent run through the API, with no chat, has them
     (HyperFrames, Remotion, Canvas, SVG, Three.js, WebGL and GLSL,
     Blender, "Claude Motion"); what cannot be installed is rebuilt
     from its public behaviour; the aim is to lead the market.
   - He named a real client for the next piece. Its name and
     material are NOT in this repository (see below).
   - He ruled that the repository stays public until the app is
     finished.
   - He was frustrated, and said so. Do not show him a video until
     its frames look rendered, not drawn. When in doubt, say
     "craft not judged" rather than give a score.

## What is running or waiting (see `docs/briefs/s3-media-in-flight.md`)

The sub-sessions of the old account cannot be reached from a new
one. Their branches are on the remote; check each, and start a new
worker from the brief where a branch has not moved.

| Unit | Branch | State at handover |
|---|---|---|
| S1 studio | `claude/s3-s1` | MERGED (round 2, 5340a07) |
| S2 3D and physics | `claude/s3-s2` | MERGED (5e7928a) |
| T1 toolbox | `claude/s3-t1` | MERGED (round 2, 1e5745a) |
| Samples V0, V1 | `claude/s3-v0`, `-v1` | never to be merged |

S1 round 2 and S2 were accepted by the lead: both rendered or
viewed frame by frame, full check exit 0. The next round for each
is in `HANDOVER.md`. Then, in this order: start one worker per family of
`docs/research/s3-studio-effects.md` (core motion and sound first);
correct
`docs/standards/quality-bar.md`, the `media-generation` route table
and the `motion-design` opening to `LEDGER.md` 4ae; write into the
packs the knowledge an audit found missing (exact FFmpeg commands,
shot grammar for promotional films, prompt craft per generating
model, clip finding and caption styling, sound design and beat
sync), in our own words; give the last core rounds their second
read; then the client piece; then part 3B and the adapters.

## The client piece

- The owner gave a real client: a UAE online service with an
  interface, not a physical product. Ask him for the address again;
  it is deliberately not written here.
- Everything about a named client stays OUTSIDE the repository and
  its branches: its site content, brand, screenshots, the plan and
  the piece. Use the session's scratch space and in-session agents,
  and send finished files to the owner directly.
- The old session read the client's whole public site (offer, exact
  terms, brand colours and fonts, voice, screenshots, open
  questions). That work was in scratch space and is gone: run it
  again (one in-session agent, about 120 polite requests, no
  signed-in area, no forms).
- What it found, in general terms: a dark, near-monochrome brand
  with one signature device; a product screen that tells the offer
  in three steps and ends on a reveal. The plan was to rebuild that
  screen one element per shot, at the level of the best software
  product films, with few words, and to make no claim the client's
  own pages do not make (their pages differ on refund and
  verification wording: use the home page's own words; no results
  claims).
- `docs/research/s3-reference-marketplaces*.md` is the study of the
  field's leaders: marketplaces sell with people, none shows a
  comparison of quotes, software leaders show one rebuilt component
  per shot with very few words.

## Decisions waiting for the owner (cautious defaults stand)

1. With review switched off, is a finished video still shown to the
   client before it goes public? Today: yes.
2. A piece dropped after the client paid: replaced, refunded or
   kept? Today: shown as owed; the operator chooses. Recommended:
   replace, else refund.
3. Remotion's company licence (about 25 US dollars a seat a month,
   or 0.01 a render with a 100 a month minimum, for automated use):
   pay, or build on HyperFrames only. Recommended: HyperFrames only.
4. Accounts in the company's name, keys only through a secure form:
   a payment provider, ElevenLabs, Higgsfield (switch on "Exclude
   data from training" first), a Google AI account for the model
   that watches and listens to finished files, a developer account
   per platform. A spending cap for test pieces: the lead
   recommended AED 200.
5. "Claude Motion" was found: a beta feature of the Claude app on
   Team and Enterprise plans, in which Claude writes code that
   animates text, charts, shapes and images and exports a video.
   Whether an agent run through the API can produce it is NOT
   verified, so the product does not depend on it. Ask the owner
   whether his plan has it and whether he wants it tried.
6. The client terms' wording; the product's name and domain; a
   native Gulf Arabic reader's pass over the `arabic-editor` pack
   before a real client.

## Rules that are easy to break

- The repository is public: no client names, figures or secrets;
  review notes that describe weaknesses stay out of pushed files;
  no claim of compliance or certification anywhere.
- Push only to `claude/zen-fermi-i987q2` (workers: only to the
  branch their brief names). No pull request unless the owner says
  "open the pull request".
- Never push a red branch: `npm run gen`, then `npm run check` must
  exit 0 first. A unit that fails together with the rest is left
  out and its worker told.
- Lines at most 80 characters; British spelling.
- GSAP may not be used (its free licence excludes a product whose
  users pay). Run HyperFrames with `DO_NOT_TRACK=1`.
- Arabic is animated by word, never by letter; no Arabic through
  FFmpeg's drawtext; lettering is set only by the renderer.
- Card numbers: one detector, the contract's. Ids are lower-case
  UUIDs everywhere.
- A worker's "done" is a claim: re-run its checks, and for media,
  look at the frames yourself.

## What the lead got wrong, so you do not

- Scored a video on a checklist and called it good. Judge the
  picture, beside references, or say it is not judged.
- Twice read the owner's complaint as something else. When he
  criticises output, ask what he sees before diagnosing.
- Let a test stand in for the eye: a contrast check passed on a
  frame whose text was unreadable. An invariant that passes while
  the frame fails is a wrong invariant.
- Gave rulings by message that never reached a file. Put a ruling
  in `LEDGER.md` or a brief the moment it is made.
