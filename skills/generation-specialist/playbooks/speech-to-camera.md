# Playbook: speech to camera

Verified: 2026-12-06

## Trigger

A person speaks on screen: a founder-style piece, a presenter, a testimony
read by an invented person, an explainer. This is the job that fails most
often at first attempt, because the model must make a face, a mouth, a
voice and the exact words agree [judgment].

## Inputs

The script from `copy-deliverable` (final, per language), the
`arabic-brand-sheet` for Arabic, the voice decision of `sound-designer`
where one exists, consent on file for any real face or voice, the
`production-plan` row. Voice craft for Arabic and English:
`voice-arabic` in [media-generation](../../media-generation/SKILL.md).

## Steps

1. Decide who speaks. A real person (the client's founder, an employee)
   speaks only with consent on file, and then their own recording is better
   than any generated mouth: ask for the recording; generation is for a
   person who does not exist, or an extension of a short recording the
   person agreed to [judgment]. Done when the speaker is real with consent,
   invented, or not on screen (voice-over over other shots).
2. Prefer the safer shape: the voice over the next shot, hands out of
   frame, one person, mouth clear of hair and hands [judgment]. A voice-over
   with the person seen from behind passes at first attempt far more often
   than a close-up of a mouth. Where the mouth must show, the face is
   front-facing and well lit: Higgsfield says profiles go uncanny under
   lip sync [S23]. Done when the shape is written.
3. Fix the words first. The script is final before any film: a changed word
   is a new asset. Cut each line to what one breath carries; Gulf Arabic
   runs about 2.5 to 3 words a second in speech, so 20 words fill about 7 to
   8 seconds [judgment]. Done when each line fits its clip with a half
   second of silence at each end.
4. Choose the route.
   - Route A, voice first: make the speech as its own `voice` asset
     (ElevenLabs stays the voice provider) and accept it by its transcript
     (a transcript-diff against the script) [S23]. Then make a still of
     the speaker, front-facing and well lit, and a short clip from it with
     `generate_audio` false and the smallest motion (a breath, a blink).
     Last, run Lipsync Studio on the clip and the voice: Higgsfield's route
     for a talking head on a locked script, in the chain voice, lip sync,
     format, upscale [S23]. Set its duration-mismatch mode to cut-off or
     silence; the default, bounce, plays the clip backwards and reads as a
     glitch [S23]. Lipsync Studio is an app step: the API pages read do
     not list it, so the plan declares it as a paid step and the host's
     estimate prices it [S23][S26]. Use for every Arabic line and for every
     price, name or figure.
   - Route A2, pacing from the sound: reference to video with the speaker's
     still as an image reference and the voice as an audio reference, when
     the picture must follow the sound's pace rather than match each word.
     That endpoint has no first-frame field, and image to video has no
     audio input, so a first frame and an audio reference never share one
     request [S11][S12]. Accept by transcript and by lip check; do not
     promise word-exact lips.
   - Route B, in the same pass: write the dialogue inside the film prompt in
     braces, with the language and the manner reinforced before it [S7].
     Use only for a short, simple English line with no figures, when the
     first render passes the transcript check.
5. For Route B write: "Dialogue language: natural conversational English
   with a neutral accent. The woman says calmly: {Fresh roast, at your door
   in two days.}" [S7]. If the language drifts, repeat the language and the
   regional variety before the line [S7].
6. Arabic lines: the Higgsfield guide's default language is not
   Arabic and its examples show no Arabic; no page read states that
   Gulf Arabic speech in the film pass is supported or how well [S7]. Not
   found: so Arabic lines take Route A, or the film has no spoken line
   and the voice is laid in the edit [judgment].
7. Set the face and the camera: front-facing, shoulders and head, a
   locked camera (no move on a lip-sync clip), eyes at the lens or
   just off it. Ask for observable cues: breath before the line, a
   small nod, a blink, not "natural" [S7]. Keep a lip-sync clip to
   3 to 8 seconds at close framing, with one speaking face; a second
   face in frame gets its mouth state written (closed, still)
   [judgment, repository study; no maker page confirms the band].
   Name no room sound, ambience or music in the same prompt as the
   speech: the model fills the words with it. Lay those in the edit.
8. Write accept rows: the transcript of the clip equals the script word for
   word; the lips close on the plosives (b, p, m); the face is the same
   person at the first and last frame; no second voice; no on-screen text;
   the dress is as specified. The reviewer uses a timed transcript and
   frames, and the lip-sync measure decides where the viewer is unsure.

## Choosing

- Voice over the next shot, hands out of frame: the safe shape; no lip
  sync needed.
- Route A (voice first, then lip sync): every Arabic line and every
  price, name or figure; accept by transcript diff.
- Route A2 (pacing from the sound): when the picture follows the
  sound's pace; never promise word-exact lips.
- Route B (dialogue in the film prompt): English or a short casual line
  in the same pass.
Near alternative: a real recording of the person; fits a founder who
can be filmed, and removes every consent and lip-sync risk.

## Decision points

- A real founder's recorded clip exists but is in the wrong language: the
  film is a new asset only with their written consent to a generated voice
  and translation; otherwise subtitles.
- More than 12 seconds of continuous speech: split into two clips at a
  natural pause and join in the edit; one long take of a generated mouth
  drifts [judgment].
- A line with a figure, price, date or name: Route A; check the spoken
  figure in the transcript against the script [S7].

## Quality gate

Speaker status known; consent on file where real; the script final and
fitting; the route chosen with its reason; transcript check in `accept`.

## Output

One `voice` asset, one `picture`, one silent `film-from-still` and one
`film-from-still` asset whose model is Lipsync Studio (Route A); or one
`film-from-words` asset with the dialogue syntax (Route B).

## Failure modes

- The model speaks the English line in Chinese or the wrong accent: the
  language is not reinforced [S7].
- The mouth moves when no word is spoken: too long a clip for the line.
- The face changes between the first and last second: too long, or no
  anchor still.
- A real colleague's face used "for speed": never.
- Lip sync run at its default mode: the clip bounces; set cut-off or
  silence [S23].
- Arabic mouth shapes under Lipsync Studio: no page read says how well it
  handles Arabic (Arabic is only listed as a re-voice target [S23]); not
  confirmed, so the reviewer's lip check decides.
- Speech laid on top of a clip with ambient voices, or a prompt that
  names room sound beside the speech: the voices fight. Name no
  ambience with the speech; a quiet room is shown, not described.
- A line shorter than the clip: the silent window is filled with
  speech-like sound. Fill it with about eight words or cut the clip
  to the line [judgment].
- Two faces speaking, or a moving camera, on a lip-sync clip.

## Effort

Two hours for one speaker with a spoken line in two languages.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
