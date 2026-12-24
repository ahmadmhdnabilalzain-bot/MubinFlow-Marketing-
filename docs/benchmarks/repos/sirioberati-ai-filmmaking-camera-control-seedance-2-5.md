# sirioberati/ai-filmmaking-camera-control-seedance-2-5

Read: 2026-12-11. A shallow clone, read as text only; no script run, no
package installed, no render, no send. Read in full: `README.md`,
`LICENSE`, `NOTICE.md`, `skills/cinematic-previs/SKILL.md`,
`docs/idea.md`, `docs/known-limits.md`, `docs/prompt-anatomy.md`,
`docs/seedance-notes.md`, `docs/costs.md`, `docs/tein/limits.md`,
`docs/why/why-no-static-shots.md`. Read in part: `docs/camera-language.md`
(sections 1 to 3), `docs/failure-ladder.md` (ladders 1 to 3),
`docs/rules.md` (grep only). Not read: the engine and template code,
the 137 answer files (index only), the camera rulebook (39 KB), the
JSON data. Anything below that rests on those is marked.

Note (2026-12-24): we make film only with Muse Video 2 or Happy Wan, and
some pack files named below are gone. Check the pack before acting.

## What it is

A method and a toolkit for controlling the camera of a Seedance 2.5
film. The author writes the camera move as numbers in a small three.js
scene, renders it as a grey clip, and sends the clip as the reference
video. The model copies the camera path and the timing. People in the
grey clip are replaced by striped "pills" (a capsule, later a pin with
a head) so the model has a place, size and facing to follow and no body
motion to copy. The prompt then says what everything really is.

The repository holds the renderer (three.js inside Remotion), 137
templates (one camera move or shot each, with its grey clip, prompts and
a record of what was sent), 24 place references, a skill for planning
shots, Python QA scripts, and long write-ups of what failed and why.

## Who made it, stars, last commit, licence

- Maker: Sirio Berati, who states he works at TEIN AI, the host the
  repository sends its videos through (a Seedance 2.5 reseller). The
  repository is a showcase for that host; every example goes through it.
- Stars: 480; forks: 75 (read from the repository page on 2026-12-11).
- Last commit: 2026-11-07.
- Licence: MIT for code, prompts, notes and the pill clips. `NOTICE.md`
  lists what the MIT does not cover:
  - the Remotion renderer: free for individuals and small companies,
    a paid licence for larger for-profit teams;
  - 33 camera paths distilled from a research dataset of camera
    trajectories estimated from copyrighted films;
  - faces of the maker in the examples, and brand marks in three
    product examples.
- Reuse: ideas freely; the MIT code could legally be reused, but we
  copy none (brief rule), and the stack is wrong for us (Remotion
  licence, a render farm to build). Never take `filmpaths.json`.

## What it does well

- It measures. A film of ten shots landed 9 of 9 cuts on the frame when
  sent as a reference video, against 1 to 3 of 9 for a sheet of still
  frames, and the repo says why: a still has no clock.
- It keeps a failure ladder: six inputs for one fight scene and six for
  one jump, each with what came back and what broke. A clay mannequin
  video gave the right camera and "game-character" fighting; a face photo
  fixed the face but not the motion; an empty set gave the most natural
  movement but people in the wrong places; striped markers fixed place,
  size and facing and nothing else. This is the clearest account we
  have read of why a reference video copies bodies as well as cameras.
- It marks every claim as sourced, measured, or the author's rule, and
  lists four claims UNPROVEN with the test that would settle each. This
  is the standard we ask of our own notes.
- Cost and limit pages are specific, with dates and a note that rates
  move.

## The method or prompt pattern it teaches

Described in our own words; no wording is copied.

1. Reference as camera only. The prompt states, for the reference clip,
   that it is a coarse stand-in layout, that it is used for camera
   position, move, lens feel, framing, shot size, timing and where
   people stand, and for nothing about looks.
2. Name every stand-in. Each marker colour is mapped to a real person
   or object in one sentence, and the prompt says the colour is only a
   label and never appears on clothes, skin or props.
3. Rebuild the set in words. Plain grey shapes are told to become real
   materials of the same size in the same place, with wear and dirt,
   because a set piece that is only named comes back grey, and visible
   detail in the reference is copied.
4. One move per shot, written as start side, direction, arrival, height
   and feel, with lens in millimetres and distances in metres taken from
   the shot's own numbers. "Orbits a half circle" alone gave a near
   static camera on sheet runs; the longer wording gave orbits.
5. Dialogue in its own block near the top: "exactly these lines and no
   other words", each with shot and rough time, repeated in the shot,
   plus a line saying who is silent. Lines buried in a long prompt were
   paraphrased.
6. Close with a consistency block (face, clothing, place, light, camera
   move, size and place of the person) and one light line.
7. A banned-wording list, each item tied to what went wrong (below).
8. Draft first, finish only when the draft is right. A repeat run is a
   new take; there is no seed.
