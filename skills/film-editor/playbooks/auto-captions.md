# Playbook: auto-captions, the speech-to-timed-words route

Verified: 2026-12-14

## Trigger

A film has speech and needs captions with word or phrase times, in
Arabic, English or both: a talking head, a founder film, a creator video,
a dub, a long source cut down. The agent cannot hear and the suite
refuses speech as timed words (`not-connected`, [tools](../tools.md)
[S19]). Without this route you would time from silence gaps alone, which
gives phrases, not words. This is the route that gets words; the timing
rules are in [reading time](../frameworks/reading-time.md) and the
placement steps in [words and captions](words-and-captions.md).

## What a senior editor does with auto-captions

Runs speech recognition for a first pass, then treats the result as a
draft: reads every line against the voice, corrects names and numbers,
splits lines by phrase, re-times to the locked cut, and never lets a
recogniser's line breaks or reading speed decide. The recogniser saves
typing, not judgment.

## The routes, in order of preference

1. **The voice is generated and you hold the script.** Ask the
   `sound-designer` for the speech with its own timing: the speech
   endpoint with timestamps returns character timings of the text, and
   the normalised timing matches the audio for spoken numbers
   ([elevenlabs](../../elevenlabs/SKILL.md), transcription and alignment).
   Best, because the words are your approved text.
2. **A script exists and the audio is recorded.** Forced alignment: the
   audio and the exact text go in, word and character timings and a loss
   score come out. A high loss means the text and the audio differ: put the
   audio through `viewer-av` `listen` before trusting [judgment]. Time words
   come from the approved copy.
3. **No script (founder, creator, a real interview).** Transcription with
   word timestamps, the model for recorded audio, the language set, a
   second language declared for code-switching, brand names given as key
   terms (elevenlabs pack: up to 1,000 terms). Run `packages/captions`:
   WhisperX (BSD-2-Clause) aligns each word to the sound, faster-whisper
   (MIT) runs if it fails and `fallbackReason` says why. `wordsToCues`
   makes the cues (a pause of 0.8 s or a sentence end closes one; fewer
   characters for Arabic) and `toSrt` and `toVtt` write the files.
   `wordErrorRate` scores the words against a reference line. The real
   engines are not yet run live in its tests and the Arabic alignment
   weights' licence is unread, so say both in the open items.
4. **Optional: the client or a seat holder edits in an application
   with auto-captions** (CapCut, Premiere, Resolve Studio, Final Cut).
   Nothing in the film waits for it; the default is the suite. Facts:
   CapCut's page says it
   detects the language, makes timed captions and lets the text be edited,
   and advises reviewing before export [S25]. The agency owns none of the
   Adobe or Studio seats (LEDGER 4bv); the person brings theirs and
   returns a caption file and the render.
5. **Nothing connected.** Silence gaps of 0.2 s or more as phrase bounds,
   exactly as reading time says, each marked `automated check`.

State in the `video-deliverable` which route made the times. Never write
"auto-captioned" with no route.

## Comparing routes

Read for "just type them" or "is auto-caption worth it". Cost each route
on the same basis: [judgment]

1. Time to produce.
2. Time to check. Typed text is checked too, by read-back against the
   voice, line by line; automatic text is checked the same way.
3. Expected errors left after the check (words wrong per hundred, or the
   measured `wordErrorRate`).
4. Who is waiting, and for how long, until the file is ready.

A saving is only what remains after both checks. Do the sum for every
language of the film; an Arabic route costs more to check than an
English one, because the attested-usage sheet is added.

Worked case (invented): a 3-minute talking head, about 450 words.
Typing at 30 words a minute takes 15 minutes, a read-back against the
voice 6 minutes: 21 in all, errors left about 1 in 100 words after the
check. Automatic route: 2 minutes to run, a read-back of 6 minutes: 8 in
all, errors about 3 in 100 before the check and 1 in 100 after it. The
saving is 13 minutes, not 15; the error left is the same, so the
automatic route wins unless the audio is too poor to align. Two
languages: repeat the sum for the second one.

## Limits to check a caption file against (read 2026-12-14)

Netflix's own timed-text guides, the strictest public numbers, read
today [S12701] [S12702]. The short-form figures above are tighter on
purpose; these are the ceiling for a long film or a broadcast hand-off.

- English: 42 characters a line, two lines at most, up to 20
  characters a second for adults and 17 for children's programmes.
- Every event: at least 5/6 of a second (20 frames at 24 fps), at most
  7 seconds.
- Line breaks after punctuation, before a conjunction or a preposition;
  never between a noun and its article or adjective, a first name and a
  last, a verb and its subject pronoun, auxiliary or negation.
- Centre-justified, top or bottom; move to the top when on-screen text
  sits at the bottom. Ellipsis is the single character U+2026.
- Do not convert currency in the caption; brand names keep the form the
  territory uses, or a generic term; never swap one brand for another.
- Arabic follows its own guide [S3]; run both guides' checks, and the
  attested-usage check, on every Arabic line.

