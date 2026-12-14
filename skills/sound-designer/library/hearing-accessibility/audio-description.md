# Audio description: writing, fitting, voicing and mixing for a film

Read when a film, a spot or a page video must be usable by a viewer who
cannot see it, or when a client names accessibility in a brief or a
tender. Not a claim of compliance with any rule. Verified: 2026-12-14.
Tags: [S#] source; [judgment] pack rule; [run here] executed on this host
(FFmpeg 6.1.1, Node 22); [not run].

## What was run, and what was not

- Run here: `silencedetect` on a 10.5 s synthetic dialogue track found two
  gaps (2.5 s and 1.5 s); `scripts/ad-fit.mjs` then checked three cues
  against them: a 4-word cue fits, a 9-word cue and a 5-word cue in the
  short gap need extended description.
- Not run: a real voice, a real player. The speech rate of 2.6 words a
  second is a [judgment] starting point; time one recorded line and set it.
- Not read: any UAE broadcaster's or regulator's description rule. None
  was found in a primary source, so none is stated.

## 1. What it is, and the three forms

Audio description (also "video description" and "described video") gives
people who are blind or cannot see the video adequately the visual
information needed to understand it, including text shown on screen [S7441].
Forms [S7441]:

- Integrated: the information is written into the main script and spoken
  by the main voice. Cheapest, and best for explainers and training; weak
  for story films, where the picture says what the words do not.
- Separate track or text file: the film is unchanged and a second audio
  track (or a timed text track) carries the description; the player must
  support it [S7441].
- Alternative video: a second version with the description mixed in, in a
  distinguishable voice. The safe form for social platforms that cannot
  switch tracks.

WCAG 2.2 sets it at: 1.2.3 audio description or a media alternative
(Level A); 1.2.5 audio description (Level AA); 1.2.7 extended audio
description (Level AAA), for when the pauses are too short [S7440].
UAE context: the state's term is "people of determination", and federal
and Dubai laws set rights to information (Federal Law No. 29 of 2006;
Dubai Law No. 3 of 2022) [S7445]. The pack names them; it reads no duty
for a brief from them. Whether a client must provide description is the
client's decision with its own adviser, via the `compliance` pack.

## 2. Writing the description

Rules from the guidance [S7441]: describe what is important to understand
the video, not every detail or what the audio already says; describe
objectively, without interpretation or comment; present tense, active
voice, third person; carry all on-screen text (titles, URLs, names,
prices) either in the main audio or the description.
Pack rules [judgment]:

1. Write cues in the picture's order, one idea each, shortest first.
2. Say who, where, what changes: "A woman in an abaya sets two cups on a
   low table" is a cue; "a beautiful moment" is not.
3. Name the product and the call to action once, in plain words.
4. Put the cue at or just before the visual, never after [S7441].
5. Arabic: write the cue in the language of the film, in the same
   register; no machine translation of a description. The Gulf and
   standard Arabic rules are in
   [Gulf and standard Arabic](../../frameworks/gulf-and-standard-arabic.md).
6. Price, offer and claim words are quoted exactly as the cleared copy.

## 3. Fitting to the gaps

Method: find the gaps in the dialogue and music stem with
`silencedetect=noise=-35dB:d=1`, parse with `parseSilence`, then
`adFit(gaps, cues)` returns `fits`, `extended` or `no gap` for each cue
using words, rate, a 0.3 s lead-in and a 0.2 s tail (all [judgment]).
Run here: gaps 3.0 to 5.5 s and 9.0 to 10.5 s; a cue of 4 words at 3.1 s
needs 2.04 s of 2.4 s: fits; 9 words needs 3.96 s: extended; 5 words at
9.1 s needs 2.42 s of 1.4 s: extended.
`extended` means one of: shorten the cue, move it to a bigger gap, pause
the film (WCAG 1.2.7 form [S7440]), or make an alternative video with the
picture held for the cue. Rule: shorten twice before pausing.

Trap: silence detected on the dialogue alone misses music and sound
effects that the cue must not bury; detect on the full mix, then decide.

## 4. Voicing and mixing

- A voice distinguishable from the film's voices and neutral in emotion,
  recorded at the same time as or just before the visual [S7441].
- Duck the programme under the cue and bring it back after, for every cue
  [S7441]. The ducking command is in
  [ffmpeg audio mixing and ducking](../../../ffmpeg/audio-mixing-and-ducking.md)
  and loudness in [audio loudness](../../../ffmpeg/audio-loudness.md); the
  described version is delivered at the same loudness as the plain one.
- Speech models, settings and the Gulf voice list:
  [speech models](../../frameworks/speech-models-and-settings.md),
  [Gulf voice shortlist](../../frameworks/gulf-voice-shortlist.md). A
  generated description voice is a synthetic voice: label it as the
  agency labels any generated voice
  ([sound rights and consent](../../frameworks/sound-rights-and-consent.md)).
- Deliver a timed text file too: a WebVTT of the cues is the format the
  guidance shows [S7441], and a transcript that holds the description
  serves viewers who read [S7443].

## 5. Choosing

- Integrated fits: an explainer or a talking-head film; it does not fit
  a silent product film, where nothing is said to carry it.
- A separate track fits: a web page player the agency controls; it does
  not fit a social post, which cannot offer a second track.
- An alternative video fits: social and screens in venues; it doubles the
  files and the review.
- Extended description fits: a dense visual film with short pauses;
  it needs a player that can pause, and it breaks a timed ad slot.
- A transcript with description fits: an audience that reads; it is not a
  replacement for a track where the client claims description.
- Do nothing fits: a sound-only piece (a podcast) where there is no
  picture; WCAG's audio-only rows differ [S7440].

Fixes: the cue runs over a line of dialogue, shorten or move it; the
description voice sounds like the narrator, change the voice.
