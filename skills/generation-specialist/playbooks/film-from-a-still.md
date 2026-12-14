# Playbook: film from a still

Verified: 2026-12-06

## Trigger

An asset of kind `film-from-still`. The plan names the accepted still in
`after`; without it the asset is not made (production rule: still before
motion).

## Inputs

The accepted still (its public address from the host), the shot's row in
the `production-plan`, `video-brief`, the film editor's note on cut points
where there is one. Prompt structure: [film prompt
anatomy](../frameworks/film-prompt-anatomy.md); words:
[camera and motion words](../frameworks/camera-and-motion-words.md).

## Steps

1. Open the accepted still and list what is in it: subject, props, light,
   background, anything that could move (hair, cloth, steam, water, leaves).
   Done when the list is written; the prompt moves only what is on it.
2. Choose the one movement: the camera's or the subject's, never two
   unrelated ones. Done when the shot is one sentence: "slow push-in on the
   tin, steam rising from the cup, nothing else moves".
3. Decide the ending. If the final frame matters (an end card, a product
   hero, a match cut to the next shot), make a second still at the same
   aspect ratio and pass it as `end_image_url` on the API (on the host
   the field is `end_image`, in `omni_reference` only); both stills
   share one ratio or the last frame stretches [S7][S11]. Done when
   the ending is either fixed by a still or named as a state.
4. Write the prompt: keep the framing and the product unchanged, the move,
   what moves, the audio, the exclusions (no subtitles, no text, no new
   objects) [S7][S8]. The prompt is optional on this endpoint [S11], but an
   empty prompt leaves the movement to the model; write one.
5. Set the fields: duration for the beats (2 to 3 seconds each, at least 4),
   resolution for the destination, bitrate mode, audio on or off [S11].
   Done when each costly field is set ([settings and
   cost](settings-and-cost.md)).
6. No draft route and no Flash on client work (`LEDGER.md` 4db). Fix the
   motion in the prompt and the still, render once at the delivery tier,
   and if it fails read the
   [fault catalogue](../frameworks/fault-catalogue.md) before a second
   attempt. Every render counts.
7. Write accept rows: the first frame equals the still; the product's shape
   and label unchanged at the last frame; only the named things move; the
   ending state reached; sound as asked (see [accept
   rows](../frameworks/accept-rows.md)). Done when each row is checkable on
   the frames and the sound.

## Choosing

- One still, one move: the default; the prompt moves only what the
  still's list holds.
- Still plus end still (`end_image_url`): where the last frame matters
  (an end card, a match cut); both stills share one ratio.
- Film from words: only where no still can exist (see [film from
  words](film-from-words.md)).
- Near alternative: a composite of a real photograph with a generated
  plate; right when a label must read at the last frame.

## Decision points

- The still has a face or hands in motion: reduce to the smallest motion
  (a blink, a breath, a slow turn of the head); hands that need to act get
  their own shot, made small, or are cut in the edit [judgment].
- The still has text in it (a label): the movement must not cross it;
  prefer a locked frame, or composite the label after [S7].
- The subject must travel far (a car driving): this is film from words or
  reference, not a still with motion; the image may be one frame of it
  [judgment].
- The still is not 9:16: do not crop in the prompt; remake the still at the
  right ratio, since the film's framing follows the picture [S11].

## Quality gate

Still accepted; ending fixed or named; one movement; costly fields set;
three accept rows; attempts 1 or 2 with the reason.

## Output

The asset row: `kind: film-from-still`, `after: [still id]`, `model`
Seedance 2.5 image to video, `promptData`, `references` (the stills),
`settings`, `estimate`, `accept`, `attempts`.

## Failure modes

- The model invents what the still does not show (the back of the tin, a
  second hand): ask only for movements the picture supports.
- The product slides: a locked camera with a moving background is a common
  cause; say what stays unchanged and name the product's position.
- A "cinematic" request in the prompt that adds shake, flares and cuts: say
  what camera, not the genre.
- A clip too long for its beats: a 15-second clip of one beat shows drift
  in the last seconds; cut the duration, never pad it [judgment].
- Two stills of different ratio: the last frame stretches [S7].

## Effort

Twenty minutes an asset, plus the still's time.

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
