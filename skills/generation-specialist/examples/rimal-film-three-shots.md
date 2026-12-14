# Generation plan (`generation-plan`)

Fictional client and invented figures; the estimates below are made up for
the example, in USD micros, and stand for the host's own estimate calls.

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-03-02
- Author: `generation-specialist`
- Status: signed off
- Built from: `production-plan` v2 (signed off, 2027-03-01),
  `creative-brief` v1, `brand-guidelines` v1, `arabic-brand-sheet` v1
- Reviews: `quality-reviewer`: agree, 2027-03-03
- Sign-off: `creative-director`, 2027-03-03

## Assets

### Asset rr-still-1
- id: rr-still-1
- purpose: S1 start frame, the real Ramadan box on a stone counter at dusk
- kind: picture
- model: GPT Image 2.6, Sunburst, edit from the client's photograph
- why: a precise edit that keeps the box unchanged and builds the scene
  around it; Sunburst for faces, products and edits that stay close to
  the source [S24][S1]; host routing row for product stills, 2027-02-20
- promptData:
  - use: product photograph for a vertical advertisement
  - subject: the box in image 1, exactly as shown, lid closed
  - setting: pale stone counter, a brass dallah and two small cups behind,
    dates in a shallow bowl, evening window light from the left
  - framing: eye-level three-quarter, box centred in the lower half
  - clean: the top third plain warm cream wall, empty, no text
  - exclusions: no extra text, no logos, no watermark, no hands
  - change only: the scene; keep the box's shape, lid and label unchanged
- references: image 1: the client's box photograph (front), role: the box,
  use shape, colour, label; do not use its background
- settings: ratio 9:16; size 1K; quality medium; complexity low;
  background opaque; format PNG
- after: none
- estimate: 520000 (2 attempts of 260000, host estimate 2027-03-02)
- accept:
  - box shape, lid and label equal the client's photograph
  - top third empty and free of any text or mark
  - one dallah, two cups, one bowl; light from the left, one soft shadow
- attempts: 2

### Asset rr-s1
- id: rr-s1
- purpose: S1, a slow push-in on the box with steam from the cup
- kind: film-from-still
- model: Seedance 2.5, image to video
- why: the still is the first frame so the box cannot be re-drawn
  [S11]; Seedance for the first-frame and end-frame contract [S9];
  host row, 2027-02-20
- promptData:
  - shot: slow steady push-in from a medium shot to a close-up on the lid
  - keep: framing, box and wall unchanged
  - motion: thin steam rises from one cup; nothing else moves
  - light: dusk window light from the left, constant
  - audio: none asked; the field is off and the bed is laid later
  - exclusions: no subtitles, no on-screen text
- references: rr-still-1 as the first frame
- settings: duration 5; resolution 1080p; bitrate_mode high;
  generate_audio false (the music bed and voice are laid in the edit);
  ratio follows the still
- after: rr-still-1
- estimate: 1400000 (2 attempts of 700000, 2027-03-02)
- accept:
  - frame 0 equals rr-still-1; the label is unchanged at the last frame
  - the only movements are the push-in and the steam
  - ends held for at least 0.5 second, no text, no hands
- attempts: 2

### Asset rr-still-2
- id: rr-still-2
- purpose: S2 start frame, a woman at a window at dusk, seen from behind
- kind: picture
- model: Soul 2.0, text with one style reference
- why: a new photorealistic person from text, the one job the host's
  catalogue gives Soul 2.0 [S42]; invented person, recorded for
  compliance review; host row,
  2027-02-20
- promptData:
  - Create a vertical photograph of a woman seen from behind, standing at
    a tall window at dusk, holding a small finjan cup in both hands.
    She wears a plain closed black abaya and a plain black shayla. The
    room is a modern living room with a low table; the city lights are
    soft and out of focus. Soft side light, shallow depth of field,
    natural colour, editorial style. Her face is not visible.
- references: image 1: the style board, role: palette and light only; do
  not use its subjects
- settings: ratio 9:16; size 1.5k; style id none; Soul ID none
- after: none
- estimate: 340000 (2 attempts of 170000, 2027-03-02)
- accept:
  - one woman, seen from behind, no face visible; hands holding the cup
    in a relaxed grip or not visible
  - dress as written, plain, nothing unintended revealed
  - no text, no flag, no mosque, no skyline landmark
