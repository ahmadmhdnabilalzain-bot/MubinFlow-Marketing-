# Arabic and Gulf voice-over and lip-sync

Verdict: **Route with a limit**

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

## Cost per piece

- Voice: 50 Arabic words is about 300 characters: USD 0.02 a take at USD 0.08
  per 1,000.
- Lip-sync price was not quoted by a free call; use `estimate_video_cost`
  before the run. The plan estimate for 4 clips is USD 46.10.
