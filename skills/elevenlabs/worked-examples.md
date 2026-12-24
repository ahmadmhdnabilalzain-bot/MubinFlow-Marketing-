# Worked examples

Verified: 2026-12-14

Three finished specifications for the fictional clients in
`docs/standards/fixture-clients.md`. Each is what a senior hands to the
person who releases the job. Prices are list prices [S11]; lengths are
estimates until a take is timed.

## Example 1: Rimal Roastery, 15-second reel voice-over and bed

Job: an Instagram reel for the roast-to-door promise. Voice-over in
English; a quiet music bed; one small sound.

Voice-over request (adapter, `kind: voice`):
- Model `eleven_v4`; language `en`; form standard; mp3.
- Voice: the voice id the brand voice owner (Layla, the client)
  approved; the client supplies the id. No clone is made.
- Seed 11; one call, a second only for a named cause.

Script (258 characters, tags included):

```text
[warm, unhurried] Most coffee waits months on a shelf. Ours doesn't.
We roast in Al Quoz, pack the same day, and deliver across the UAE
within five days of roasting. [softly] Open the bag, and you will know
the difference. Rimal Roastery. Fresh to your door.
```

Why it works: three spoken facts the fixture states (roast in Al Quoz,
delivery across the UAE, five days from roast to door); two tags, one
at the head and one before the quiet line; short sentences; no digits;
the brand name last [S8]. "Pack the same day" is not in the fixture:
it needs the client's confirmation before use.

Cost: 258 characters = USD 0.021 at USD 0.08 per 1,000 [S11]; about
AED 0.08 at the fixed rate [unverified].

Music bed (our own site and tests only, never a client piece [S12];
`kind: music`):
`music_v2_5`, instrumental, 15 s (the adapter takes the length in seconds),
prompt: "Warm lo-fi hip-hop, 88 BPM, dusty drums, soft electric piano, no
vocals, light and unhurried, start with just drums for one bar, then piano"
[S20][S5]. Cost: USD 0.15 for one whole minute if rounded up [S11].

Sound: `eleven_text_to_sound_v3`, 1.0 s: "Soft airy whoosh into a
warm ceramic cup set down on a wooden table" [S6]. USD 0.12.

Checks: transcript match (Scribe), true peak below -1 dBTP, music 12 to
18 dB under voice [judgment]; the word timing shows the stress on
"Ours doesn't" and the final line. Rights: paid plan, Exhibit A allows social
use; no generated music goes into a client piece.

## Example 2: Daleel Home Care, 20-second Arabic ad read (MSA)

Job: a short audio ad for Abu Dhabi and Al Ain before the summer peak. Arabic
voice-over in Modern Standard Arabic, a calm professional tone. Daleel is a
service business; the client (Khalid) releases the final file (release level,
LEDGER 4a) after the attested-usage voice step.

Request: `eleven_v4`; language `ar`; form standard (the adapter refuses Gulf
form); mp3; a voice whose first line passed the attested-usage voice step (see
[arabic-and-gulf.md](arabic-and-gulf.md)).

Script, 147 characters, no tags:

```text
هل تعطّل مكيّفك في عزّ الصيف؟ فنيّو دليل للصيانة المنزلية في أبوظبي
والعين جاهزون لخدمتك. اتصل بنا الآن، وسنحجز لك موعدًا يناسبك.
دليل، لراحة بيتك.
```

Gloss: "Has your air conditioner failed in the height of summer? Daleel
Home Care's technicians in Abu Dhabi and Al Ain are ready to serve you.
Call us now and we will book you an appointment that suits you. Daleel,
for your home's comfort."

Notes for the automated readers: the brand name is written in Arabic letters; no
digits; no price or time promise (the client's capacity limits marketing;
nothing here promises an arrival time) [judgment]; the final line is the
sign-off. The reader panel (Gulf and back-translation readers) confirms that
"دليل" is said as the family says it and that the register suits Abu Dhabi
customers.

Cost: 147 characters = USD 0.012 [S11]. Marketing is
slowed when technician capacity is full: the audio is held, not re-made.

Release: the attested-usage voice step, then Khalid. The agent marks the file
`passes measures, needs voice step` until the step passes; the client
then releases.

## Example 3: Tharwa Advisory, 12-second LinkedIn audio clip

Job: a voice-over for the managing partner's post about tax dates. No
promise of an outcome; no dated claim in the audio (dates change), so
the clip points to a discovery call [judgment].

Script (184 characters):

```text
Corporate tax and VAT dates move. Our team tracks them so you can run
your business. Tell us about your company on a discovery call, and we
will tell you what applies. Tharwa Advisory.
```

Pronunciation: "Tharwa" begins with a soft "th"; if the voice says it
with a hard t, respell to "Thar-wa" for a take and keep the respelling
in the glossary [S8][judgment]. No clone of Hessa's voice is made, with consent
or without (see [terms-and-rights.md](terms-and-rights.md))
[S14].

Cost: 184 characters = USD 0.015 [S11].

Checks: transcript match on "VAT" and "Tharwa"; the reader panel confirms the
sentence makes no tax claim, and the client releases it; the client's tax
content rules (accurate and dated) apply to anything longer than this clip.

## Choosing, as the examples show

- Which example to copy: the English reel (1) for a short brand line
  with a bed; the Arabic ad read (2) for any Arabic line, which always
  goes through the reader panel; the advisory clip (3) for a short,
  sober line with a pronunciation respelling and no dated claim. A
  long read is not shown here: see [speech request](speech-request.md)
  for splitting and stitching.
- Seed: one call with a recorded seed, written next to the file; a new
  seed only with a named cause.
- Tags or none: tags for a warm consumer line on v4; none for a sober
  advisory or clinic read, as example 3 does.
- What not to copy: the figures and claims in the scripts, which belong
  to the fixture clients; a real client's script uses only that
  client's approved facts.
- Not suited: using an example's voice id; the client supplies the id.

## Traps

- Copying an example's settings to a different voice or language;
  they were set for that voice and need a fresh read-back check.
- Treating the invented businesses' figures as prices; the prices
  are in [pricing and quotas](pricing-and-quotas.md) and change.
- Skipping the dictionary on a brand name because the example read
  it well once.
