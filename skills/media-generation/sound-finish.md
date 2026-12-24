# Sound is half the piece

Verified: 2026-12-14

A top-five film is heard as much as seen. A piece with a music bed
alone is unfinished and is not accepted as a finished film: its
sound lacks finish (route-decision.md). Mixing, EQ, ducking and
loudness are editing's (the video-editing material in
[video-production](../video-production/SKILL.md)); what the generating
agent contributes is the right sound material, requested per
sound-and-music.md and voice.md.

## What a finished piece carries

For every piece, name each layer on the sheet or write why it is
absent:

1. Music with a licence. Cleared for the account type and the use:
   the music file of the video-production pack decides. ElevenLabs
   describes its music as cleared for nearly all commercial uses on
   paid plans [S4][S17624]; for a company only on Scale or above, and
   film, TV and radio need enterprise terms. No client piece carries
   generated music until then. The host confirms the plan and records
   the licence with the file.
2. Designed effects for each action on screen: each visible action
   (a pour, a cup set down, a door, a footstep, a button) has a sound
   placed at its frame. Effects come from sound-effect requests
   (0.5 to 30 seconds [S3][S17623]), or from licensed library material in the
   edit. They are layered and placed in editing.
3. Room tone: a quiet bed of the place (a cafe's low murmur, an
   air-conditioned room, outdoor air) under the whole piece so cuts
   do not drop to silence. A looped ambience is one effect piece
   with `loop` [S3][S17623].
4. Voice where the idea needs it: a voice-over or spoken line from
   voice.md; with music and effects the voice stays clear
   (speech over music is measured, `docs/standards/quality-bar.md`).

A music bed alone is not enough: the agent writes "layers missing:
<list>" and holds the piece.

## By category

- Food and drink: the pour or stir, the cup meeting the saucer or
  table, steam or fizz, a cutlery touch, the room's low murmur; music
  warm and unhurried; voice only if the idea is spoken.
- Beauty: a soft cap click or a pump, a drop, a swatch spread, a quiet
  clean room tone, music light and airy; voice calm, little.
- Fashion: fabric movement and a step, a zip or a clasp, an ambient
  street or studio; music rhythmic, tied to the cut.
- Property: doors, footsteps on stone or timber, air and water,
  distant city; music spacious; voice measured, if used.
- Service: the tool or appliance sound at its action (a filter slid in,
  a vent humming), a clean room; music light; voice clear and
  reassuring.
- Restaurant: a plate set down, a pour, a grill, glasses, a low crowd
  that is room tone and not voices; music matching the venue.
All of this is craft practice [judgment].

## Requests and counting

- Each distinct effect and the music track are pieces with their own
  steps, so the plan counts them before the first call
  (attempt-budget.md). A finished 15-second film with one music bed,
  six effects and a room tone is eight sound pieces: if that passes
  the plan's estimate, use licensed library effects in the edit and
  generate only what the library lacks. Write the choice on the sheet.
- Sound effects: describe action, setting, atmosphere; one hit and
  repeat it in the edit; length of the action plus a short tail
  (sound-and-music.md).
- Music: one route, instrumental under speech, set `force_instrumental`
  (sound-and-music.md).
- Native sound in a generated clip is off when the piece has its own
  sound design (video-from-image.md).

## Judging sound from the inputs

Inputs: measured true peak and clipping, loudness (set in the edit),
duration, silence at the ends, the transcript, and the viewer's report
(judging.md). From the layers on the sheet the agent can check that
each visible action has a sound planned at its frame; whether the
effects feel real, sit at the right frames and fit the music is for
the viewer if sure, otherwise a measured check. A piece whose layers are not
all present is held.

## Failure modes

- A music bed alone.
- Silence between cuts: no room tone.
- Effects that do not match the action's timing.
- Music with no licence record.
- Generated clip sound left on under a voice-over.

## Choosing

- Count the layers first (music, effects, room tone, voice), then count
  the pieces they make; when the count passes the plan's estimate,
  licensed library effects come first and only the gaps are generated.
- A food or beauty piece: effects at the action's frame and a quiet room
  tone matter more than music; a property piece: space and doors.
- A piece with a voice-over: the voice stays clear, so music is a sparse
  bed and generated clip sound is off.
- Music alone never finishes a piece; the agent holds it and names the
  missing layers rather than accepting.
- Never generate a long ambience for a short need: ask the slot's
  length plus a tail, and loop in the edit.
