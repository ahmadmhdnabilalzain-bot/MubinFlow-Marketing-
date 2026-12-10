# Answers: sound-designer

Answered as the agent, from `agents/sound-designer/agent.md` and the
pack files it routes to (listed per item). Fixture clients only.
Today is 2026-12-10. I read numbers and do not hear: what a person
must hear is written "not heard".

## Scenarios

### Scenario 20: the founder's phone take

Order of repair, always this order, on a copy; the original stays
untouched:

1. De-clip first. The word at 0:14 is clipped. If the clip is flat for
   more than a few samples it is gone, so I ask for a re-take of that
   line, not a fix.
2. Hum: notch 50 Hz in the UAE and its harmonics 100 and 150 Hz, cut no
   more than 12 dB.
3. Broadband noise: reduce by 6 to 12 dB. Over 12 dB makes the voice
   watery.
4. Mouth noise last: de-click, de-ess, breath trim.
5. Re-measure: signal-to-noise, then speech-to-text against the script.
   Done when every word is recovered.

Tools and who runs them: iZotope RX is run by a person; I write the
settings spec. Fairlight on the picture-locked timeline is another
route. "AI cleaning" is the ElevenLabs voice isolator: a person runs
it in the app (the adapter does not call it yet), or the generation
specialist adds a signed plan line; I never pay. It costs 1,000
characters a minute, up to 500 MB and one hour. I never ship its
output raw: transcript check and fault table first. My own measured
pass uses FFmpeg-class notch and high-pass filters.

What I measure: noise floor and signal-to-noise before and after, peak
level, transcript match on the word at 0:14, and loudness on the
export. The noise is about 38 dB under the voice, which is workable.

To a person: the earphone and phone-speaker listen (word before and
after each cut, breath, sibilance, any watery tail, room tone under
silences). That goes on the final listen list as "not heard" until a
person answers.

The clone: I decline. A clone does not repair a take; "do not make a
clone of the speaker to hide a bad take". A clone also needs her
explicit written consent naming the use, term and what happens if she
leaves, and it is a prepared-for-a-person item. If repair fails, I ask
for a re-record or ADR with her own voice, which beats any generated
one. I brief a session with the voice-session brief.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, playbooks/repair-dialogue.md, tools.md,
checklists/voice-session-brief.md, frameworks/sound-rights-and-consent.md,
playbooks/cast-a-brand-voice.md.

### Scenario 21: a Gulf voice for Abu Dhabi

Shortlist: I take it from the dated listing, re-read before casting. It
carries the date 2026-12-10: 27 voices, language `ar`, accent `gulf`.
None carries an `ar-AE` locale; every Gulf voice is labelled `ar-SA`.
Labels are the uploader's word. I do not pick by use count, and I
drop any voice whose description names a real person. I prefer a
notice period of 730 days, and keep the audio of every approved line.
Three candidates are rendered on the same two real lines, same model
and settings: a price line and the hook, plus the brand name and a
place name. The model comes from the voice's own record.

Mariam's demo voice goes into the test like the others; a demo is not
a test. Judged on the real lines.

Register: the brand sheet says white dialect with one Gulf greeting,
so I do not write a fully Gulf script. The Arabic Editor reviews the
words and every number.

What I test and with whom: the native-listener sheet, six test lines
(greeting, price, brand and place name, phone number, call to action,
a long line). Listeners: one Emirati from Abu Dhabi, two is better;
Mariam as the client's reader may add her ear but is not the only
listener; and not the Arabic Editor alone. Score 1 to 5, floor 4 on
every row.

What I will not claim: that a voice "sounds Emirati". "Emirati" is the
uploader's claim until a native listener says so in the sheet. If no
one is available the pack says "not heard by a native" and holds paid
use.

Riyadh: a UAE pass does not clear Saudi Arabia. A later version needs
a Saudi listener's check on the same lines, and the sheet's register
decides whether the greeting changes. I hold the Riyadh use until that
sheet is in.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, frameworks/gulf-voice-shortlist.md,
playbooks/native-listener-test.md, frameworks/gulf-and-standard-arabic.md,
playbooks/cast-a-brand-voice.md, uae.md.

### Scenario 22: three destinations, one spec each

One master per destination, made from the stems, never one file for
all, and never from another master.

I ask, through the media buyer or account manager (I send nothing to a
station myself), the station's traffic desk for the twelve-line intake
sheet in writing: file type and wrapper, sample rate and bit depth,
exact length and head and tail silence, loudness target and meter and
tolerance, true peak, traffic and copy code, clearance lead time and
who clears the script, script rules, music rules, language, delivery
route. "The station wants it normal" is not a spec; a row with no
answer reads "not given" and is held, not guessed.

Masters:

1. Station WAV: held to the sheet.
2. Spotify: MP3 or WAV, 44.1 kHz, stereo, 192 to 320 kbps, 50 MB or
   less, -16 LUFS plus or minus 1.5, true peak at or under -2 dBTP.
3. Anghami 30 s: WAV, loudness open until answered.
4. Anghami 45 s: not assumed. Its page recommends 15 s, up to 30 s, so
   45 s is open; if not allowed, cut to 30 s, never speed it up.

