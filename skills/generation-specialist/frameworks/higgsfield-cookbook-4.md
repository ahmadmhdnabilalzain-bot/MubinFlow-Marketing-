# Higgsfield cookbook, part 4: faults, retries, cost and checks

Verified: 2026-12-10, from repository files, not the live catalogue

Use when a take lands wrong, a job errors, or you set the attempt budget.
Part of the [cookbook](higgsfield-cookbook.md). Our own list of faults is
the [fault catalogue](fault-catalogue.md); this part adds the named
failures and counters the repositories record, mostly for Seedance. Read a
counter as a prompt-side fix to try, not a guarantee [S83].

## Named film faults, symptom then fix

1. **Choppy playback (repeated frames).** The effective frame rate falls
   under load. Fix: say the rate and "no frame repeated" in the prompt
   body; a hero shot that still drifts is regenerated; a clip used as
   B-roll can be de-duplicated in the edit [S83].
2. **One bad frame in a good clip.** Every frame is its own sample. Fix:
   step through each take frame by frame before accepting [S83].
3. **A failed take with two good seconds.** Mark in and out points and
   bank the usable part as connective footage before discarding [S83].
4. **A false moderation flag.** Body-anatomy detail, costume words and
   sensual adjectives trip the classifier. Fix: generalise ("shoulders",
   "fitted dress"), use neutral adjectives, never resend unchanged
   ([after a refusal](../playbooks/after-a-refusal.md)) [S83].
5. **The model invents a thing the keyframe lacks.** Fix: say it is absent
   from the picture and appears in this shot, and from where [S83].
6. **A neighbour moves with the thing you moved.** Fix: name what stays
   put ("the magnet stays on the fridge") [S83].
7. **The action runs there and back.** A short action ends early and the
   rest of the clip plays it in reverse. Fix: chain two or three actions
   on one vector, name a camera move's endpoint, or make the return a
   second shot [S83].
8. **Invented mumble around a short line.** Fix: fill the window with
   about eight words or shorten the clip; say the mouth state of every
   face in frame [S83].
9. **The cut lands before the result.** Fix: name the finished state as a
   visible fact, or open the next shot on the result [S83].
10. **Hands mime a manipulation; the object does not change.** Fix: write
    the cause in order: starting structure, what holds it steady, where
    the force goes, what the material visibly does, the finished state
    [S83].
11. **A hand with no body, or a headcount that changes.** Fix: lock the
    headcount and left-to-right order, give each hand an owner, keep
    hand action to two people a shot; a detail, two faces and the group
    are three shots [S83].
12. **Stacked camera moves.** Fix: one dominant move; a compound move as
    timed phases [S83].
13. **The door, the hallway, the couch go the wrong way.** Fix: write a
    spatial block first: where the camera sits, what lies between,
    the direction of travel [S83].
14. **Walking glides, or the same foot steps twice.** Fix: state the cycle
    as physics ("heel first, strict left-right, one foot on the ground");
    two walkers need a lock ("shoulder to shoulder, same head size"); an
    entrance needs a duration and a named opening [S83]. Walking is the
    hardest simple shot: design it out where you can
    ([design a shot](../playbooks/design-a-shot.md)).
15. **A fight made of separate clips looks like slides.** Fix: chain the
    last frame to the next first frame with the move crossing the cut; one
    take for the key combination; ban slow motion by name; vector every
    move ("he lands face toward her"); cut to feet and hands [S83].

Other fixes by symptom:
- Face drifts: one reference, no contradicting text, do not re-describe
  the face on image to video; delete appearance text on a start-frame
  shot [S83].
- Camera ignored: use the preset's name on its own line; do not describe
  the move in prose [S83].
- Prompt ignored: too long or contradictory; cut, lead with subject, then
  action, camera and style [S83].
- Blurry: over-specified. Chaotic camera: more than one move. Wrong
  character: text contradicts the reference; delete the contradicting text
  first [S83].
- Static image to video: add motion verbs and a camera move [S83].
- Motion transfer fails: check the reference clip, the character image and
  the orientation and scene-source settings before the prompt [S83].

## Job and error handling

- Status values: queued, in progress, completed, failed, nsfw, cancelled
  [S82]. A queued request can be cancelled; one in progress cannot [S82].
- Retried by a safe client: 408, 429, 500, 502, 503, 504, with growing
  waits [S82]. A submit that creates a paid job is not retried blindly;
  use an idempotency key [S86][S82].
- HTTP 402 means no credit; 403 with "balance" in the message is the same
  [S82][S86]; 409 means the request still runs; 423 or 503 means the
  model is paused: wait [S86]. A bot challenge in an HTML body is not an
  auth failure: wait 30 seconds and retry [S80].