A check that a senior runs before hand-off, per event: characters per
second = characters / (out - in seconds), flag above the limit; flag
duration under 20 frames at 24 fps; flag a gap under 2 frames between
events [judgment]; flag a line over the limit. Run it on the sidecar
file, not on the burned layer.

## Choosing the route by the brief

- **Generated voice with the script (route 1)** fits any film whose
  voice we made. Not a recorded interview: there is no script to align.
- **Forced alignment (route 2)** fits a recorded read of approved
  copy: the text is right and only the times are wanted. Not a
  free-speaking founder: the text differs and the loss score rises.
- **Transcription (route 3)** fits a film with no script. Not a film
  with claims on screen unless every line is read against the claims
  log; near alternative route 2, rejected because no script exists.
- **A client's app (route 4)** fits a person who edits in their own
  seat. Not a deadline the agency owns: the return time is theirs.
- **Silence gaps (route 5)** fits a one-hour wait and a phrase-level
  caption. Not a film that needs word pops.

## Steps

1. Choose the route from the list. Done when it is named with who runs it.
2. Give the person or the connector the spec: the file and its checksum,
   the language and any second language, the script if one exists, the
   brand names and product terms to spell as given, speaker count, output
   word times in seconds to 3 decimals. Done when nothing is left to ask.
3. Receive the words. Convert seconds to frames at the film's rate
   (frames = seconds x rate, rounded, then checked for monotonic order).
   Done when every word has a start frame and no two overlap.
4. Read against the voice. A name or a number that differs from the
   approved copy is wrong even if the recogniser is confident. Arabic: the
   dialect word the recogniser "corrected" to standard is a fault when the
   speaker said it; caption as spoken (uae.md, code-switching). Done when
   the differences are listed.
5. Group into lines by phrase: on a short vertical film Arabic 24 to 28
   characters a line and English 28 to 32, two lines at most
   ([reading time](../frameworks/reading-time.md)); the 28 to 36 and 32 to
   42 figures of the elevenlabs pack are for longer holds [judgment].
   Breaks at phrases, never between a word and its particle. Do not use
   word-by-word pops unless the style is chosen; a pop under 20 frames
   fails the floor.
6. Time each line to the locked cut: in 0 to 3 frames before the first
   word, out 6 to 12 after the last, hold at least the longest of the word
   hold, the character hold (14 a second) and the floor. Where the voice
   is faster than reading, the line outstays the voice.
7. Write the sidecar file from the same list as the burned caption, so
   the two never differ ([caption check](../checklists/caption-check.md)).
8. Every Arabic line passes the gulf-reader's attested-usage check
   (`../../gulf-reader/frameworks/attested-usage.md`), and the word times are
   checked against the Scribe transcript of the audio. Done when each line is in
   "Still to confirm".
9. Rebuild after every cut change; a caption file made from a previous
   version is stale.

## Numbers and traps

- Frame arithmetic: 24 fps, a word at 3.417 s is frame 82 (3.417 x 24 =
  82.0); at 30 fps it is frame 103 (102.5, rounded). A recogniser's time
  is for its own file: if the file is a conformed or re-timed copy, times
  shift. Align against the file the cut uses.
- Loss: a forced alignment with a high loss is not a finished caption.
- Arabic digits: the recogniser may return digits or words for a number;
  set the form from the brand sheet ([uae.md](../uae.md)) and read it.
- Diarisation: a two-speaker film needs speaker marks or two caption
  styles; the forced route has none.
- Cost and consent: transcription of a person's voice is processing of
  their data; route consent and retention to `compliance` (people consent
  in media; data protection).
- A recogniser's confidence is not accuracy for Gulf Arabic [judgment];
  CapCut's page makes no Arabic accuracy claim [S25].

## Fixture example

Sahaab Skin Clinic, a 20 s Arabic and English talking head, Dr Reem on
camera, 30 fps. No script. Route 3 for the English, route 3 with a second
language for the Arabic lines; the doctor's name and two treatment names
go in as key terms. The words come back; "laser" is right, a treatment
name is spelled wrong, and a figure "ثلاثة أسابيع" came back as "3". Read
against the voice, the name is corrected from the approved copy, the figure
set to the brand sheet's form. Claims on screen equal the claims log; no
caption adds one. Every Arabic line is listed as `automated check`
(arabic-check and the Arabic gate, 4me); the claims approver's turnaround
is the client's.

## Output

A word table (word, start frame, end frame, line), the burned caption
layer, the sidecar file, the route line and the list "Still to check" (items
awaiting an automated check).

## Failure modes

- Burned captions from the recogniser's line breaks.
- Times from the raw file, applied to a cut that re-ordered it.
- A name spelled as the recogniser heard it.
- Two caption layers: a creator's burned text and the agency's.
- No route named: the reviewer cannot tell what was checked.

## Effort
Low once a route exists; the attested-usage check of the Arabic is the long
part.
