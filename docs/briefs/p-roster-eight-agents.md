# Eight new agents, and the path of a generated film

ROLE: WORKER

Nine workers, one part each: your kickoff message says which part
and which branch. `docs/briefs/p-common.md` binds you (how you
work, checks, rules, report). Report to the lead (the session
named in your kickoff message).

Read first, all parts: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4au, 4av, 4ay; `docs/plan/phases.md` (phases 2 to 5);
this brief whole (the parts depend on the names fixed here);
`docs/standards/knowledge-pack.md` and `quality-bar.md`; then what
your part names.

## Why

Today one agent, the graphic designer, designs, asks for
generation and makes film. The owner's plan has specialists: an
expert in generation who gets the first shot right, a film editor
of the first rank, a
reviewer who is not the maker, an analyst who sees what is rising,
and someone who answers the client's audience.

## Names fixed for every part

**The agents** (id; title; reports to):

- `generation-specialist`; Generation Specialist;
  creative-director
- `film-editor`; Film Editor; creative-director
- `film-editor`; Film Editor; creative-director
- `film-editor`; Film Editor; creative-director
- `film-editor`; Film Editor; creative-director
- `quality-reviewer`; Quality Reviewer; operations-manager
- `social-media-manager`; Social Media Manager; account-manager
- `social-media-manager`; Social Media Manager; account-manager

**The path of a piece that is generated.** Documents in order:

1. `production-plan` (exists; the graphic designer makes it): the
   shots or pictures. It gains two reviewers where a piece is
   generated: the generation specialist (can each shot be made
   right the first time?) and, for film, the film editor (will it
   cut?).
2. `generation-plan` (new; maker generation-specialist, reviewer
   quality-reviewer, signer creative-director; needs the signed
   production plan). Body: `assets`, rows of `id`, `purpose` (the
   shot or picture it serves), `kind` (`picture`,
   `film-from-still`, `film-from-words`, `voice`, `effects`,
   `music`), `model` and `why` (the route and its source),
   `promptData`, `references`, `settings` (shape, size, seconds,
   frame rate, seed and others as pairs), `after` (assets that
   must be accepted first), `estimate`, `accept` (at least three
   checks the reviewer will make), `attempts` (1 or 2); `risks`
   (what may fail the first time and the fall-back); `total`.
   Rules: a `film-from-still` names its still in `after`; no
   asset asks a model for words on screen; the total is within
   the money reserved for the piece.
3. The assets are made, each a paid request that the host allows
   only for an asset of a signed generation plan and within its
   estimate. The quality reviewer accepts or refuses each attempt
   against the asset's `accept` rows; the share accepted at the
   first attempt is counted.
4. For film, `rough-cut` (new; maker film-editor, signer
   creative-director: the picture is locked; needs the signed
   generation plan with its assets accepted). Body: `shots`, rows
   of `id`, `asset`, `in`, `out`, `why` (the take chosen);
   `structure` (the first two seconds, the beats, the end);
   `lengthSeconds`; `rhythm`; `timelineRef`; `draftRef`;
   `openIssues`.
5. Three passes, side by side, each needing the signed rough cut
   and having no signer: `grade-pass` (maker film-editor: `look`,
   `perShot` rows of shot, correction, CDL or LUT by reference,
   `skin`, `consistency` with a before-and-after sheet by
   reference); `sound-pass` (maker film-editor: `voice` rows,
   `effects` rows, `music`, `mix` with the platform's loudness
   target and the measured loudness, `stems` by reference);
   `composite-pass` (maker film-editor, only where the production
   plan declares `piece-needs-compositing`: `shots` rows of shot,
   work, before and after by reference).
6. `video-deliverable` (exists): its maker becomes the film
   editor; it needs the rough cut and the passes; reviewers
   quality-reviewer, social-media-manager, arabic-editor; signer
   creative-director.

`design-deliverable` keeps its maker and gains the quality
reviewer as a reviewer.

**Two more documents.** `trend-watch` (new; maker social-media-manager,
reviewer marketing-strategist, signer account-manager; weekly;
needs the signed research dossier): `window`, `rising` (rows of
what, kind, where seen, the figures it rests on, first seen, fit
for the client and why, risk), `passed` (what was fashionable and
is not for this client, and why), `slots` (ideas for the
calendar's open slots), `moments` (the Emirates' calendar for the
next 30 days). The content calendar gains the social media manager as a
reviewer. `engagement-log` and `community-rules` stay with the
social media manager.

## Part R: the roster as data (`claude/p-roster`)