9. Every clip must move the camera and hold each shot at least 2 s; a
   gate measures motion in three frames and refuses a clip below its
   line. Locked-off drafts came out stiff, though the cause is marked
   UNPROVEN (two causes at once: no motion and "stands very still").

Banned or risky wording they recorded, each with a cause: "very still",
"motionless", "frozen" (statue); times inside the performance (not
obeyed; first spoken word came about 2 s early); "tripod" (a tripod is
drawn; say "locked off"); naming gear in a ban line (it appears); body
words such as "breath through his nose" (filmed literally); tear words;
"dragging", "labored" (a limp); product and film names (copyright
filter); round brackets (reserved for music in Seedance prompt syntax,
per third-party guides, not the maker).

## What is new against our pack

Compared with `skills/generation-specialist/frameworks/prompt-method.md`,
`film-prompt-anatomy.md`, `higgsfield-recipe-seedance.md`,
`camera-and-motion-words.md` and `docs/benchmarks/makers/video-*.md`.

Already held (so not new): a coarse blockout gives paths and cuts only
and a fine blockout is re-rendered (`film-prompt-anatomy.md`, "Keyframes,
storyboards, blockouts"); timestamps cannot place a frame-accurate beat
(same file); references by role and labelled blocks
(`higgsfield-recipe-seedance.md`); one move per clip, how far and how
fast, an end state (`camera-and-motion-words.md`); draft then finish.

New to us:

- The stand-in technique itself and its ladder. Our pack says a coarse
  blockout gives paths and cuts; it does not say how to keep body motion
  out of it, nor why a clay mannequin brings game-like movement.
- The role paragraph for a reference video as camera only, with the
  three companion lines (rebuild the set, labels never appear, photoreal
  look). A candidate wording pattern for our Seedance dialect.
- The exact-words dialogue block, with a line for who stays silent. Our
  recipe says "the line in quotes" only.
- The start side, direction and arrival form for a move.
- Specific banned words and the reason for each. Most are cheap to add to
  a lint list if one test per word confirms them on our route.
- Measured contrast: a video reference lands cuts, a sheet of stills
  does not. We hold the first half only as advice, not as a count.
- Limits and extend rules as read from the host: references 2 to 30 s,
  30 s in total, mp4 or mov, 24 to 60 fps, up to 10 videos and 30
  images, extend output only the new footage and first frame equal to
  the input's last frame, 4 to 30 s output.

Conflicts to test, not to decide from here:

- Our `higgsfield-recipe-seedance.md` uses times in beats ("0 to 4 s,
  4 to 9 s"). The repository says the model does not obey seconds in
  text. Our film anatomy file already says timestamps cannot place a
  beat, so this is a tension inside our own pack as well.
- Our Kling recipe lists "a tripod shot to stop drift"; the repository
  says "tripod" draws one in Seedance. Different models; keep per-model.

## What is wrong or unproven

- The author's own list: 4 of 137 answers UNPROVEN, 47 proven in part.
  Four unproven claims are in `known-limits.md` (for example: it beats a
  first and last frame route; a true 4K of an existing take works; a
  camera script naming a crane or gimbal is safe).
- Almost every number is "measured on the author's runs, not included":
  we cannot re-check them. Costs and the 30.00 s refusal come from an
  earlier host; the host the repository now recommends differs, and the
  author says so.
- It is one family of tests (a grey set, one maker's face, one model)
  by an interested party; the host sells the model it tests.
- Heavy to use: a three.js and Remotion build, ffmpeg and a headless
  browser, a 440 MB clone. The method is separable from the engine; the
  engine is not what we need.
- It does not suit our work as written: pills suit a person walking
  through a place, less a product on a plinth or a UAE storefront. Faces
  and brand marks in examples are not ours to use.
- Several wording rules cite "third-party guides" the repo does not
  include. We have not read those and so treat them as unverified.

## Verdict

Adapt. Ideas only; no code. Where each goes, if the lead agrees (no
edit is made here):

1. A short playbook "camera from a blockout" in
   `skills/generation-specialist/playbooks/`: when a client film needs
   an exact camera
   path or cuts that must land, build any grey layout (a 3D tool, a
   greybox, even a screen capture of a map walk-through), mark people
   with a flat labelled stand-in, send it as a reference video, and write
   the role, label and rebuild lines. Test on one route before it is
   promised to a client.
2. `frameworks/higgsfield-recipe-seedance.md`: add the exact-words
   dialogue block and the start, direction, arrival form for a move.
3. `frameworks/fault-causes-film.md` (or the film lint list): add the
   statue words, gear named in a ban line, and "tripod" for Seedance,
   each marked "from a third party, test once" until we hold our own run.
4. `playbooks/settings-and-cost.md`: only after our own price source
   confirms it, say that reference video bills reference plus output
   seconds.

None of these needs a send or a spend to write; each needs one Higgsfield
test to be marked as verified.