- Validation: "missing params" asks for the missing field; "invalid values"
  lists the allowed set; "unknown params" means the model does not take
  that field; read `model get` [S80].
- Job timeout: the default wait is 10 minutes; raise it, or rejoin by id;
  a timeout means the outcome is unknown, so check the job before any
  resubmit [S80][S83].
- Keep every job id and the full receipt of what was sent; retrieve a
  pending job before submitting a duplicate [S81].
- Outputs are kept for a limited time (at least seven days is reported on
  one provider; our adapter asks for one hour); download what you keep
  [S86]. A finished job's inputs and outputs can be deleted by request;
  billing records stay [S86].
- Notify by webhook where the model allows: a signed post with a message
  id, a timestamp and a signature; deliveries can repeat, so dedupe by
  message id; failures retry for up to two hours [S86].

## Retries: the ladder

Earliest rule that fires wins; later numbers are ceilings, not targets
[S83][judgment]:

1. Two re-rolls of one unchanged prompt with the same flaw: stop; change
   one thing (our rule is stricter: never the same prompt again;
   [audit first attempts](../playbooks/audit-first-attempt.md)).
2. A second failure is evidence the shot is over-packed: shorten it or
   split it into two prompts before any third try.
3. Switch the model for that shot only.
4. After three paid attempts with no declared budget, stop and give the
   Director named options: accept the best take, re-scope, defer, or ship
   with a marked gap. Never leave the gap silent [S83].
5. A declared budget: at half of it with no progress, change strategy; at
   ten to fifteen single-line changes, simplify the shot [S83][S87].
- Change exactly one thing between takes so cause stays readable [S83].
- Log each take: shot, prompt version, what changed, result, verdict.
  Raw outputs go in one folder; only accepted takes go to the edit
  [S87].
- Do not use "65 to 100 tries per kept shot" as a licence to spend: it
  describes a finished feature's funnel, not a target [S83].

## Take verdicts

After each take choose one: keep, fix in post, edit (use the edit lane),
re-roll, or rewrite the prompt. Two takes with the same flaw means
rewrite; different flaws each time means chance, so make a small batch and
choose [S83][judgment].

## Cost and acceptance anchors

- Price before you submit, every time: `generate cost <model> ...`; for a
  workflow `generate cost workflow <name> ...`; our adapter reads the
  host's estimate before each paid call [S80][S86].
- The vendor's own long production reported acceptance near one in 100
  for pictures and one in 65 for film; plan a funnel, not a first-try hit
  [S83]. Our plan's aim is nine in ten on first attempt because the shot
  is designed not to fail ([audit](../playbooks/audit-first-attempt.md)).
- Credits per item are in the vendor's pages and move; none is recorded
  here. No cheaper tier on client work (4db); the default [S80].
- Marketing Studio's cost: confirm with an estimate; sum real spend from
  the transaction list after a run [S83].

## Pre-flight checklist (before any paid job)

1. The model id exists in the live list; its schema was read today.
2. Every media role is one the model accepts; counts are within caps.
3. The mode matches the job (`t2v` takes no media; edit ignores duration).
4. Ratio, length and resolution are in the allowed set.
5. No words, logo or Arabic text asked of a model; refs are cleared.
6. The estimate is read and is inside the signed plan.
7. A person with consent on file for any real face or voice.
8. Accept rows are written, three or more, checkable by eye and ear.
Then the [generation plan](../templates/generation-plan.md) stands.

## Checks for a delivered take

- Step through frame by frame; look at hands, teeth, edges and text that
  should not exist [S83][S87].
- Compare start and end frames with the references; a character is
  accepted only when it matches in ten of ten tries on static tests, as
  one film pipeline requires before it locks an asset [S87].
- Listen to the audio alone: speech, filler, music level [S83].
- For a sequence, look at both sides of each cut: size, eye line, axis,
  light [S87].

## Choosing

Pick the response by what the take or the job did:

- A take with a named fault: the symptom-then-fix list; apply one
  fix per attempt.
- A job error: the error handling section; never retry a paid job on
  your own (`playbooks/confirm-before-paid.md`).
- A budget question: the retry ladder and cost anchors; set the
  attempt count before the first attempt.
- A delivered take: the checks list; mark a verdict.
- Near alternative: keep rerolling. The ladder exists to stop it.

## Decision rule

Set the attempt budget in the plan. When it is spent, change the shot
or the route and stop; do not ask for more spend on the same prompt.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
- Inputs: a presigned upload URL lasts one hour; allowed types are JPEG, PNG,
  WebP, GIF, WAV and MP4, and the type must match the one the URL was made
  for; never send the API key to the storage URL. The Authorization header
  carries the key id and secret; the old hf-api-key headers still work
  [S16404].