Time limit 180 minutes. Files: `org/**`, the contract (the agents'
ids, the six new bodies, the catalogue, the changed makers and
reviewers), the engine and the marketing package only where data
alone does not carry the path (say where), the tool host's check
in item 3 above as a rule with a test (the tool itself is another
unit: write the rule against the Media port's request), generated
files, `org/runtime.json`, the tests these break.

1. The eight agents, the six new documents and every change of
   maker and reviewer above exist as data and move as stated,
   proved on the orchestrator's scripted walk for a made-up
   client: one generated picture and one generated film of three
   shots, from the production plan to the signed film.
2. `org/packs.json` gains a row for each new role pack (the
   templates are the documents its agent makes).
3. Until its pack is merged, an agent with no pack is refused at
   run time with a line that says so; nothing is stubbed.
4. Templates and examples of a document that changes maker move
   to the new maker's pack when that pack is written, not by you:
   list each move in your report for the pack writers.
5. `org/runtime.json`: every role runs on `claude-fable-5-2`
   (`LEDGER.md` 4be).
6. Every count of agents, documents and packs, and every list
   that must hold the new ones, is corrected.

## Parts K1 to K8: the eight packs

One worker for each pack, branch `claude/pack-<agent id>`, time
limit 180 minutes. A role pack to the standard, with the counts
its row in `org/packs.json` will ask (at least nine playbooks, six
frameworks, two worked examples, fifteen sources), a template and
a worked example for each document the agent makes (to the bodies
fixed above; the generated shapes will follow them), `tools.md`,
`uae.md`, and the pack's evals (`evals/<id>/`: scenarios,
questions, a rubric). `node tools/validate-pack.mjs` passes once
part R is merged; until then validate what you can and say what
waits. Sources are read now and dated. Made-up clients only.

The bar is a senior of that craft with ten years in the trade:
decision rules, thresholds, failure modes and what to do first
when a result is bad. What each pack must cover, at the least:

- **generation-specialist**: choosing the model for a job from
  the routing data and when the ranking is wrong for the job;
  building a prompt for each family of model in use (pictures;
  film from a still; film from words; speech to camera) and what
  each responds to; references (a real product kept true, a
  character kept across shots, a style); when to composite the
  real product instead of generating it; stills before motion,
  first and last frames, the words for camera moves; designing a
  shot that succeeds the first time and the shots that fail
  (hands, fine text, fast action, crowds); settings and what each
  costs; people on camera, likeness and consent; dress, settings
  and gestures that are right for the Emirates; recipes for food,
  interiors, cars, fashion and property; the catalogue of faults
  and how each is prevented; when to change the shot instead of
  trying again; writing the generation plan and its `accept`
  rows; the interface's queues, refusals and limits.
- **film-editor**: the structure of a short vertical film (the
  first two seconds, the turns that hold attention, the end);
  pace by platform and length; each kind of cut and join and when
  it is wrong; cutting to music and to speech; several angles
  from one source; speed changes; choosing a take; the timing of
  words on screen with the voice; the cover frame; versions by
  platform; picture lock; captions in Arabic and English; the
  edit suite's tools; the faults seen in generated footage and
  how an edit hides or exposes them.
- **Film Editor (colour-grading)**: matching exposure and balance from shot to
  shot;
  skin across the Gulf's range and white and black national
  dress; a look by sector and brand; the faults of generated
  footage (waxy skin, banding, flicker) and their cures; CDL and
  LUT discipline; what a platform's re-encoding does to blacks
  and saturation and how to deliver for it; reading scopes;
  proving consistency.
- **film-editor (sound-design)**: a voice for a brand; Gulf Arabic and
  standard Arabic; pace and breath; effects to picture (joins,
  product sounds, interface sounds); choosing, licensing and
  making music; working to the editor's beat grid; the mix
  (speech level, ducking, loudness and peak by platform, how it
  sounds on a phone); silence; films watched with the sound off;
  the rights in sounds that are in fashion for business accounts.
- **Film Editor (compositing)**: mattes and cut-outs; relighting; clean-up and
  removal; tracking; putting a real product into a generated
  scene (light, shadow, reflection, perspective, grain);
  graphics over film; enlargement and added frames; when not to
  composite.
- **quality-reviewer**: checking a generated picture or shot
  against its `accept` rows and the brief (the brand, the product
  kept true, anatomy, words, faults, cultural fit, the delivery
  profile); watching and hearing a film whole; writing a refusal
  the maker can act on at once; holding and when not to hold; the
  bar (would the five leaders of the field put it on their own
  page) without rubber-stamping and without perfectionism;
  sampling in bulk; never mending it oneself; the audit of a
  finished film (opening, pace, sound, captions, end, loudness,
  profile); the share accepted at the first attempt and what to
  do when it falls.
- **social-media-manager (trends)**: what "rising" means (rate of change, not
  size) and how it is read from public figures; the life of a
  sound, a format and a subject; fit and risk for a brand;
  culture, calendar and sensitivities in the Emirates; speed (a
  trend used on its day); rights; when not to follow; the weekly
  watch and the calendar's open slots.
- **social-media-manager (community)**: replies by intent (a question, a
  complaint, praise, spam, a crisis); voice by brand; Arabic,
  English and mixed writing; when to pass a matter up and how
  fast; hiding, deleting and reporting; messages that become
  leads; matters of law that are referred, never judged; comments
  that become ideas for content; how answering is measured.

## Out of scope, all parts

The agents' tools for paid generation and for editing (other
units); the adapters; `HANDOVER.md`, `LEDGER.md`.