- attempts: 2

### Asset rr-s2
- id: rr-s2
- purpose: S2, she lifts the cup and the city lights breathe
- kind: film-from-still
- model: Seedance 2.5, image to video
- why: as rr-s1; the smallest motion on a figure from behind keeps the
  hands and the face out of the risk [S11][S7]
- promptData:
  - shot: locked camera, no movement
  - motion: she slowly lifts the cup a few centimetres and lowers it; the
    city lights flicker softly; one action only
  - audio: none asked; the field is off and the bed is laid later
  - exclusions: no subtitles, no text, no second person
- references: rr-still-2 as the first frame
- settings: duration 5; resolution 1080p; bitrate_mode high;
  generate_audio false
- after: rr-still-2
- estimate: 1400000 (2 attempts of 700000, 2027-03-02)
- accept:
  - frame 0 equals rr-still-2; the same woman and dress at the last frame
  - only the cup and the lights move; hands relaxed, no extra fingers
  - no face appears; no text; the ending holds
- attempts: 2

### Asset rr-still-3a
- id: rr-still-3a
- purpose: S3 first frame, the box closed on a majlis table
- kind: picture
- model: GPT Image 2.6, Sunburst, edit from the client's photograph
- why: as rr-still-1, different setting; both frames of S3 come from one
  edit family so they share a ratio and a look [S1]
- promptData:
  - use: product photograph, vertical advertisement
  - subject: the box in image 1, exactly as shown, lid closed
  - setting: low wooden table in a majlis, floor cushions at the edge,
    a dallah, a plate of dates, warm lamp light from the right
  - clean: the top third a plain warm wall, empty
  - exclusions: no text, no logos, no watermark, no people
- references: image 1: the box (front), as rr-still-1
- settings: ratio 9:16; size 1K; quality medium; complexity low; PNG
- after: none
- estimate: 520000 (2 attempts of 260000, 2027-03-02)
- accept:
  - the box equals the client's photograph, lid closed
  - one table, one dallah, one plate of dates; lamp light from the right
  - top third empty, no text
- attempts: 2

### Asset rr-still-3b
- id: rr-still-3b
- purpose: S3 last frame, the same table with the box open
- kind: picture
- model: GPT Image 2.6, Sunburst, edit of rr-still-3a
- why: a one-change edit of the accepted frame keeps the scene identical
  [S1]
- promptData:
  - change only: the lid is open and leaning back; three capsule packs
    and a small card (blank, no text) are visible inside
  - keep: the table, the lamp light, the dates, the framing and the wall
    exactly as in image 1
- references: image 1: rr-still-3a; role: the scene; image 2: the client's
  capsule pack photograph, role: the pack's look; do not use its background
- settings: ratio 9:16; size 1K; quality medium; complexity low; PNG
- after: rr-still-3a
- estimate: 520000 (2 attempts of 260000, 2027-03-02)
- accept:
  - everything except the lid and the contents equals rr-still-3a
  - pack colours and shapes equal the client's photograph; no lettering
  - the card is blank
- attempts: 2

### Asset rr-s3
- id: rr-s3
- purpose: S3, the lid opens on the table in one smooth beat
- kind: film-from-still
- model: Seedance 2.5, image to video with an end frame
- why: the last frame is fixed by rr-still-3b, so the ending state cannot
  drift [S11][S7]
- promptData:
  - the video begins from the first frame and reaches the last frame after
    one continuous action: the lid lifts and leans back; the camera is
    locked; nothing else moves
  - audio: none asked; the field is off and the bed is laid later
  - exclusions: no subtitles, no text, no hands
- references: rr-still-3a as the first frame; rr-still-3b as the last frame
  (same ratio)
- settings: duration 5; resolution 1080p; bitrate_mode high;
  generate_audio false
- after: rr-still-3a, rr-still-3b
- estimate: 1400000 (2 attempts of 700000, 2027-03-02)
- accept:
  - frame 0 equals rr-still-3a; the last frame equals rr-still-3b
  - one lid, one box, no duplicate; no hands enter the frame
  - the label and the pack colours stay true throughout
