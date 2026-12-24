# Playbook: cut to voice and music

Verified: 2026-12-14

## Trigger

A film has a generated voice asset, a music asset, or both. Both are
accepted before you cut. Mixing, loudness and sound design are the
`sound-designer`'s; you give it the grid and the timing and take its
pass back in.

## Inputs

The voice asset and its phrase table; the music asset with its tempo
and phase from `edit_look` with `beats` [S19]; the `copy-deliverable`
(the approved words); the `sound-designer`'s notes on voice.

## Steps

1. Phrase table: from the voice's silence gaps of 0.2 s or more mark
   each phrase start and end in frames. Check the words against the
   approved copy as strings; a word different from the copy is a fault
   the `copywriter` rules on. Done when each phrase has a copy line.
2. Cut to the voice: each phrase meets its picture. A phrase's first word
   lands on a shot's first 6 frames, or on the shot after a cut, not
   mid-shot, unless the picture is moving to it. Done when each phrase
   has a shot.
3. J-cut and L-cut under the voice: the picture changes while the voice
   continues, 6 to 12 frames before or after the phrase. Done when no
   cut falls inside a word.
4. Grid: take the music's beats. Move cuts to the nearest beat within
   2 frames; a larger move breaks the voice. A cut off the beat
   by more than 2 frames stays where speech puts it. Done when each cut is
   "on beat" or "on speech", and says which.
5. Places for sound: mark a drop (the music silent for 4 to 8 frames
   before the turn), a rise into the end and each hit that wants an
   effect (a join, a pour, a click); give them to the sound designer as a
   list of frames. Done when the list is in the `rough-cut`'s
   `rhythm`.
6. Length: music ends on the film's end frame with a tail; the editor
   does not cut music, the sound designer does; but the end frame is
   yours.
7. Arabic voice: cut after the end of a phrase; keep 2 frames after the
   last word so the last sound is not clipped; never cut inside a
   code-switched phrase (an Arabic sentence with an English brand name).
   Arabic speech runs about 10 to 15 per cent fewer words than English
   at the same comfort. [judgment]
8. Silence is a choice: a 6 to 12 frame silence before the payoff. A
   speech that fills every second tires; leave 12 frames of picture with
   no word at least twice in a 22-second film. [judgment]

## Decision points

- Voice and music disagree on the beat: voice wins; music shifts in
  the sound pass.
- No voice (music only): cut to the beat first, with two or three
  holds off the beat for variety.
- A generated voice with a flat read: it cannot be fixed by cutting;
  tell the Director and the `sound-designer` for a new take.
- A film with a person speaking to camera from a model: lip sync is
  judged by `viewer-av`; do not claim it passes.

## Quality gate

The phrase table is complete; every cut is classified; the
sound list is written; no cut falls inside a word.

## Output

The fields `rhythm` and `shots` of the `rough-cut`; the timing sheet that
the sound pass takes.

## Failure modes

- Cutting to music while speech suffers.
- Speeding the picture after the voice is placed.
- A voice that does not breathe: ask the sound pass for breath and room.
- Rights: music with no licence record stays out of the timeline. A
  sound trending in a platform's app is not a licence for a business
  film: TikTok points advertisers to its Commercial Music Library [S2].
  Ask the `sound-designer` for a licensed track; no generated music goes
  into a client piece until the plan that covers agency use is in place. A
  sound played in the background of client footage is a track too.

## Effort

45 minutes for a film with a voice and a track.

## Choosing

- **Voice leads** fits a film with speech; the beat nudges within two
  frames and the music shifts in the sound pass. **Beat leads** fits a
  film with music only, with two or three holds off the beat.
- **Ask for a new voice take** fits a flat read; cutting cannot fix it.
  **Recut around the voice** fits a read that is right and a picture
  that is late.
- **Cut to a scratch voice** fits a film where the final voice is not
  ready and the script is locked; it does not fit a script still in
  change (see [voice hand-over](../frameworks/voice-handover-elevenlabs.md)
  for per-line files).
- **Lip sync** is judged by `viewer-av` and never claimed by the editor.
- **Cut away from the mouth** fits an off-screen voice over a face; a face
  that must speak gets a shot made by Muse Video 2 or Happy Wan with the
  recorded voice. No lip-sync tool moves a mouth on a finished clip.
