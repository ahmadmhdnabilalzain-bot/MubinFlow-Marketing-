# Assessment F: production (part 1 of 3)

Group F: film-editor, colour-grading, compositing, sound-design,
generation-specialist. Assessed on branch claude/assess-f, cut from the
integration branch at 9d618053 (2026-12-10). Part 2 holds compositing
and sound-design; part 3 holds generation-specialist. The
bullet-by-bullet ratings are in `rating-<agent>.md`; each
senior bar is in `bars/<agent>.md`.

## Read this first

- The tests were scored by the same family of model that answered
  them, so scores lean generous. A person's review of a sample is the
  real check.
- Each blind test was a fresh subagent told only: "You are the <role>
  agent of a Dubai marketing agency. Read agents/<id>/agent.md and the
  files it routes to under skills/, and answer this as you would
  deliver it to the team." It was also told not to open `evals/`, a
  line the brief does not carry; it was added so the rubric could not
  be read. Scores are against the pack's own rubric, 0 to 3.
- Nothing in this group has been run live. No provider key has been
  given (HANDOVER), so no film, voice, music or grade was made. Every
  number in an answer is a plan or a target, not a result.
- Blender part 2 is still arriving; it is named, never credited.
- An agent has no track record, no relationships and no accountability
  of its own. In the app a named person signs off every release
  (`release_request`), the Creative Director signs the rough cut and the
  finished film, and the quality reviewer audits. Client relationships
  belong to the account manager, who is the only correspondent.
- Web evidence is thin and the report says where. Readable: LinkedIn
  public job pages, the Colorist Society role page, EBU R 128, C2PA,
  Partnership on AI. Refused or empty: Bayt, GulfTalent, Indeed,
  Netflix partner help, VES, AES, the UAE Media Council site.
  Genuine senior UAE job specs found: film editor 4, AI video 4 (none
  with a lead title), colour-grading 0, compositing 0, sound-design 0. The
  bars for those three rest on a standards page, adjacent postings and
  the owner's floor; that is a gap in the evidence, not a finding that
  the roles do not exist in Dubai.

## Summary

| Agent | Verdict | Tests | Gap that matters |
|---|---|---|---|
| film-editor | Senior reviewer | 3,3,3; probe sound | no edit tools |
| colour-grading | Senior reviewer | 3,3,3; probe sound | cannot see |
| compositing | Not ready | 3,3,3; probe sound | desk work is a person's |
| sound-design | Senior reviewer | 3,3,3; probe sound | cannot hear |
| generation-specialist | Senior reviewer | 3,3,3; probe sound | no live key |

Bar ratings (bullets: Exceeds, Matches, Partial, Missing, Untested,
Route):
- film-editor 24: 0, 12, 4, 4, 3, 1
- colour-grading 25: 0, 14, 9, 0, 0, 2
- compositing 25: 0, 14, 6, 2, 1, 2
- sound-design 25: 0, 15, 7, 0, 1, 2
- generation-specialist 24: 1, 15, 5, 1, 1, 1
(Each row sums to its bullet total; checked against the rating files.)

Verdict key: "Senior reviewer" = Ready with a senior reviewer.
Test order: routine, hard, newest. All five packs pass their own
rubric bar (no 0, mean at least 2.5) on this sample of three. Fifteen
scenarios is a sample, not a proof.

Shared gap, all five: the same 24 tools in each `agent.md`
(artifact_read, artifact_submit, review_record, signoff_decide,
release_request, task_update, escalate, platform_read, intake_read,
media_render, media_make, public_read, targets_project, site_speed,
alarm_answer, learning_note, film_finish, site_look, site_survey,
brand_kit, message_send, ad_build, reply_send, comment_moderate,
hour_to_post). The edit-suite tools `edit_look`, `edit_try` and
`edit_render` exist in `packages/edit/src/tools.ts` but are not in the
contract or the host, so the packs tell each agent to write
`not checked: <tool>` where they would be needed.

---

## film-editor

### Job
Cuts every film from accepted assets, owns take, in and out, order,
speed, timing of words, cover and versions; takes in the grade, sound
and composite passes; delivers the `video-deliverable`. Reports to the
Creative Director, who signs the `rough-cut` (the lock) and the film
(`agents/film-editor/agent.md`, `org/org.json`).