- attempts: 2

### Asset rr-voice-1
- id: rr-voice-1
- purpose: V1, the Arabic line over S3
- kind: voice
- model: ElevenLabs speech, Gulf register as the `arabic-brand-sheet` says
- why: voice stays with ElevenLabs; Arabic speech is made as its own
  asset (Route A) and accepted by its transcript
- promptData: the line from `copy-deliverable` v2, as written there; names
  and numbers as the brand sheet spells them
- references: the brand voice reference id from the `arabic-brand-sheet`
- settings: format as the host's list; stability and speed as the sound
  designer's voice note
- after: none
- estimate: 80000 (2 attempts of 40000, 2027-03-02)
- accept:
  - the transcript equals the line word for word
  - dialect and register as named; names read as the brand sheet says
  - no clipping; about 6 seconds with half a second of silence each end
- attempts: 2

### Asset rr-music-1
- id: rr-music-1
- purpose: M1, a warm instrumental bed, 15 seconds
- kind: music
- model: ElevenLabs music
- why: music stays with ElevenLabs; instrumental only; rights as the
  provider's terms say, checked by the sound designer
- promptData: a warm instrumental with oud and soft percussion, slow, no
  vocals, no words, 15 seconds, a gentle ending
- references: none
- settings: length 15 seconds; instrumental on; format as the host's list
- after: none
- estimate: 240000 (1 attempt)
- accept:
  - no vocals and no speech; tempo steady; no clipping
  - a clean ending within 0.5 second of 15 seconds
  - mood as brief: warm, not festive
- attempts: 1

## Risks
- rr-s1, rr-s3, box label drift in motion: trigger, the label differs from
  the photograph at the last frame; fall-back, composite the real box
  photograph over the clip (the `composite-pass` already planned for S1 and
  S3), cost 600000 in the compositor's time, outside this total.
- rr-still-2, the dress or the setting reads wrongly: trigger, a refusal on
  the dress row; fall-back, change the shot to hands and cup only at the
  window, no figure.
- rr-s2, the cup lifts with a distorted hand: trigger, hand row refused;
  fall-back, drop the lift; keep the lights and the stillness.

## Alternatives rejected

- rr-still-1, rr-still-3a, rr-still-3b: Chosen: GPT Image 2.6 edit
  because the box must stay unchanged.
  - Rejected 1: Soul 2.0. Why: it builds a new look and does not hold a
    supplied box. Tried: no.
  - Rejected 2: a composite of the box photograph on a generated plate.
    Why: light and shadow would need a bench day not in the schedule.
    Tried: no.
  - Reopen when: a bench day is booked.
- rr-s1, rr-s2, rr-s3: Chosen: Seedance 2.5 from a still because the
  still fixes the first frame.
  - Rejected 1: text to video. Why: the box would be drawn again each
    run. Tried: no.
  - Rejected 2: a still with a pan on the bench. Why: the brief asks
    for steam and a hand. Tried: no.
  - Reopen when: the brief drops the hand.
- rr-still-2: Chosen: Soul 2.0 because the person is new and from text.
  - Rejected 1: GPT Image 2.6. Why: it gave a stiffer figure from
    behind in the first test. Tried: yes (1 frame).
  - Rejected 2: a supplied photograph of a person. Why: none cleared
    for this use. Tried: no.
  - Reopen when: a consent id is on file.
- rr-voice-1, rr-music-1: Chosen: ElevenLabs because the voice and
  the music stay in one licence.
  - Rejected 1: a second voice host. Why: a second licence to read for
    no gain. Tried: no.
  - Rejected 2: library music. Why: the cue length and the film's cut
    would not match. Tried: no.
  - Reopen when: the client names a track.

## Total
- Total: 6420000, within the reserve of 9000000
- Over the reserve: Not applicable:

## Open items
| Item | Owner | Due |
|------|-------|-----|
| `compliance` reviews the invented woman | `creative-director` | 2027-03-03 |
| Capsule pack photographs, back and sides | `client` (Layla) | 2027-03-04 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `quality-reviewer` | accepts each attempt against its accept rows | - |
| `film-editor` | receives accepted clips and cuts to the voice | - |
| `creative-director` | signed 2027-03-03 | - |
