# Captions and subtitles in Arabic and English

Read when producing captions, translating speech or choosing between
burned-in text and a caption file. The agent produces transcripts,
timed caption files and burned-in versions; the gulf-reader's attested-usage
check (`../gulf-reader/frameworks/attested-usage.md`) runs on the Arabic before
the video is made public.

Verified: 2026-12-13

## Terms

- **Captions** show speech and key sounds in the same language as the
  audio. **Subtitles** translate speech into another language.
- **Burned-in (open)** text is part of the picture; it cannot be
  switched off. **Sidecar (closed)** files (SRT or WebVTT) are loaded
  by the platform or player and can be switched on or off.

## Which to use

- Short vertical video on Reels, TikTok and Shorts: burn in, styled
  and placed by the editor, because the in-app caption styles differ
  and many viewers watch muted [judgment]. TikTok advises captions or
  on-screen text so the story lands without sound [S25].
- Videos on YouTube or a website: upload a sidecar file so the text
  is searchable, translatable and can be switched off. YouTube takes
  uploaded files, typed transcripts that auto-sync, and automatic
  captions [S23].
- Both: burn in for the vertical cut, sidecar for the long cut.
- Accessibility: WCAG asks for captions for prerecorded video with
  audio (Level A) [S4] and captions for live video at Level AA [S7];
  burned-in text alone does not let users resize or recolour it, so
  also provide a sidecar file or transcript where the platform
  allows.

## Workflow

1. Transcribe the final audio; machine transcripts are a draft. Done
   when every word matches the speech.
2. Correct names, numbers, brands and Arabic diacritic-sensitive
   words; read the whole file against the audio. Done when the Arabic has passed
   the gulf-reader's attested-usage check
   (`../gulf-reader/frameworks/attested-usage.md`).
3. Time the lines: no more than 2 lines. Take the limit from the
   delivery table below when the film goes to a streaming platform;
   for a phone-first social cut use 24 to 28 characters a line in Arabic,
   28 to 32 in English; aim 14 characters a second, limit 17
   [judgment]. An upright subtitle stays up 5 s at most, a wide one
   7 s. The BBC
   guideline suggests 160 to 180 words a minute and at least about 0.3
   seconds per word [S21]. Done when every line passes the table row of
   its destination.
4. Break lines at phrases, not mid-phrase; keep a name or a number on
   one line.
5. Style: sans-serif font with Arabic support, white text with a
   dark outline or a solid bar; check contrast.
6. Place outside the platform's interface zones (platform-specs).
7. Export burned-in and sidecar versions; test on a phone.

## Streaming delivery limits (dated table, read 2026-12-13)

Platform style guides, not law. Arabic and Latin scripts are counted
the same way: characters per line, spaces included. A language-specific
guide beats a general one; re-read the page before a delivery.

- Netflix, Arabic subtitles: 42 characters a line, 2 lines, adult
  20 characters a second, children's 17 [S4001]. For the deaf and
  hard of hearing: adult 23, children's 20 [S4001].
- Netflix, US English subtitles: 42 a line, 2 lines, adult 20,
  children's 17 [S4002]; its hard-of-hearing text also 20 and 17.
- Netflix, any language: minimum 5/6 of a second a subtitle (20
  frames at 24 fps), maximum 7 seconds, 2 lines [S4003]. Rates differ
  by language: its Swedish guide gives 17 and 13.
- Prime Video, general guidance: 42 characters a line, 2 lines, adult
  17, children's 13; minimum 5/6 of a second, maximum 7 seconds, 2
  frames between events [S4004]. It points to a language-specific
  guide for each language; the Arabic one is not checked, so the
  Arabic limits here are our judgement [unverified].
- Paramount, timed text: 18 characters a second unless a language
  says otherwise; events from 20 frames to 6 seconds; 37 characters
  a row and 2 rows for IMSC1.1 [S4005].
- Disney+, Apple TV+ and others: not read [unverified]; ask the
  distributor for its guide.

Where two platforms disagree, design to the stricter: for a title on
several, 17 characters a second (adult) and 13 (children's) pass all
four pages above, and 42 characters a line passes the first three.

## Speaker labels and sound descriptions

WCAG captions carry more than dialogue: they identify who is speaking
and include meaningful non-speech sound [S4]. [judgment] for the
conventions below.

- Label a speaker when the speaker is off screen, several people
  talk, or a voice could be mistaken: `HESSA:` or `Hessa:` in the
  first line of a turn, then no label until the speaker changes. The
  label is the person's name or role as the client wants them shown;
  an anonymous guest is `GUEST` or `CLIENT`, never a name. Speaker
  identification starts from the timed transcript with speaker labels
  from the transcription step; a name the client's own material does
  not confirm is shown as `GUEST` or `CLIENT` (the safe default).
- Do not label a speaker whose face is on screen and speaking alone;
  it adds clutter.
- Describe a sound only when it carries meaning the viewer would
  miss: `[phone rings]`, `[door closes]`, `[applause]`, `[laughs]`,
  `[music]` where the music sets a mood, `[silence]` when it is the
  point. Use square brackets, lower case, present tense, 1 to 3
  words. Skip decoration: no `[background noise]`.
- Describe how a line is said only when meaning depends on it:
  `[whispering]`, `[in Arabic]` where a language switch would
  otherwise be lost.
- Arabic: the same conventions; the descriptions are in the caption
  language: `[يرنّ الهاتف]` ("[the phone rings]"), `[تصفيق]`
  ("[applause]"). The machine Arabic check and the reader panel check them.
- Keep labels and descriptions inside the line limits and the reading
  speed above; they take time to read. A sound description may sit on
  its own line at a pause.
- Place a label before the speech it belongs to; a description at the
  moment of the sound. Whether the timing fits the sound is
  `viewer-or-check`.
- Sidecar files (SRT, VTT) can carry labels in the text; burned-in
  captions show them as designed. Check the same words in both.

## Arabic and English together

- Match the caption language to the spoken language; add a second
  language only when the audience needs it. Two full lines of text on
  a vertical frame cover the picture; use one language burned in and
  the other as a sidecar track when possible.
- Arabic text runs right to left; punctuation, numerals and Latin
  words inside Arabic lines can flip order. Check every line visually
  after rendering because some editors shape Arabic incorrectly
  (letters disconnected or reversed). [judgment]
- Use Arabic-capable fonts; confirm the font has the glyphs and the
  correct joining. Do not use all caps equivalents or letter spacing
  on Arabic; spacing breaks connected letters. [judgment]
- Gulf audiences mix Arabic and English; caption the speech as
  spoken (code-switching included) rather than translating the
  Arabic into English. [judgment]
- Numbers: follow the client style for Arabic-Indic or Western
  digits and keep one style per video. [judgment]
- Gloss any transliterated brand names; keep the brand in the form
  on the packaging.

## Tools

Background only (Remotion is not used in our product): it treats captions as a
typed object, can import .srt and
.vtt files, transcribe audio, display captions in a video and export
subtitles as burned-in text or as .srt [S16]. For speech to text,
use a model with Arabic support and confirm on a sample before
committing.

## Failure modes

- Captions cover the product or a face: move or reduce.
- Captions auto-generated with errors in names and dialect: always
  review.
- Timing drift after the edit changed: regenerate after the final cut.
- Sidecar file with the wrong language tag: set the language code.
