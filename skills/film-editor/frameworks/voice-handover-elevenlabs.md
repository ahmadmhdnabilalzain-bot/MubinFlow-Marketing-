# Framework: voice hand-over to and from ElevenLabs

Verified: 2026-12-14

## When to use

Use when a cut needs a voice that the picture does not hold: a
narration generated from the script, a line replaced after lock, a
voice changed from one speaker to another, or a recording sent out to be
cleaned or re-voiced and brought back. The editor does not tune the
voice: settings, models and pronunciation belong to the
[elevenlabs](../../elevenlabs/SKILL.md) pack and the sound-design pack.
This file holds the editor's side: what to send out, what must come back,
and how to take it in without moving the locked picture.

## What goes out

1. **The script, line by line, with ids.** One id per line (V01, V02),
   the language, and the time the line must fit, in frames, from the cut.
   Never send one long block: a long block returns one file that cannot be
   moved line by line.
2. **The neighbours.** For each line send the text before and after it.
   The request has `previous_text` and `next_text` so that separate takes
   join with the same pace and breath [S14903]. If you leave them empty,
   each line is read as a first line and the join is audible.
3. **The output format, decided here.** The default is `mp3_44100_128`;
   a 192 kbps MP3 needs the Creator tier, and 44.1 kHz PCM or WAV needs
   the Pro tier [S14903]. The cut wants WAV or PCM at the project rate. If
   the tier gives only MP3, say so in the note and plan one decode, never
   two.
4. **Pronunciation.** Names, numbers, dates and Arabic names come with a
   pronunciation dictionary (up to 3 per request) or spelt-out text;
   the API's `apply_text_normalization` [S14903] is not sent by our adapter
   (`packages/media-gen`), so write a date or a price out in words.
5. **The seed, if you want a repeat.** A seed asks for the same result
   from the same text and settings, but the vendor says determinism is not
   guaranteed [S14903]. Keep the file; do not plan to regenerate it.

## What must come back

- One file per line id, named with the id, version and voice id.
- The settings used, the model, the seed, and the date.
- The measured length of each file in frames at the project rate.
- A statement of what the file is: generated, or a person's recording
  changed to another voice. The label on screen and in the log differs.

## Taking it in

1. Probe each file (rate, channels, duration) before it touches a
   timeline. A 44.1 kHz file in a 48 kHz project is resampled once, at
   import, never by hand later.
2. Place each line at its cue. If a line is longer than its slot, the
   fix is the text or the cut, in that order; never a speed change over
   about 5 per cent (see [speed and time](speed-and-time.md)).
3. Lay a 2 to 6 frame fade on each join and a room tone under the whole
   voice track so a silent gap does not read as a cut.
4. Read the pace at every join with the sound on. A change of pace across
   a join means the neighbours were not sent: ask for the line again.
5. Keep the old take on a muted track until the new one is signed.

## Voice changer: a recorded performance in another voice

The voice changer (speech to speech) keeps the timing and emotion of a
recording and puts it in another voice [S14904]. Use it when a real
performance already has the right pace, for example a scratch track read
by the director or a dub actor. Never put a recitation of scripture
through it. It has a `remove_background_noise` option that applies the audio
isolation model to the input [S14904]; leave it off for a clean studio
take, because isolation can touch the breath and the consonants.
Zero retention (`enable_logging` false [S14904]) is for Enterprise plans
only and our adapter does not send it: a client voice not cleared for the
vendor's history is not sent.

## UAE notes

- The default speech model is Eleven v4 (the adapter does not offer
  Multilingual v2, which cannot name a language); plan a request to 10,000
  characters at most, since the maker's pages disagree. The v4 family lists
  90 or more languages [S14905]; the list says nothing about Gulf dialect
  or diacritics. Arabic is formal Modern Standard unless the client asks
  for a dialect; no generated voice speaks Emirati dialect in an ad. The
  line passes the Arabic gate before a lock; see [arabic and
  gulf](../../elevenlabs/arabic-and-gulf.md).
- A voice that resembles a real person needs the consent and rights in
  [terms and rights](../../elevenlabs/terms-and-rights.md); a recitation
  of scripture is never generated (see
  [sacred script](../playbooks/sacred-script-in-frame.md)).

## Traps

- Asking for the whole script in one call, then cutting it by ear.
- Regenerating a line and getting a different breath: the seed is a best
  effort only [S14903].
- Sending an Arabic line with Latin digits and getting a Latin reading.
- A voice-changed file logged as "recorded": the log must say what it is.
- Importing an MP3 and then exporting an MP3: two lossy passes.

## Choosing

- **Generate from the script (text to speech)** fits a narration with a
  locked script and a free pace. It does not fit a line a visible mouth
  speaks: that is made in the shot by Muse Video 2 or Happy Wan with the
  recorded voice, or the picture cuts away. No lip-sync tool runs on a
  finished clip.
- **Voice changer on a recorded take** fits a performance whose timing is
  already right. It does not fit a poor recording: noise and room carry
  into the result; re-record first.
- **Per-line files with neighbours** fit anything that may change after
  lock. One long file fits only a single read with no later change.
- **WAV or PCM back** fits any cut that goes to a mixer. MP3 back fits a
  same-day social edit with no mix pass; say so in the note.
- **A real narrator** fits a founder's own voice, a recitation or a
  legal read. The near alternative, a clone of a real voice is rejected; a
  generated voice is rejected unless
  consent and rights are on file.
