# Audio description: find the gaps, write to fit, mix under the line

Verified: 2026-12-14

Read when a film must be usable by a blind or low-vision viewer, when
a client or platform asks for "audio description", "described video"
or an accessible version, or when captions are done and the picture
still carries information that words do not. Captions and the wider
accessibility checklist are in video-production
[accessibility](../../../video-production/accessibility.md); this file is
the description track: spotting, writing, voicing and mixing. The
agent writes and mixes; a describer and a reviewer who is blind or
low-vision are people, and the agent never claims a finished track
meets an accessibility standard.

**Trigger:** an accessibility request, or a film where the story is
in the picture (a reveal, a demonstration, on-screen text).
**Inputs:** the locked cut, the dialogue and music stems, the script.
**Output:** a description script with timecodes, a voiced description
stem, a mixed accessible version and a check list.

## What a top practitioner holds

- Audio description carries what the main track does not: actions,
  characters, scene changes and on-screen text important to the story
  [S6908]. It does not narrate what is already heard.
- In the web accessibility guidelines, audio description for
  prerecorded video is Level AA (success criterion 1.2.5); Level A
  (1.2.3) lets a site offer a description or a media alternative
  [S6908][S6909]. Extended description, which pauses the video to fit
  longer text, is a separate technique [S6908]; it needs a player that
  pauses, so it is a web option, not a broadcast one.
- No UAE rule on audio description was read here. [unverified] State the
  guideline as a quality bar the client asked for, never as a legal
  duty, and ask counsel if the client says one applies.
- The description is a script first: it is fitted to the gaps in the
  sound, then voiced, then mixed.

## Method 1: find the gaps

1. Make a dialogue-and-music stem; run `ffmpeg -i x.wav -af
   silencedetect=noise=-35dB:d=1.5 -f null -` for pauses of 1.5 s or
   more [S6905]. [judgment] A pause with music still counts if the
   music is under the voice level by 12 dB.
2. List each gap with in-time, out-time, length.
3. Rank by what the picture shows that the sound does not.

## Method 2: write to fit

- Capacity: (gap seconds - 0.4 s lead-in and tail) x 2.5 words a
  second, rounded down. [judgment] A 4.2 s gap holds 9 words; an
  Arabic line holds fewer, so measure the voiced take
  ([pace and breath](../../frameworks/pace-and-breath.md)).
- Present tense, third person, plain nouns and verbs: "A woman pours
  honey over bread." No opinion words, no "we see". Names after they
  are introduced. On-screen text read aloud as written.
- The Arabic editor signs the Arabic text; a native listener checks it
  ([native-listener test](../../playbooks/native-listener-test.md)).

## Method 3: mix the description under the programme

The description must be heard over the music and effects without
masking the dialogue it sits beside.

Rule: while a description line plays, the programme sits at least 10
LU below the line. [judgment]

Run here (an invented 20 s programme at -12.1 LUFS, two 3 s description
lines at -22.2 LUFS; FFmpeg `sidechaincompress` keyed from the
description, `amix=normalize=0`):

- `threshold=0.02 ratio=8`: programme residue -21.5 LUFS under the line,
  so the line was 0.8 LU quieter than the programme: a fail.
- `threshold=0.01 ratio=20`: programme -24.7, gap 2.5 LU: a fail.
- `threshold=0.005 ratio=20`: programme -30.3, gap 8.0 LU: close;
  an 18 dB duck.
- Outside the lines the programme returned to -12.1 LUFS.

The fix is to lift the description (a voice at the programme's level, not
10 LU under it) and keep a duck of 10 to 12 dB with attack 20 ms and
release 400 ms. Trap: measuring the mix as a whole; measure the gap
inside each line.

## Method 4: voice

A human describer, recorded close, a neutral register, distinct from
every character in the film; a generated voice fits a draft or a web
version if its consent and licence are clear
([sound rights](../../frameworks/sound-rights-and-consent.md)).
Never reuse the film's own voice-over voice. Levels per the
dialogue premix; no reverb.

## Choosing

- Standard description (fitted to gaps) fits a film with pauses and
  a story in the picture; extended description fits a web page with a
  pausing player and a dense scene; a text alternative (a transcript
  with visual notes) fits a film with little action or a Level A
  choice [S6909].
- A human voice fits a brand film; a generated voice fits an internal
  or draft version.
- Describing everything fits no brief: choose what the story needs.

## Worked example, invented

Hatta Honey House, a 60 s web film with no dialogue (music only), at the
Level AA bar the client asked for.

- Gaps: the music has low-level bars at 0:06, 0:19, 0:33, 0:47 of 4.2,
  3.0, 4.8 and 3.4 s.
- Capacity: 9, 6, 11 and 7 words. Lines: "A beekeeper lifts a frame
  of honey." (7), "Sunlight crosses the valley." (4)...
- Mix: programme -16.0 LUFS; the line at -16.0; duck 11 dB; gap measured
  at 11.2 LU in each line; extended description not used.
- Review: a person who is blind or low-vision listens before publish.

## Hand-in check and gate

Hand in: gap table, description script with capacity and word count,
the duck settings, the measured gap per line, the voice and its
consent, the reviewer's notes. Gate: every line fits its gap; programme
10 LU or more under the line; no line narrates what is heard; reviewer
sign-off; no claim of compliance.

Guidance for sound craft only; it makes no claim of accessibility
compliance.

Sources: [S6905][S6908][S6909].
