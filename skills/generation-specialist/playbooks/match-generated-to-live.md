# Playbook: match generated footage to live footage

Verified: 2026-12-10

## Trigger

A cut mixes real footage with a generated shot (B-roll, an establishing
view, an insert). The grade, grain, light and sound of the generated shot
must sit in the live cut. The cut is the Film Editor's, the grade the
Colourist's, the composite the Compositor's, the mix the Sound Designer's.
You make the generated shot ready to match, and brief and judge the rest.

## Inputs

The live footage's technical data from the host's analysis (frame rate,
resolution, codec, ratio), a still from the live scene, the light notes of
the shoot, the edit plan, the shot's `accept` rows.

## Choosing

- Match in the prompt: light by key side, hour and shadow length taken
  from the shoot note, with the live still as a style reference.
- Match in the edit: conform the frame rate (declared as a re-time),
  grain and grade by the Colourist.
- Change the shot: a slow push-in between handheld live shots reads as
  foreign.
Near alternative: matching by adjective ("warm, cinematic"); never, it
agrees with nothing in the live footage.

## Steps

1. Read the live footage's numbers first: frame rate (24, 25, 30 fps),
   resolution, ratio, shutter feel, lens. Done when they are written in
   the shot row. Generated clips come out at the model's own rate; the
   editor conforms them, and that is a re-time you declare, not hide
   [judgment].
2. Match the light by direction and time of day, not by adjective: put in
   the prompt "key from camera left, late afternoon, low sun" taken from
   the shoot note, and the live still as a style reference where the model
   takes one [S31]. Done when the live still and the shot agree on key
   side and shadow length.
3. Match the camera: lens length feel and height, the same move speed as
   neighbouring live shots (see
   [camera words](../frameworks/camera-and-motion-words.md)).
   A generated slow push-in between handheld shots reads as foreign;
   change the shot, or ask the editor to place it where the cut already
   settles [judgment].
4. Grade is left neutral: ask for natural contrast and no stylised look
   so the Colourist can bring it to the live grade; never bake a look in
   the prompt that the live footage lacks [judgment]. Note that the host
   lists a deflicker tool for shimmer, to be used before the grade [S31].
5. Grain and sharpness: a generated clip is cleaner than camera footage.
   Do not add noise in the prompt; ask the editor or Colourist to add
   matched grain after the upscale, and to soften an over-sharp clip. Done
   when the brief says "no grain added; match in finishing".
6. Sound: generate with audio off when a bed or live sound is laid; a
   generated ambience under a live scene breaks the room [judgment]. The
   Sound Designer adds room tone matched to the live take.
7. Place it where it can fail safely: cutaways, inserts, and wide
   establishing shots, never a hero close-up of a person who is on camera
   elsewhere in the same cut (the face would have to match a real person;
   see [people and consent](people-and-consent.md)).
8. Run the faults check on the clip alone, then on the clip in the cut at
   full size: the viewer report plus a blind `viewer-frames` look. Done when a
   blind viewer who has not read the plan cannot say which shot is
   generated, or the shot is relabelled and replaced.
9. Disclosure: the piece still carries its AI line if any generated shot
   is realistic; record which shots (`compliance`, `ai-generated-
   content.md`).

## Decision points

- Live and generated differ in frame rate: the editor decides between
  frame blending, re-time or choosing another model's rate; you say which
  rate the model offers [S31].
- The match fails twice: stop generating; ask the producer for a stock or
  re-shot insert ([stall plan](stall-plan-no-photographs.md)).

## Quality gate

Rate, light side and sound plan written for the shot; no baked look; a
person has looked at it inside the cut.

## Worked example: Daleel Home Care, 20-second ad

Live: a technician at a villa door, shot at 25 fps, key from the right.
Generated: a 4-second establishing view of the villa at golden hour.
Brief: Seedance 2.5 image to video from an accepted still, key from the
right, low sun, slow push-in matched to the live pace, audio off, 25 fps
noted; the editor conforms; the Colourist brings it to the grade. Accept
rows: key side agrees with the live door shot; no haze invented over the
roofline; no readable sign or number plate.

## Failure modes

- Baking a cinematic grade into a clip that sits among flat live shots.
- A generated face that nearly matches a real person on the same call.
- Leaving generated ambience under live dialogue.
- Hiding a re-time instead of declaring it.

## Effort

Twenty minutes a shot, plus the editor's time.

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