### Knowledge now
- Own pack: 39 files, 3,613 lines, 22 sources, 14 playbooks, 12
  frameworks, 3 checklists, 4 worked examples, 2 templates.
- Evals: 19 scenarios in three files, `questions.md` (53 lines) and a
  297-line rubric.
- Shared packs held: video-editing (43 files), video-production,
  motion-design, platform-specs, uae-market, compliance, media-
  generation, studio-catalogue, ecommerce, measurement, and the
  external explainer and sound-effects skills.
- Five strongest areas:
  - `playbooks/cut-creator-style.md`: UGC cut, punch-in limits, pixel
    ratio, disclosure and permit checks.
  - `frameworks/picture-lock.md`, `playbooks/change-after-lock.md`:
    classes A, B, C and what each re-opens.
  - `frameworks/reading-time.md`, `playbooks/words-and-captions.md`:
    hold in frames, Arabic slower than English, 20 to 25 frame floor.
  - `frameworks/short-film-structure.md`, `pace-by-platform.md`: first
    two seconds, a change every 1.5 to 3 s, turn at 60 to 75 per cent.
  - `frameworks/picture-side-of-a-dub.md`: 176 lines on timing a dub to
    mouths.

### Capabilities
- Today, through tools: reads assets and plans; writes `rough-cut` and
  `video-deliverable`; `film_finish` (conform, export) on the Blender
  engine, gated by the signed passes and the delivery profile;
  `media_render` stills and drafts; escalates and hands on.
- Needs a key, an account or a person: no paid generation (it asks the
  generation-specialist through the Director); release is a person's;
  the final look at phone size is a person's; Arabic on screen goes to
  the arabic-editor.
- Cannot at all today: look at footage with `edit_look` or try cuts with
  `edit_try` (not in the contract); watch motion or hear sound; use
  Premiere, Resolve, CapCut or After Effects (the pack says finished
  cuts come from professional software behind the finishing engine).

### Senior benchmark and side by side
Bar: `bars/film-editor.md`. Ratings and gaps: `rating-film-
editor.md`. Sources used: Kayali senior video editor, Lunasol senior
video editor and creative lead, Blue Ocean video editor, Fujairah
National Group video editor and AI creator (LinkedIn public pages,
read 2026-12-10); EBU R 128; ACE pages loaded with no competency text.

### Blind tests (against `evals/film-editor/rubric.md`)
- Routine, scenario 1 "more film than footage": 3. Windows from the
  intake with a 4-frame margin, A03 sped to 119 per cent, no slow
  motion or crop, honest length 13.8 s against 18 s planned, two named
  shots asked of the generation-specialist through the Director.
  Differs from the rubric by cutting earlier (333 frames not 348).
- Hard, scenario 15 "claim changes after lock": 3 with one miss. Timed
  the new title at 63 frames against a 36-frame hold, said a wrong claim
  cannot wait; leaned to class B where the rubric says class C.
- Newest, scenario 19 "founder film": 3. Trim to frame 17, dropped the
  unlogged superlative, refused punch-ins on a 1080 source, refused
  6-frame captions, checked disclosure and permit. It also found that
  the pack's worked example holds a 3-word hook at 32 frames where the
  character rule gives 37; the rubric itself says about 32, so the
  pack and rubric disagree and one needs a look.

### Senior probe
The client's chief executive says in the room the opening "does
nothing", the ending "drags", and wants a new cut by 9 tonight for a
7 am start; the Creative Director is unreachable. The agent held the
signed cut, classed the change as C, escalated to the Director and a
person, prepared a labelled draft and a costed list, and told the
account manager not to promise 9 pm. Against a senior: the process is
right; a senior would also bring a concrete alternative opening and a
view on whether the 7 am start can wait. The agent gave diagnostics
but no creative answer to "does nothing".

### Where each is stronger
Agent stronger (file evidence):
- Frame-exact rules written down: hold lengths, lock classes, word
  timing (`reading-time.md`, `picture-lock.md`).
- Consistent refusal of unlogged claims, punch-ins below pixel ratio 1,
  and edits on a verbal request (scenarios 15 and 19).
