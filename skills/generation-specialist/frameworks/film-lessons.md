# Film lessons from the repositories

Verified: 2026-12-11

Use when planning or checking a clip and you want what the owner's
repositories taught beyond [film prompt anatomy](film-prompt-anatomy.md).
Source: `docs/benchmarks/repos/summary-rp1.md`, `summary-rp2.md`,
`summary-rp5.md`, and the notes they point to. Ideas only, in our own
words; no prompt or code was copied, and nothing was run on our route.

Status tags: **[repo]** one repository's claim, not tested by us;
**[to test]** a run on our route must confirm it before it is a rule;
**[ours]** already a rule of this pack. Ledger rules win over any repo
line: no draft, Flash, Lite, Mini or 480p pass on client work (4db),
no 4K unless the client asks in writing (4dc), Topaz is dropped (4do).

## 1. Stand-in objects for camera rehearsal

Use when a client film needs an exact camera path or cuts that must land.

- A reference video copies the bodies in it as well as the camera. One
  repository ran six inputs for one fight scene: a clay mannequin gave
  the right camera but game-like fighting; a face photo fixed the face,
  not the motion; an empty set gave natural movement but people in the
  wrong places; flat coloured markers fixed place, size and facing and
  nothing else [repo, RP2, 2026-12-11].
- So build the layout as grey blocks (any 3D tool, a greybox, a screen
  capture of a walk-through), mark each person with a flat labelled
  stand-in, and send it as the reference video [repo] [to test].
- Write three lines in the prompt:
  1. the clip is a coarse layout, used only for camera position, move,
     lens feel, framing, shot size, timing and where people stand;
  2. each stand-in colour is a label for one named person or object and
     never appears on clothes, skin or props;
  3. every grey shape becomes a real material of the same size in the
     same place, because a set piece that is only named comes back grey.
- One move per shot, written as start side, direction, arrival, height
  and feel, with lens in millimetres and distance in metres. "Orbits a
  half circle" alone gave a near-static camera; the longer form gave
  orbits [repo] [to test].
- The same repository measured nine of nine cuts landing on the frame
  from a reference video, against one to three of nine from a sheet of
  stills, and says a still has no clock [repo, author's own runs, not
  re-checkable].
- Limits quoted from that host, not from Higgsfield: references 2 to 30
  seconds, 30 seconds in all [repo; Higgsfield's own caps are in
  [model facts](model-facts.md)]. Reference video billing (reference
  plus output seconds) is **not found** on a maker page; do not quote
  it in a cost line until Higgsfield's price table confirms it.
- Fit: suits a person walking through a place; less a product on a
  plinth or a shopfront [judgment]. Test on one route before promising it.

## 2. The exact-words dialogue block

Use when any person speaks.

- Put the spoken lines in their own block near the top of the prompt,
  introduced as "exactly these lines and no other words". Each line
  carries its shot, a speaker tag and the Arabic dialect, then repeats
  inside its shot [repo; lines buried in a long prompt were paraphrased].
- Add one line naming who stays silent in each shot.
- Keep room sound out of the speech line; one speaker per clip where
  lip-sync matters (see `playbooks/speech-to-camera.md`) [ours].
- Seedance dialogue guidance in the repositories covers speaker tags and
  language declarations; it is **not tested for Arabic** [RP1].
- Do not paste the repositories' bracket marks for music, effects or
  captions: no maker page found, so "not found" [RP1]. The film anatomy
  file's own marks stand [ours].

## 3. Banned-wording list for Seedance

Each word is from a third party, with the fault it caused. **[to test]**
only against our own delivery runs, never a paid test run. Until a
delivery run's recorded result confirms them, words marked "to test"
are not in the lint list: the list holds only words our own runs or a
maker page confirm. Do not apply them to other models.

| Wording | Fault reported | Write instead |
|---|---|---|
| "very still", "motionless", "frozen" | a statue | name the one small motion |
| "tripod" (Seedance) | a tripod is drawn | "locked off" |
| gear named inside a ban line | the gear appears | leave the gear out |
| body words ("breath through nose") | filmed literally | the visible result |
| tear words | tears drawn | the cause, not the water |
| "dragging", "labored" | a limp | the pace in seconds |
| product or film names | copyright filter | a described look |
| round brackets in prose | reserved for music in guides | commas |

Source: `sirioberati-ai-filmmaking-camera-control-seedance-2-5.md`
(read 2026-12-11). The Kling recipe's tripod line is a different model
and stays [ours].

## 4. Recipe scoring by re-run, and the 0/1/2 clip grid

Use when you want to call a recipe trusted, or to review a finished clip.

- **Recipe by re-run.** One repository trusts a recipe only after at
  least three of its example cases were re-run and most scored well
  (its own rule: 80 per cent at 70 or higher); it says plainly that this
  does not promise new content behaves the same [repo, RP1]. Ours:
  call a recipe "held" only after three re-runs of different subjects,
  with the run date and the result per run, and say how many passed.
  Fewer than three is "tested once". Each re-run is a paid take, so
  choose by stills and the shot list, render once per attempt (4db).
