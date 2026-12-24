# Recipes by piece

Verified: 2026-12-10

Each recipe names the route, the settings that matter, and the check.
Figures are from the cited pages or marked as judgment. The adapter
route is stated where it limits the recipe (see
[adapter-and-gaps.md](adapter-and-gaps.md)).

## 1. Short reel voice-over (English, 10 to 20 s)

- Route: speech, `eleven_v4`, an approved voice, mp3 44.1 kHz [S1][S2].
- Script: 150 to 300 characters; one claim per sentence; numbers
  spoken; at most two tags [S8][judgment].
- Take plan: one call at the brief's settings, seed recorded; a second
  only for a named cause ([voice-settings.md](voice-settings.md)).
- Check: transcript match, peak, pace; the word timing shows stress on
  the offer and the brand name.
- Cost: under USD 0.03 a take at USD 0.08 per 1,000 characters [S11].

## 2. Arabic ad read (MSA, 15 to 30 s)

- Route: speech, `eleven_v4`, `language_code` `ar`, a voice approved for
  the form [S1][S2][S10].
- Script: numbers as words; brand name tested; one short sentence per
  breath (see [arabic-and-gulf.md](arabic-and-gulf.md)).
- Release: the attested-usage voice step passes before anything leaves the team.

## 3. Phone or IVR prompt

- Route: speech with a telephony format, `ulaw_8000` or `alaw_8000`,
  or pcm at 8 kHz or 16 kHz [S2]. The adapter makes mp3 only; the client
  converts it for their phone system.
- Script: complete sentences, no tags, short menu options, digits spoken
  one by one with commas [S8][judgment].
- A phone prompt is not a service we sell: advice only. The adapter
  offers no Flash model.
- Effects: reverb and pan are refused on ulaw, alaw and pcm outputs
  [S2]; whether a filter preset works on them is not stated, so test.

## 4. Explainer narration (60 to 180 s)

- Route: speech, `eleven_v4`; the adapter offers no other speech model
  [S1].
- Split into pieces under 1,500 characters, stitch with
  `previous_text` and `next_text` [S2][judgment].
- Check: loudness continuity across joins; re-take a piece, not the
  whole.

## 5. Two-voice conversation ad

- Route: dialogue endpoint, `eleven_v4` named, distinct voices, under
  2,000 characters [S15]. See [dialogue.md](dialogue.md).
- Not available in the adapter today: ask for a change request.

## 6. Client testimonial from a phone recording

- Route: isolation to clean the recording [S16]; a transcript for
  captions with Scribe [S22]; never re-voice a real person's testimonial
  without their written consent [S14].
- Check: remove only noise; keep the speaker's natural room feel low
  enough to cut with the picture.

## 7. Brand sting or bed

- Route: music, `music_v2_5`, an instrumental flag, a length set in the
  prompt call [S5]. Briefs in [music-craft.md](music-craft.md).
- No client piece carries it until a Scale plan or above is in place
  ([terms-and-rights.md](terms-and-rights.md)) [S12].

## 8. Ambience loop

- Route: sound, `eleven_text_to_sound_v3`, `loop: true`, up to 30 s
  [S7]. Prompt with place, sound sources and distance [S6].
- Check: seam test; an ambience sits 18 to 24 dB under speech
  [judgment]. Music is different: 12 to 18 dB, never under 12.

## 9. UI or product sound set

- Route: several sound calls, each 0.5 to 2 s, from one prompt style
  ("Single crisp soft tap on glass screen") [S6].
- Keep a naming sheet: prompt, duration, take number, seed not available
  for sound (the adapter refuses it) [judgment].

## 10. Voice change for a presenter

- Route: voice changer with a designed or library target voice and a clean
  take [S17]; never a real person's voice, consent or not. In the code
  (`eleven-convert.ts`): run it through the router.

## 11. Captions for a generated voice-over

- Route: Scribe word times on the final mix. Speech with timestamps and
  forced alignment are not called by the adapter [S24][S23].

## Choosing between routes (decision rules)

1. The brief needs a real person's own voice: record the person; never
   clone it [S14].
2. A face speaks on screen: no lip-sync tool moves a mouth on a finished
   clip. Muse Video 2 or Happy Wan makes the speech in the shot with the
   recorded voice, or it is voice-over.
3. A line must be legally exact (tax, health, price): use plain speech
   with minimal tags; an automated check covers every word [judgment].
4. Under a tight budget: shorten the script; the delivered file is made
   on `eleven_v4` [S11][judgment].

## Traps

- Recipe 3 (phone prompt): sample rate and format must match the
  telephone system; check before rendering.
- Recipe 7 and 8: set the length; unset, the model picks it and the
  bill follows [S5][S7].
- Recipe 5: a dialogue script with too many tags drifts; see
  [dialogue](dialogue.md).
- Recipe 10: a voice change keeps the source's timing and faults; a
  weak recording stays weak.
