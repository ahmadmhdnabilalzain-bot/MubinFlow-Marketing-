# Arabic and Gulf voice-over and lip-sync

Note (2026-12-24): dated study. Gemini no longer checks Arabic (4mn).

Verdict: **Split, see file**

Gap code: G20 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- Voice tool: ElevenLabs Eleven v4 (Arabic listed), voices from the Voice
  Library whose own sample is Gulf Arabic. On v4 the accent comes from the
  voice sample.
- Voices found by free list calls on 2026-12-10 (accent tag gulf): Hamad
  (Natural Gulf), Misk, Sultan, Dana (Modern Gulf), Yousuf (Cinematic Emirati
  Narrator, used for 14.4 million characters), Mohammed (Emirati), Khalifa
  (Emirati), Maryam Essa (Kuwaiti). Use counts show real use.
- Lip-sync tool: Sync Lipsync 3 in the Higgsfield catalogue: an input video
  plus an input audio; it follows the audio waveform, so it is not tied to a
  language.
- Inputs from the client: the approved script in Arabic, the character or
  speaker image, the brand names and numbers.
1. Script: the copywriter writes; the gulf-reader runs the attested-usage
   check (`docs/briefs/arabic-proof.md`): two blind reads, back-translation,
   two dated Gulf sources per dialect phrase; plain Modern Standard where
   unsettled.
2. Voice: write numbers as words; test one price and one phone number.
Generate 3 takes with 2 voices.
3. Check: Gemini transcribes the audio; the transcript must match the script
word for word; Gemini rates the accent for the named country and flags names
and numbers.
4. Lip-sync: make the silent video of the character, then run Sync Lipsync 3
with the audio; check mouth shape on the transcript beats.
- Limit, said plainly: nobody native listens. The check is the owner decision
  (LEDGER 4cx) and is weaker than a person. A piece for health, finance or
  religion is written in plain Modern Standard. We never tell a client a
  native speaker checked it.

## Evidence

- ElevenLabs shared-voices list, call made 2026-12-10 with
  `language=ar&accent=gulf` and `search=emirati`: the voices above, each with
  a recorded character count over one year.
- ElevenLabs model list, same date: Eleven v4, v4 Turbo, v3, Multilingual v2
  and the voice changer list Arabic.
- sync.so support page on languages:
  https://support.sync.so/articles/4079312867
  It names Arabic among less common languages; sync-3 launch material claims
95+ languages. No official Arabic quality figure was found.
- No dated Gulf sample was heard by us. The first test is PT09.

## Samples viewed (2026-12-10)

- Each sample was watched or heard by Gemini 3.8 Flash at low resolution
  through the relay (viewing only); the lead reads Gemini as a second pair of
  eyes, not a native judge. Faults are Gemini timestamps.

- Link:
  ElevenLabs preview, Hamad - Natural Gulf (voice id E00MM01nXHc0GotrlbTi),
  via the shared-voices list.
  Shows: Short Gulf line, "I am Hamad, my voice talks like your friend".
  Meets the bar: Yes (5 of 5). Gemini transcribed it in Gulf script and placed
  the accent as Kuwaiti. Natural.
- Link:
  ElevenLabs preview, Dana - Modern Gulf (pOXs6KAN1CzLNjepoMnn).
  Shows: Female, Gulf greeting.
  Meets the bar: Yes (5 of 5). Gemini: Khaleeji, Saudi or Kuwaiti, not
  synthetic.
- Link:
  ElevenLabs preview, Yousuf - Cinematic Emirati Narrator
  (WcswLmU3iGeMrhxfWXKN).
  Shows: A documentary line on the UAE.
  Meets the bar: Yes (4.8 of 5). Gemini: Modern Standard with an Emirati tone;
  professional narrator; fits brand-film voice-over.
- Link:
  ElevenLabs preview, Mohammed - Emirati (cWKuRwIA5GW57OPMLC3A).
  Shows: A proverb line.
  Meets the bar: Yes for MSA (5 of 5). Gemini: Modern Standard with a Gulf
  inflection; not dialect.
- Link:
  ElevenLabs preview, Khalifa Emirati (pu898dCezKb5nwKM5RJV).
  Shows: "Peace be upon you, I am Khalifa from the Emirates".
  Meets the bar: No (3 of 5). Gemini: clearly an Emirati accent but a robotic
  rhythm. Do not use.

Result: The voice route is evidenced for Gulf-tinted and Modern Standard
reads, with two voices that sounded natural to Gemini. Gemini is not a native
listener; the check is the attested-usage one. We did not find a pure
Emirati-dialect voice that cleared the bar. Lip-sync: no Arabic sample exists.
sync.so pages list Arabic and claim 95+ languages, and the two public demo
loops (2 s each) show no speech. It stays No route yet until one Arabic clip
is run (PT09). Voice cost is pennies, so that test is cheap.

## Cost per piece

- Voice: 50 Arabic words is about 300 characters: USD 0.02 a take at USD 0.08
  per 1,000.
- Lip-sync price was not quoted by a free call; use `estimate_video_cost`
  before the run. The plan estimate for 4 clips is USD 46.10.

## Built in code (2026-12-10, BG3)

The Arabic route is coded as in G08: transcript diff with Arabic
normalisation (diacritics, alef forms, Eastern digits), lost-figure check,
and the attested-usage record (`unattested`: a phrase needs two dated
https sources, else plain Modern Standard; dialect is blocked for health,
finance and religion). Sync Lipsync 3 is the first candidate: it is the
only one whose pages name Arabic. Its clip limit is not found, so the
planner refuses it until the proof sets one.

## Proof still needed

- Test: one Gulf Arabic line of 20 words (about 8 s) in the Hamad or
  Dana voice, a silent 8 s clip of an invented character, Sync Lipsync 3,
  720p, 9:16; Gemini transcript match plus mouth check. Two attempts.
- Cost (2026-12-10): voice about USD 0.02 a take; Sync USD 0.86 to 1.06
  an attempt: about USD 2.5 in all. Run `estimate_video_cost` first.
- Pass: zero word errors, mouth, teeth, hands 4 of 5 or more.