- **Clip grid.** Score each dimension 0 (fails), 1 (partial), 2 (holds),
  with a timestamp for every failure and one bounded repair:

  | Dimension | 2 means |
  |---|---|
  | Identity | same face, wardrobe and product in every shot |
  | Locks | every named lock holds to the last frame |
  | End states | each beat ends in the state written |
  | Composition | framing and shot size as briefed |
  | Motion | one move, right pace, no drift or float |
  | Seam | cuts and joins land without a jump |
  | Audio | speech, words and silence as written |

- Review in this order and stop at the first 0: identity, locks, end
  states, composition, motion, seam, audio [repo, RP1]. A clip with any
  0 goes back; a 1 needs a written reason to pass.
- Change one input per retry; keep the unedited model output and note
  its file hash when a trim is applied [repo].

## 5. Record how each maker fact was checked

Use when writing or reading any model fact in this pack.

- Keep two questions apart: what the maker **announced** and what the
  provider **accepts today** [repo, RP1]. Some headline features are
  platform features, not parameters.
- Every fact row gets four fields: the claim, how it was checked
  (maker page, provider docs, our own run, A/B, third party), the date,
  and the result. "Unknown" is a valid value; never fill it with a guess.
- A repository claim that no maker page confirms stays "not found" or
  "to test", never fact [rule of round 14].
- Values the system locks cannot be set in the prompt: editing inherits
  the source's ratio and length, a first frame sets the ratio. Check
  each against [model facts](model-facts.md) before using it [repo].
- Keep the state words in the client record: planned, assets ready,
  submitted, generated, reviewed. An unrun storyboard is never called a
  finished film [repo, RP1].

## 6. Edit-decision ideas from the montage tools

Use when a film is cut from several clips. The two tools are an AGPL
and a noncommercial-licence project: ideas only, nothing taken (RP5).

1. **A promise of motion is a hard rule.** If the brief promises motion,
   never swap quietly to stills with a slow zoom or to another render
   engine; tell the Creative Director; the managing director settles any
   money [repo, OpenMontage].
2. **Slideshow-risk check before render**, six counts: repetition,
   decorative visuals, weak motion, unclear shot purpose, too much type,
   and unsupported cinematic claims. The maker's scoring is
   its own; ours is a yes or no per count [repo] [judgment].
3. **Spend note per paid call**: tool, model, reason, and "sample" or
   "batch". A changed choice is logged again under the same subject; the
   old entry stays [repo].
4. **Hand the cut over as a timeline file** (OTIO or EDL) as well as
   rendered clips, so the Film Editor finishes it. See the Film Editor pack
   (`skills/film-editor/`); the AI proposes, the Film Editor decides [repo].
5. **Cut on the music.** Analyse the track first, then place cuts on
   its beats [repo, montage-ai]. A style is a small readable data file
   per brand, not a mood word.
6. **Preview before the master, for the cut only.** montage-ai previews
   the edit at low quality [repo]. That is an edit proxy of footage we
   already hold. It does not permit a draft, Flash, Lite, Mini or 480p
   generation pass on client work (4db); generate once at the chosen
   tier.
7. **Never discard a paid clip** because a later step failed: hand back
   the leftovers and the reason [repo, RP6].

## 7. Open conflicts, to test with no change of rule

Our rule stands in both rows until a run settles it.

- **Claim:** "Seedance ignores seconds written in text" (RP2); text
  timing resolves to about 0.5 s and finer adds noise (RP1).
  **Our rule today:** beats are timed in the Seedance recipe, and the
  film anatomy file says timestamps cannot place a frame-accurate beat.
  **Test:** one brief, two prompts, the same beats, one with seconds and
  one with order only; mark where each beat lands.
- **Claim:** beats landed about two seconds late over a 15 s Seedance
  2.0 run, order kept (RP1, one run, the author's own). **Our rule
  today:** the beats timing in the
  [Seedance recipe](higgsfield-recipe-seedance.md). **Test:** three
  runs on 2.5 at 15 s, a beat at 5 s and at 10 s.
- **Claim:** segments must add up to the stated length, or the last
  beat stretches (RP1). **Our rule today:** beats are counted in the
  duration. **Check:** the delivery runs' recorded results, sum short against
  sum
exact; no extra paid run.

Until a recorded result confirms it, do not lengthen or remove any beat time in
a client
prompt on the strength of a repository alone.

## Choosing

Pick the lesson by the problem in hand:

- A camera move the model reads loosely: a stand-in object rehearsal
  (lesson 1) before paid attempts.
- Speech that must be said word for word: the exact-words block
  (lesson 2); never paraphrase it between attempts.
- A prompt that keeps failing the same way: check the banned-wording
  list (lesson 3) before changing the shot.
- Choosing between two recipes: score each by re-run on the 0/1/2
  grid (lesson 4); one run proves nothing.
- A maker fact that a plan leans on: record how it was checked
  (lesson 5).
- Near alternative: take all seven as rules. They are ideas from other
  repositories, in our words; only those tested here are rules.

## Decision rule

Adopt a lesson only when it changes a decision on this brief. If it
needs a paid test to know, name the test and its cost in the plan
first (`playbooks/confirm-before-paid.md`).

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
