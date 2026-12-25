# Spot kits for UAE ad scenes

Verified: 2026-12-21

Read when a shot of a café, clinic, property, shop, app or gym has
events that should be heard, and the generated shot came out silent
or with a generic sound. A kit is a short list of events for one kind
of scene, with layers, prompt wording and the trap. It extends
[effects vocabulary](effects-vocabulary.md). Lines carry ids
(`KIT1`). Examples are UAE businesses only. [judgment]

## How to use a kit

- KIT1. Spot the shot first: write each visible event with its frame
  (the first frame of contact). A sound with no visible event is
  extra; a visible event with no sound is a hole in the shot.
- KIT2. Two layers per event: the close contact (dry, 0.2 to 1.5 s)
  and the room (a bed under the whole shot). Three layers only for
  the hero event.
- KIT3. Ask for each event alone, dry, with the material named. The
  room is one bed per location, made once and reused across shots.
- KIT4. The shot's native sound (when the model made it) is a guide
  track: keep it only for room feel, never for speech or music.
  Replace anything on the shot that names a word, a song or a crowd.
- KIT5. Level: spot events 6 to 10 dB under the voice, beds 20 to 30
  dB under it (levels file). A close event in a silent shot may sit
  louder: it is the voice of the picture.

## Café and bakery (Dubai, Sharjah, Abu Dhabi)

- KIT6. Events: milk poured into a cup; spoon on a saucer; espresso
  extraction; a cup set on marble; cardamom or sugar sprinkled; a
  dough or pastry tear; a till drawer.
- KIT7. Bed: a low room with distant cups and a soft air-conditioning
  hush. No music or speech in the bed, or it fights the real music.
- KIT8. Prompt wording: "ceramic cup set down on a marble counter,
  close, dry, one tap" and "steamed milk poured into an espresso, close,
  dry". One sound per request.
- KIT9. Trap: a long steam hiss runs under the voice. Trim it to the
  event; fade the tail over 6 frames.

## Clinic and dental (health: restrained)

- KIT10. Events: a door softly closing; a pen on paper; a soft
  keyboard tap at reception; a warm welcome chime only if the client
  has one. No drill, no suction, no clinical beep in a patient-facing
  piece.
- KIT11. Bed: a quiet, clean room tone with a faint air hush. The
  absence of noise is the message.
- KIT12. Trap: a heartbeat or a monitor beep reads as alarm and
  implies a medical outcome. Do not use them. A before and after gets
  no riser and no reveal sting (SFX25).

## Real estate and interiors (villa, apartment, showroom)

- KIT13. Events: a key in a lock and a door opening; a footstep on
  marble or on wood (two steps, not a walk); a glass door sliding; a
  curtain drawn; a lift chime for a tower.
- KIT14. Bed: a large quiet space with a faint hush and a distant
  exterior (a soft breeze for a villa terrace, a city hum for a
  marina view). Make the room size match the shot: a big room has a
  longer tail.
- KIT15. Trap: footsteps that do not match the surface seen (marble
  heard, carpet shown). Name the floor in the prompt: "heels on
  polished marble, two steps, dry".

## Retail and jewellery (mall, boutique, souq-style stall)

- KIT16. Events: a bag handle rustle; a tissue paper fold; a box lid
  closing with a soft cushion; a clasp click; a gold chain pouring
  into a palm (soft, light, bright); a till beep; a price tag turn.
- KIT17. Bed: a soft shopping hall hush, with no recognisable song.
  A mall's music is not ours to use. [judgment]
- KIT18. Prompt wording: "a fine gold chain poured into a palm, close,
  dry, light" and "a hinged velvet box closing softly, close, dry".
- KIT19. Trap: a bright metal sound repeated for every product makes
  the piece sound cheap. Vary pitch by object; cap at 3 per piece.

## App and software

- KIT20. Events: a tap; a toggle; a swipe; a success chime; a
  notification; a typing burst. The engine's tick, pop and click
  cover these, frame-exact and free.
- KIT21. Keep every interface sound in one pitch family and one
  brightness; a mixed set sounds like a mistake.
- KIT22. Trap: a chime on every screen. One success sound per piece,
  on the real success state. Wherever an app piece shows a payment or
  a booking, the success sound must follow the state change on the
  frame, not lead it.

## Gym and fitness

- KIT23. Events: a plate set down; a bar rack; a breath; a towel
  snap; a treadmill belt hum. Keep breath light: heavy breath reads
  as distress.
- KIT24. Bed: a large hall with distant machines. Music is the real
  bed; effects are accents under it.

## Car and showroom

- KIT25. Events: a door close with a deep thud; an engine start and a
  gentle idle; indicator click; leather seat creak. Use the one that
  the picture shows. Never show or imply speed beyond the road.
- KIT26. Trap: a loud engine under a voice-over. Duck the engine to
  the voice; it is a bed, not the line.

## Choosing

- Kit first, then prompts: list events from the shot list, pick the
  kit, write one prompt per event, one bed per place.
- A native sound that is clean and matches the picture may stay; a
  native sound that carries a voice, a song or a crowd is replaced.

## Failure modes

- A sound for something not in the frame: cut it.
- A bed with a voice in it: the generated beds smuggle crowd
  murmur. Ask "no voices, no music" and have the listening tool check the first
  3 s.
- Close sound with a far picture: a close tap on a wide shot. Pick
  the sound distance to match the shot size.
- A prayer-time or religious sound used as colour: not ours to use
  as a prop; leave it out unless the client's piece is about it.

Source: own synthesis of practice. Sound levels from the levels file;
sync from the beat grid and effects-to-picture files.