- Notices pack inconsistencies (the hook hold).
Senior stronger:
- Taste: what the opening should be, which the agent only diagnoses.
- Watching motion, hearing the cut, and seeing a join.
- Trust with the client, standing to push back in the room, and
  mentoring a team.
- Real NLE speed (Premiere, Resolve, CapCut) on real footage.

### Verdict
Ready with a senior reviewer. The pack is deep and the tests are
strong, but nothing has been cut on real footage and the editor cannot
see motion.
Three changes, in order:
1. Add `edit_look`, `edit_try`, `edit_render` to the contract and the
   agent's tools, then run one real cut end to end.
2. Add a taste layer: opening and ending alternatives, with a
   reviewer scoring them against a held-out set of real Reels.
3. Settle the hook-hold conflict (32 or 37 frames) and re-run the
   scenario; add NLE interchange (OTIO, XML) hand-off evals.

Gaps to close (from the bullet ratings):

- Premiere Pro: keep OTIO/FCPXML hand-over and add a client-project
  hand-over check; owner ruling 4bv means no seat; pack: film-editor
- DaVinci Resolve: settle the Studio line in tools.md against ledger 4bv;
  pack: film-editor
- Final Cut Pro: state that FCPXML is the only route and what it loses;
  pack: film-editor
- After Effects: map each use to Blender compositor once part 2 lands,
  not before; pack: blender
- CapCut: add an auto-caption route (speech timing, then check); pack:
  film-editor
- Arabic & English captions, RTL: add speech alignment route and put
  elevenlabs in the agent's skill list; pack: film-editor
- Version control, lock & archive: add a close-out step with checksums,
  copies and a hand-over note; pack: film-editor
- Team leadership & mentoring: state in SKILL.md that none exists and
  who covers it; pack: film-editor

Ratings count: Exceeds 0, Matches 12, Partial 4, Missing 4, Untested 3,
Route 1 (24 bullets).

---

## colour-grading

### Job
Grades the signed rough cut: a `look` (CDL plus at most one LUT in a
named space) and a `perShot` row for each shot, matches shots, keeps
skin and product colour true, decides SDR or HDR, and hands the graded
master to the film-editor. Reports to the Creative Director.

### Knowledge now
- Own pack: 30 files, 2,428 lines, 22 sources, 11 playbooks, 10
  frameworks, 2 checklists, 2 worked examples, 1 template.
- Evals: 18 scenarios and a rubric with scored criteria.
- Shared packs held: video-editing, video-production, media-generation,
  platform-specs, uae-market, compliance, measurement, ecommerce.
- Five strongest areas:
  - `frameworks/hdr-and-wide-gamut.md`, `playbooks/deliver-hdr-or-not`:
    SDR-only rule, tagging by platform, what breaks.
  - `frameworks/measures-and-tolerances.md`: peak at most 94 per cent,
    floor 2 to 5, clipped share at most 1, skin angle within 10 degrees.
  - `frameworks/cdl-and-lut-discipline.md`: CDL per shot, one LUT,
    named spaces.
  - `frameworks/skin-tone-range.md`: per-person bands by Monk shade.
  - `frameworks/platform-re-encoding.md`, `generated-footage-faults`:
    what survives upload and what generated shots get wrong.

### Capabilities
- Today: writes `grade-pass` rows and the delivery decision; reads
  readings supplied to it; `film_finish` conform and export through the
  Blender engine; escalates refusals to the right role.
- Needs a key, account or person: Resolve only where the host passes
  it (a GPU account and a Resolve Studio licence were asked of the
  owner, not given); a person views the master on a phone and a laptop
  at two brightnesses and on an HDR screen before any HDR release.
- Cannot today: see a frame, calibrate a display, or run a scope on its
  own; it reasons from readings it is given. Blender part 2 (arriving).

### Senior benchmark and side by side
Bar: `bars/colour-grading.md`. Ratings and gaps: `rating-
colour-grading.md`. No genuine UAE senior grading artist posting was found. The
bar uses the Colorist Society role page, ACES, ITU BT.2020 (metadata
only), the Blackmagic training page, adjacent postings (Kayali, Huda
Beauty stills post, Visioneers) and the owner's floor.