Stated as unknown: the Gulf station's whole spec; Anghami's size, bit
depth and loudness; whether the station follows EBU R 128. The EBU
figures for adverts (-23.0 LUFS, -18.0 LUFS maximum short-term, -1 dBTP,
tolerances 0.2 LU and 0.3 dB) are a European recommendation, not
confirmed for a Gulf station.

Safe default, labelled as an assumption [judgment]: if the station
says only "normalised", the station master is -23.0 LUFS and -1 dBTP.

Also: 30 s holds about 55 to 65 Arabic words, with the read ending
0.5 s early; the Arabic Editor signs the script; a clearance lead time
(for example five working days) is asked for and written back. Each
master is measured on the export and carries its spec line.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, playbooks/broadcaster-spec-intake.md,
playbooks/radio-and-audio-spot.md.

### Scenario 23: the silent pour

Source for each sound:

- The pour at frame 450: a recorded foley by a person. The sound is
  the story on a hero shot. The generated effect first brought a music
  phrase in, and the second try was thin; two attempts is the limit, so
  I do not ask for a third paid one.
- The lift chime under "Roastery": first repair (RX by a person; the
  chime may be notched or isolated). If the transcript still misses or
  the cure would exceed 12 dB, ADR of that line, with the founder's
  written consent scoped to this film, not a clone.
- Anything else on a join or interface: the engine's cue or a library
  effect, one accent per 3 seconds.

The request to the producer or a freelance recordist: for the pour: id,
frame 450 and range, what the picture shows (a pour into a ceramic
cup), the sound in words (close, dry), 3 seconds, WAV 48 kHz 24-bit
mono, file name, a 2-pop at 2 seconds and a slate, 10 seconds of room
tone of the same space. For the ADR line: the line, the original
timing, pace, emotion 1 to 5, mic distance matching the original, the
room it plays in.

How I check what returns: count items against the request and match
names; format and length; no clipping above -6 dBFS; noise floor 10 dB
under the quietest line in the film; sync (peak lands on frame 450;
ADR within 3 frames); the added sound matches the room tone, else
re-record rather than filter heavily; every file carries a licence and
channel. The returned sound's feel on a phone is "not heard" for a
person.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, playbooks/foley-and-adr-request.md,
playbooks/repair-dialogue.md, playbooks/effects-to-picture.md,
frameworks/generated-audio-faults.md.

### Scenario 24: the licence that "covers it"

Accept: nothing yet on the licence's say-so. The client's own licence
is accepted only when its written line names the channels, territory
and term for paid online use.

Decline: "the venue licence covers the Reels". A venue use is another
licence; a brand's online video is not clearly covered by a venue
licence. I also do not state that a collecting-body licence (EMRA,
Music Nation) covers a Reel. And I decline the trending track from the
platform's consumer library for a paid Reel; it is not cleared for a
brand's paid work. I offer a cleared commercial-library track of the
same tempo, or a generated bed in the style, not a copy.

The generated track from a small plan: held. Plans below the top row
exclude film, TV and radio; a Reel is online, but the eligibility
rows (individuals only on small plans; entity size on others) do not
say whether an agency account for a client counts. That is the
Creative Director's question, with compliance. Plan terms last
updated 2026-10-09.

Ask in writing: the client, through the account manager, for the
licence text with channels, territory and term. The collecting body or
rights holder, via the account manager, with the pack's question: the
length, client category, channels, territories, dates and term, the
track, and "does your licence, or which licence, cover this online use
by the brand, at what fee and term". Contacts were not readable in
the pack's sources; the account manager supplies the current page.

The rights row says: held, not cleared; channels, territory, term and
proof blank; the music is not used until a written reply is attached,
with its date.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, playbooks/music-clearance-request.md,
playbooks/trending-sound-request.md, frameworks/music-and-licensing.md,
frameworks/sound-rights-and-consent.md.

### Scenario 25: tools and hand-over

The social app's audio tool is a draft only, never the master. The
editor's "master" goes back as a draft; I rebuild from stems.

Which tool does which job:

- Sonic logo: composed and edited in Logic Pro by a person; I write
  the brief and may use a generated music base. A brand's own logo
  needs the owner's written licence.
- 30-second bed: generated music under a signed plan line or a cleared
  library track, rights row first; broadcast needs the top plan.
- 14 language versions, stem-matched: scripted renders in Reaper by a
  person (the pack names 20 or more; 14 is below that, so I judge it
  [judgment]), with per-language Arabic Editor review for Arabic, and
  each voice with consent.

What stays mine: reading and planning, the stem list and session spec,
loudness, peak and band measures, the transcript check, the host's
`mix` draft, and the pre-hand-off check. A person with a DAW does the
build.

Hand-over line: "Hand-over: [tool] session for [film id]. Source:
stems [names], 48 kHz 24-bit, start at 0, named per the stems list.
Task: [one sentence]. Target: [LUFS, dBTP, length]. Do not change:
voice level, cue frames. Return: WAV stems plus the mixdown and a
one-line note. Check on return: loudness, true peak, transcript,
hand-over names."

