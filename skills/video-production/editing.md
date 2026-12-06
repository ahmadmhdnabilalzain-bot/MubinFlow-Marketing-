# Editing: rhythm, cuts, on-screen text, sound, colour

Read when writing edit instructions, reviewing a cut, or editing with
code. The agent can write an edit decision list (EDL) and run
programmatic edits (see [programmatic-video.md](programmatic-video.md));
a person edits in an app when the work is hands-on.

Verified: 2026-12-06

## Edit decision list

Write every edit as a numbered list: clip id, in, out, speed, crop,
text, transition, audio. Done when another editor could assemble the
video from the list and the originals alone.

## Rhythm and cuts

- Cut on action and on the end of a phrase, not on a breath. [judgment]
- Average shot length 1.5 to 3 seconds for energetic videos; 3 to 5
  for calm or premium. [judgment]
- Change something on screen at least every 3 seconds: framing,
  caption, graphic or angle. [judgment]
- Use J-cuts (audio arrives before picture) and L-cuts (audio runs
  into the next shot) to hide joins in speech.
- Cut the first 0.3 seconds of every clip if the person is settling.
  [judgment]
- Use jump cuts for speech; use cut-aways for proof.
- Keep transitions to hard cuts; wipes and spins age quickly.
  [judgment]
- End on the pay-off or call to action; add no outro card of more
  than 1 second. [judgment]

## On-screen text

- Text supports the audio; it never repeats it word for word at the
  same time, except captions. [judgment]
- Keep inside the platform's safe zone (platform-specs) and off the
  lower area that captions use.
- One line of text per beat, 6 words or fewer for hooks. [judgment]
- Contrast: white text with a dark outline or a solid bar; check
  against [accessibility.md](accessibility.md).
- Arabic text: right-to-left, connected letters, one font family
  that has Arabic and Latin glyphs; set the Arabic line at the same
  size as the English or one step larger since Arabic reads smaller.
  [judgment]

## Sound

- Mix speech first, music 12 to 18 dB below speech, effects accent.
  [judgment]
- Remove hum and noise before adding music; do not rely on loud music
  to cover bad speech.
- Loudness: broadcast programmes are set at -23 LUFS with a true peak
  of at most -1 dBTP, and short ads follow EBU R 128 s1 [S13]. Social
  platforms normalise playback themselves and publish no single
  target, so for phone video aim for about -14 LUFS integrated and
  keep peaks under -1 dBTP; avoid clipping. [S13][judgment]
- Leave 0.2 seconds of room tone before the first word.
- Sound effects: use sparingly to mark cuts and reveals; check
  licences (see [music-and-sound.md](music-and-sound.md)).

## Colour

- Match clips shot in different light before applying a look: set
  white balance on a neutral object, then match skin tones.
- Keep skin natural; for UAE audiences with a range of skin tones,
  grade on a skin-tone reference rather than a preset.
- One look per client, saved as a named preset in the client's brand
  file; do not use heavy filters on health, food or product claims
  because they misrepresent (see [photography.md](photography.md)).

## Export

- Export from the master at the platform's recommended resolution,
  H.264 with AAC audio, the original frame rate, and a constant
  bit rate suited to the platform; sizes and limits are in
  [platform-specs](../platform-specs/SKILL.md).
- Export a clean version without captions or logos for repurposing.
- Name each finished video with the creative file pattern in the file
naming-conventions.md of [measurement](../measurement/SKILL.md): client code,
creative id,
  format, ratio, language, version, for example
  `rim_c0142_vid_9x16_ar_v2.mp4`. One id per concept; a new version
  per edit.

## Review checklist (internal)

Frame one clear; speech audible with phone speaker; captions match;
brand cue inside five seconds; no flashing; music cleared; call to
action single; file plays on a phone.

## Failure modes

- Over-cutting: viewers cannot read the text; lengthen any shot with
  text to at least the reading time (see captions).
- Music louder in the export than in the editor: check in the
  exported file, not the timeline.
- Wrong colour space on export (washed out): preview the file on a
  phone before sign-off.