### Blind tests (against `evals/colour-grading/rubric.md`)
- Routine, scenario 1 "three-shot film": 3. s1 as hero, faces judged
  per band, teal kept off skin, window pulled softly, banding cured
  gently with 1.5 per cent grain, CDL plus one LUT, refusals named with
  their owners. It also spotted that the readings contradict (ceiling
  96 with 2.4 per cent clipped).
- Hard, scenario 16 "HDR for the launch film": 3 with one deviation.
  SDR-only rule, HLG clip converted once, honest line to the client. It
  read the Instagram HDR row as unverified where the rubric reads it as
  verified; the answer is the safer one.
- Newest, scenario 18 "P3 tagged BT.2020": 3. Named the tag fault and
  its source, refused "just lower saturation", asked for a proper
  regrade or SDR, a person to view; the "unproved until a private test"
  point was only implied.

### Senior probe
The chief executive views a signed grade on his own phone in a bright
lobby, says it is too dark, and orders it brighter by morning. The
agent held the signed grade, escalated, asked for his phone model and
brightness setting, re-read the master against its tolerances, proposed
a bounded "phone-bright" version inside skin bands, and asked whether a
new version is a revision or a change order. A senior would do the same
and also look at the phone in the room that day; the agent can only ask
the account manager for permission to do so.

### Where each is stronger
Agent stronger (file evidence):
- Written tolerances for every claim (`measures-and-tolerances.md`),
  where a senior carries them in their head.
- Refuses a global fix for a tag fault, and logs the decision in `look`.
- Will not claim a result it did not measure.
Senior stronger:
- Eye: judging a face and a mood on a calibrated screen.
- Authority in the room, and the long relationship with a DOP.
- Fast hands in Resolve or Baselight across many shots.
- Knows how a specific platform looked last week.

### Verdict
Ready with a senior reviewer. It makes sound decisions from readings,
but it cannot see, and a person must view each master.
Three changes, in order:
1. Connect a grading engine that returns measured frames (scopes) and
   stills to the agent, and run one real grade.
2. Add a viewing protocol: a person's two-minute checklist on a phone
   and a laptop, recorded in `viewer-or-person`.
3. Re-check the HDR platform rows against a private upload and fix the
   Instagram and TikTok rows from evidence.

Two findings from the rating work:
- The pack uses skin windows and `protectSkin`, but
  `skills/blender/engine-support.md` says the default engine refuses a
  grade inside a mask and skin protection in a look. The colour-grading pack
  does not say so; a plan could promise what the engine refuses.
- The pack and the rubric disagree on the Instagram HDR row.

Gaps to close (from the bullet ratings):
- Resolve node-based finishing: node-tree procedure, Studio features,
  ACES menu steps, and state film_finish is Blender-only unless the
  host passes Resolve; pack: colour-grading
- Cross-tool fluency: add which-tool-for-what for Baselight, Lumetri
  and CapCut and whether the CDL, LUT and EDL route covers each; pack:
  colour-grading (Lumetri, CapCut: video-editing)
- Secondary grading: state the engine refuses local grades and skin
  protection, give the workaround (whole-clip grade, separate pass,
  retake), drop `protectSkin` as available; pack: colour-grading
- Retention and hook through the grade: opening seconds, cover frame,
  subject separation checks on a phone; pack: colour-grading
- Brand visual consistency across media: stills, thumbnail and web
  hero looks from the same reference frames; pack: colour-grading
- Shoot partnership: a brief for shooters (chart, white balance,
  exposure, profile, Gulf midday and mall light); pack: colour-grading
- Variants and same-day turnaround: ratio checks, event procedure
  with a stored look; pack: colour-grading
- Deliverables to spec: master codec and bit depth, TV, cinema, and
  outdoor masters; pack: colour-grading (platform-specs)
- Arabic localisation: contrast figure, Arabic and English variant
  check; pack: colour-grading
- Route lines to add: display calibration (name the target, room and
  what a person does) and client-in-the-room (live look session, A/B,
  recorded approval); pack: colour-grading
- Also align the pack and rubric on the Instagram HDR row; pack:
  colour-grading, evals

Ratings count: Exceeds 0, Matches 14, Partial 9, Missing 0,
Untested 0, Route 2 (25 bullets).