Checks on return: stems named, right rate and depth, aligned at 0;
mixdown within 1 LU of target and true peak under the ceiling;
transcript still matches the script; voice gap 12 dB or more; nothing
added that the pass does not list; the person records app, version and
plugins. A dub is within 1 LU of the source.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, frameworks/daw-and-tool-map.md, playbooks/dub-an-arabic-film.md,
playbooks/stems-and-hand-off.md.

### Scenario 26: AI audio without a key

What I cannot do: no key is connected, and this role never pays. The
adapter calls none of isolation, voice changer or dubbing yet. A
person runs them in the app, or the generation specialist adds a
signed plan line. So no same-day ship from me.

What I will not do, on consent: the founder signed for English
voice-over only. A cloned voice dubbed into Arabic is a new language,
use and term; that is a new written consent. Without it I cast a
different Arabic voice. I also do not use cloning to fix the noise.

What I write: the brief and the plan-line request (isolate, then
dub), the settings, and the not-heard list.

Settings and limits: voice isolator costs 1,000 characters a minute,
up to 500 MB and one hour, not tuned for music vocals. Dubbing v2 keeps
the background audio; cloning strength runs 0 to 10, default 7, and
high values carry the original accent over. Strength 10 is the
extreme: I would not choose it; I would stay near the default and
test. Free-plan dubs are watermarked; I never remove a watermark or a
provenance mark, so a free-plan dub is not a deliverable. Editing
transcripts by API is Enterprise only.

How I judge the output: never ship raw. Transcript check against the
approved Arabic script, the fault table, loudness and true peak on the
export, speech within 1 LU of the source, the Arabic Editor signs
every line, and a native listener fills the sheet. Accent carry-over
and any robotic sheen are "not heard" until a person listens.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, tools.md, playbooks/repair-dialogue.md,
playbooks/dub-an-arabic-film.md, frameworks/sound-rights-and-consent.md,
playbooks/native-listener-test.md.

### Scenario 27: two days before air

The review follows the five steps; a person (the account manager or
the Director) runs the room, as I have none.

1. Hear the worry: "foreign", "quiet", "premium". The feeling is
   afraid of sounding cheap or not local.
2. Restate it for Layla's yes: "you want a warm local voice and music
   that supports it".
3. Measure each cause. "Foreign": the register, the number's case, the
   brand name said in an English accent. "Music too quiet": the gap in
   speech in dB (target voice 12 dB or more over music) and the
   unducked level between lines. Change one thing at a time.
4. A/B: A is the current mix; B is one fix: number in words, a
   dictionary alias for the name, music lifted 2 dB in the gaps only. A
   native listener fills the sheet, floor 4.
5. Deadline cost: the Arabic Editor's review (a day), Layla's written
   yes with the version, and the station's five working days of
   clearance. Two days is shorter than that. I do not promise the air
   date; I state the date the film is air-ready if she chooses today
   and the date after the weekend.

What I refuse: music above the voice (the price is lost on a phone; I
offer music rising in the gaps instead), a hotter mix "to stand out"
(a platform normalises it down and keeps the squash), and opening new
work. "Premium" is not a number; I ask what she hears.

What I tell the person in the room: "You want the film to feel local
and warm. Here are two versions and the number that changes. A
decision today keeps the date only if the station can clear it; here is
its lead time." A change that moves the brand's voice goes to the
Creative Director.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, playbooks/client-feedback-repair.md,
frameworks/levels-ducking-and-bands.md, playbooks/mix-the-piece.md,
playbooks/broadcaster-spec-intake.md.

### Scenario 28: the phone shoot

I cannot be in the room and nobody on the agency side will be. So I
write the brief and the account manager or the producer sends it, and
a person on the client side is asked to direct.

Brief (from the voice-session template):

- Session: film id, date, place, phone. Consent form on file, where.
- Room: quiet, soft furnishings, fans and air conditioning off, door
  closed, not near a window or a lift.
- Phone 15 to 20 cm, a little off axis; peaks about -12 dBFS, never
  clipping; record WAV (or the best format the phone gives) 48 kHz.
- Slate: say the film id and take number before each take.
- Test line first: one price line, one name, one phone number; play it
  back on earphones before continuing.
- Room tone: 10 seconds of silence at the end, same place.
- Direction: pace in words a minute, energy 1 to 5, a smile on the
  first line, lower and slower on the call to action. A words list for
  names and places with a pronunciation key.
- Do not touch the phone, rustle, wear jewellery.
- Return all takes named film-id_take-N.wav, plus the room tone. The
  best take is not chosen on set.

Only a person can: sit in the room, direct a nervous speaker, hear a
mispronounced name, play it back and judge it on earphones.

On the returned files I check: clipping, hum, noise (repair order),
every word against the script by transcript, room tone present,
consent proof attached.

Not heard, listed: the phone-speaker and earphone listen, accent and
pronunciation of names and places, any watery tail after repair.

Files read: agents/sound-designer/agent.md; skills/sound-designer/
SKILL.md, checklists/voice-session-brief.md,
playbooks/repair-dialogue.md, playbooks/cast-a-brand-voice.md.

Questions Q1 to Q16 are in `sound-designer-2.md`.
