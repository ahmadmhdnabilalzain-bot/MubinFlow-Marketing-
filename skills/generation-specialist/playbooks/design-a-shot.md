# Playbook: design a shot that succeeds the first time

Verified: 2026-12-06

## Trigger

Any shot or picture in a `production-plan`, before its prompt is written.
The aim is a first attempt right in about nine cases of ten: that is won in
the design of the shot, not in the wording [judgment].

## Inputs

The shot row, the creative brief, the [prompt
method](../frameworks/prompt-method.md) (its shot spec is the design),
the [fault
catalogue](../frameworks/fault-catalogue.md), the recipes for the subject
([food and interiors](../frameworks/recipes-food-and-interiors.md);
[cars, fashion](../frameworks/recipes-cars-fashion.md)).

## Steps

1. Write the shot in one line: subject, action, place, camera, length. Done
   when it has one subject and one action.
2. Run the risk screen. Score each yes as a point:
   - hands doing something fine (pouring, typing, tying, counting);
   - a face close enough to read, or more than one face;
   - more than three people;
   - fast action (running, jumping, splashing, a whip pan);
   - words, a label, a sign or a screen that must read;
   - an exact count ("four cups");
   - a real landmark, a named place or a product whose shape must be exact;
   - a long take (more than 8 seconds of one beat);
   - an exact brand colour that must match.
   Done when the points are summed.
3. Act on the sum.
   - 0 or 1: write it as it is.
   - 2: redesign the worst element out (move the hands out of frame, show
     the back of the heads, make the crowd a silhouette).
   - 3 or more: change the shot. Split it into two assets, composite the
     real part, or choose a route that carries it (a cut in the edit
     instead of a fast action).
   This is the rule behind "when to change the shot instead of trying
   again": a shot that scores 3 fails often and no wording cures it
   [judgment].
4. Choose the frame that hides the weak part: a close-up of the cup and the
   steam (the hand is out of frame), the back of the head at a window, the
   hands in a medium shot at rest, the product on a surface, a person
   walking away [judgment].
5. Put motion where the model is good: slow camera, steam, light, cloth,
   water in a slow short close shot, a single slow turn; put speed in the
   edit [S7][judgment].
6. Give the shot a safe ending: a still, held frame, so the editor can cut
   cleanly.
7. Write the shot's accept rows next to the design, so the check is the
   design's own promise (see [accept rows](../frameworks/accept-rows.md)).

## Choosing

By the risk sum: 0 or 1, write it as it is; 2, redesign the worst
element out; 3 or more, split the shot, composite the real part, or
route to something that carries it. Near alternative: write a longer
prompt for a shot of 3 or more; it fails often and no wording cures it.

## Decision points

- The brief insists on the high-risk shot (a pour in hands, a handshake):
  make it as a stills sequence, or film it for real and generate the rest;
  say so to the Creative Director with the points scored, not an opinion.
- A shot of 3 points that the client loved in a rival's piece: the rival
  paid for retakes or filmed it. Do not copy it by prompt.
- A shot with 2 points where the points are separate (a face far away and a
  fine label): both are manageable; compose it so they never share a frame.

## Quality gate

Every shot has a risk score, an action on it, and one subject with one
action. No shot of 3 or more points goes to the plan unchanged.

## Output

The shot lines and `risks` of the `generation-plan`.

## Failure modes

- Designing from the brief's mood, not from what the model holds.
- Rescuing a 3-point shot with a long prompt.
- Counting the faults of the average model, not of the one chosen: check
  the model's own guide for what it says it cannot do [S7].

## Effort

Five minutes a shot.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
