# Camera and motion words

Verified: 2026-12-06

Use when writing a move, a speed and an ending into a film prompt. The
model reads shot language as a crew uses it; a word it knows and a result
you can check is worth more than a long description [S7][S8].

## Words the maker lists as supported [S7]

- Shot size: extreme wide, wide, medium, close-up, extreme close-up.
- Movement: push in, pull out, pan, lateral move, follow, orbit, dive,
  dolly out, tilt up, handheld shake.
- Position: low angle, overhead, first-person.
- Named techniques: one-take, dolly zoom, aerial, FPV, bullet time,
  handheld, bounce speed ramp.
- For a rare term (rack focus, whip-pan) keep the term and add what
  changes in the frame: what blurs, what sharpens, in which direction,
  how fast, and what the next composition is [S7].

## What to write, and why

1. One move per clip. A push-in, or an orbit, or a locked frame; two moves
   in 5 seconds is two attempts to fail [judgment].
2. Say how far and how fast: "a slow push-in from a medium shot to a tight
   close-up on the lid", "a ninety-degree orbit from front three-quarter to
   side profile" [S8]. Orbits of a full turn show the back of the product,
   which no reference holds; stop at 90 to 120 degrees [judgment].
3. Say what holds still. "The camera does not move; all motion is the
   steam" locks the frame and puts the motion where you want it [S8].
4. End on a state: "the cup ends centred, the label facing the camera".
   Each stage of a longer clip needs a visible end state [S7].
5. Slow, gentle, continuous beats fast and large: sprints, jumps, whips and
   splashes smear in every family tested in practice [judgment]. When the
   shot needs speed, make it in the edit (a cut on action, a speed ramp)
   and generate the calm beats.
6. A hold at the end, 0.5 to 1 second still, gives the editor a clean
   frame to cut on and an end card to land on [judgment].

## The 9:16 frame

- Subject in the middle 60 per cent of the width and clear of the top 14
  per cent and bottom 20 per cent, where the platform's interface sits
  (exact safe zones: `platform-specs`) [judgment].
- Prefer a vertical subject (a tall glass, a standing person, a doorway);
  a horizontal subject (a long table, a car side-on) loses presence in
  9:16: use a three-quarter or a low angle instead [judgment].
- Keep a clean area of the frame for words and say where it is in the
  prompt.

## Speed and duration

- One beat needs about 2 to 3 seconds to read on a phone; a clip with n
  beats is 2.5n seconds, rounded up to the model's minimum of 4 [judgment].
- 4 to 5 seconds for one clean beat (a product turn, a held hero moment,
  the fastest tier to iterate on); 8 for a small micro-narrative; 15 for
  a scene with a couple of connected beats [S8].
- Ask for the shortest length that serves; coherence falls with length
  [judgment]. Only a story with its own continuity needs 15 to 30 seconds,
  and then in stages with end states [S7].

## Performance words that obey

Give the cue, not the word: "her eyes drop to the cup, her breath slows,
a small smile" beats "she feels calm" [S7]. For a person speaking, see
[speech to camera](../playbooks/speech-to-camera.md).

## Table: word, effect, risk [judgment unless tagged]

- Locked-off: the safest frame for products and food; risk: static look,
  so give the subject one small motion.
- Push-in: draws to detail; risk: drift of the label's shape at the close.
- Pull-out: reveals the setting; risk: the model invents what is wider than
  the still, so describe the setting or choose a push-in.
- Orbit 90 degrees: shows a second face of a product; risk: the second
  face is invented unless a reference holds it.
- Handheld: creator feel; risk: faces and hands wobble, so use it for
  environments and objects, not for a close face.
- Tracking beside a walker: energy; risk: legs and feet break; keep to
  medium and long shots, slow walking.
- Dolly zoom: a hero beat for an object; risk: the background warps oddly
  with people, so use it on objects only [S8].
- Bounce speed ramp: say where it accelerates and where it rests [S7];
  prefer the edit.

## Choosing

Pick the camera word by what the shot must prove:

- A product reveal: a slow, named move (push-in, orbit), speed and
  end state written; the model reads crew words it knows.
- A place walk-through: a steady track at walking pace; avoid
  "dynamic", which the model reads as shake.
- A 9:16 frame: keep the subject in the central safe band; wide
  moves lose the subject at the edges.
- A performance: use only the performance words that obey (table);
  a vague "emotional" gives nothing to check.
- Near alternative: describe the feeling of the move. Right for
  nothing; a word the model knows and a result you can check beat a
  long description.

## Decision rule

One move per clip, one speed, one end state. If the brief needs two
moves, make two clips and cut ([cut cues](cut-cues-and-carry-over.md)).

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
