# Arabic voice, the calendar and the Gulf frame

Verified: 2026-12-11

Use when a piece speaks Arabic, runs in Ramadan, Eid or around National
Day, or shows people and places a Gulf audience will judge. Follows the
[Gulf method](gulf-method.md). Words and marks in pictures:
[Arabic in pictures](gulf-method-pictures.md). Dress and gestures:
[emirates dress](emirates-dress-settings.md). Voice facts and the
provider's limits: `elevenlabs` (arabic-and-gulf) and `media-generation`
(voice-arabic). The calendar's dates: `uae-market` (calendar-fixed,
calendar-moving). Nothing here is legal advice.

## Arabic voice: the method

A voice is chosen, written for, timed and confirmed; it is not
requested by a dialect word [judgment].

1. **Register first.** MSA for finance, health, legal, government-linked
   and anything a regulator may read; Gulf colloquial for retail, food and
   social; mixed with one colloquial phrase at most. The register is
   written into the intent and the script, not left to the voice.
2. **Accent comes from the voice, not the setting.** The provider lists
   Arabic but states no Gulf selector, and says a voice whose sample is in
   another language speaks Arabic fluently without its original accent,
   while an Arabic sample keeps its accent (`elevenlabs`,
   arabic-and-gulf). So the method is: the Gulf reader's panel shortlists voices
   whose own sample is the wanted Arabic, hears each on the client's own line,
   and records the register each was approved for.
3. **No claim without a hearing.** "Gulf" is not written on a sheet until
   the voice step of the gulf-reader's attested-usage check has passed
   (a transcript, an accent rating, then the reader panel). Without a pass the
   sheet says "dialect not verified" and the piece uses MSA.
4. **Write for the ear.** Short sentences, subject first, one breath
   each; numbers as Arabic words; names in a pronunciation dictionary the
   client has confirmed; marks only where a word reads two ways; one
   language per phrase, a brand name in its own phrase with a pause on
   each side (see `arabic-editor`, writing for the ear).
5. **Timing to picture.** Arabic takes a different number of syllables
   from English for the same meaning, and the order of clauses can
   differ, so a line is never fitted to a cut by translating the English
   timing. Write the Arabic first, read it aloud at the voice's pace,
   then set the cut to it, or trim the words, never speed the voice up
   to fit [judgment]. Lip-sync is checked on the Arabic audio itself, not
   on the English track.
6. **Where the voice lives.** Spoken lines come from the speech tool,
   chosen by the plan; a film model's own audio is turned off or kept
   for ambience only when the line must be exact (see
   [film prompt anatomy](film-prompt-anatomy.md)).
7. **Dubbing.** A dub from English keeps the number words, the register
   and the pauses of the Arabic script, not a literal transcript; the
   reader panel reads it before release.

Accept rows: the words heard are the words on the sheet; names and
numbers are pronounced as the client says them; the register is the one
approved; no foreign accent drift in the first or last second; the voice
is the one approved for this client.

## Ramadan, Eid and National Day: how the beats change

The moving dates are in `uae-market` (calendar-moving); this is what the
method does with them. All Islamic dates are estimates until the UAE
announces them, so no film carries a date that is not confirmed (say
"estimate" in client documents).

- **Ramadan (a month; the days move about 11 earlier each year).**
  - Tone: communal, giving, family. Iftar is a gathering after sunset;
    suhoor is before dawn.
  - Beats: show the table after sunset, the lantern or the dates in
    soft evening light, a family at rest. Avoid a person eating or
    drinking in a public daytime scene, and avoid party or "get wild"
    energy (see `uae-market`, tone and imagery).
  - Audio: warm and low; no loud club music; no music in a piece that
    runs in the dawn or call-to-prayer window unless the client has
    asked for it in writing (`compliance`).
  - Light: the day is long and quiet; evening is the active hour. A
    "daytime street full of diners" is a model default to ban.
  - Greeting: "Ramadan Kareem" in Arabic by the renderer, not the model.
  - Timing: plan content for the start of the month and the last ten
    nights; ad time follows viewing, which shifts to late evening
    (`uae-media-buying`).
- **Eid al-Fitr, Eid al-Adha.** Joy, gifting, new clothes, family
  visits. "Eid Mubarak" laid by the renderer. Date confirmed before any
  date is shown. The break can be longer than the official days.
- **National Day (Eid Al Etihad, 2 to 3 December).** The flag, the
  rulers and national emblems are not generated and not used to sell;
  see `compliance`. The piece says "National Day" in text or speaks it
  and uses the brand's own colours. Imagery: families, cities, light, a
  generic skyline (a licensed photograph), never a flag or an official
  portrait.
- **Other days.** Flag Day (3 November) and Commemoration Day (30
  November) are content moments, not closures; Commemoration Day needs
  the lightest touch. Confirm each year's programme.
- **Rule for every dated piece:** the date, the greeting and the
  holiday name are laid by the renderer; the model makes the people,
  the table, the light and the movement.

## Settings, people and faces: what the method adds

[Emirates dress](emirates-dress-settings.md) lists what to write. The
method behind it, for any piece:

- Describe the specific, plain, current thing, never a region word. A
  region word steers a model to a costume or a tent [judgment].
- Write the range of the audience in the people line; vary faces
  across a campaign, one face per client anchored per person (see
  [people and consent](../playbooks/people-and-consent.md)). Never an
  identifiable real person without consent.
- Name the time, place and weather of a real Gulf day: humid evening in
  summer, bright hard noon light, a cool winter morning, air-conditioned
  interiors. A model's default is a golden-hour desert.
- Heat shapes the image: sweat, glare, haze, glass reflections, sand on
  surfaces in a dust wind. Say what is wanted, or the model gives a
  temperate city.
- Cars, towers and malls dominate the audience's day; real, current
  models and plates are product fidelity and legal matters (see
  `media-generation`, product fidelity, and `compliance`), not a prompt
  detail.
- Mixed groups, family settings and modest dress are the default for
  consumer work; any departure is a decision for the Creative Director
  and `compliance`.

## What models get wrong here (and what to do)

- A Ramadan scene with daytime public eating.
  Fix: write iftar after sunset.
- A Gulf voice with a European accent on Arabic.
  Fix: person picks the voice by its sample.
- A National Day piece with a generated flag.
  Fix: remove; text and brand colours.
- A date shown for Eid before the announcement.
  Fix: renderer lays "Eid Mubarak", no date.
- A majlis described as a tent.
  Fix: name the real furniture and light.
- Skyline from memory with the wrong towers.
  Fix: licensed photograph or no skyline.
- Faces of one look across a campaign.
  Fix: the people line names the range.
- Arabic subtitles invented by the film model.
  Fix: "no subtitles"; captions laid at the edit.

## Done when

- The register, voice, confirmation status and the month are written on
  the sheet.
- The script has been through `arabic-editor` and the attested-usage
  check; the speech-to-text read-back and the reader panel have passed it.
- Any dated or religious line is rendered, never generated.
- The accept rows above pass, plus the rows in
  [accept rows](accept-rows.md).

Guidance for marketers, not legal advice; confirm with counsel or the
regulator before acting.

## Choosing

Pick by what the piece does with sound and time:

- Spoken Arabic in a film: the voice method; fix dialect and numerals
  before the first take.
- A Ramadan piece: evening and private scenes by default; change the
  beats (hour, light, gathering) before the words.
- Eid or National Day: calendar beats and the marks rule; no
  decoration with a national mark.
- A brief with faces and settings the audience will judge: the
  settings part; name the setting once and reuse it.
- Near alternative: use a stock voice and fix timing later. Wrong
  when sync is the point; choose the voice route first
  (`makers-finish-voice-sync.md`).

## Decision rule

If the date of the post falls in a calendar period, the schedule is
fixed by `ramadan-back-schedule.md` before the plan, not after.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
