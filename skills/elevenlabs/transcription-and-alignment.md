# Transcription and alignment

Verified: 2026-12-14

Used to check generated audio, to make captions, and to cut film to a
voice. The product's code calls speech to text with `scribe_v3` today and
not forced alignment or timed speech (see
[adapter-and-gaps.md](adapter-and-gaps.md)); those need a change
request first.

## Speech to text

`POST /v1/speech-to-text` is multipart [S22].

- Models: `scribe_v3` (most accurate for recorded audio; secondary
  languages, number format), `scribe_v2`, `scribe_v2_medical`;
  `scribe_v3_live` and `scribe_v2_realtime` are for streaming [S1][S22].
- `model_id` is required. `file` (100 ms minimum, under 5 GB) or
  `source_url` or the deprecated `cloud_storage_url`; give exactly one
  [S22].
- `language_code`: ISO 639-1 or 639-3; improves accuracy if known,
  detected if absent [S22]. `secondary_language_codes`: mixed-language
  audio, `scribe_v3` [S22].
- `timestamps_granularity`: `word` or `character` [S22].
- `diarize`, `num_speakers` (maximum 32), `diarization_threshold` [S22].
- `tag_audio_events`, `no_verbatim`, `numbers_format` (`digits` or
  `words`, `scribe_v3`) [S22].
- `keyterms`: up to 1,000, each up to 50 characters and five words;
  20 per cent surcharge, and a 20-second minimum bill above 100 terms
  [S22].
- `transcript_edit`: a natural-language instruction up to 2,000
  characters; 30 per cent surcharge [S22].
- `detect_speaker_roles`: 10 per cent surcharge [S22].
- `use_multi_channel`: up to 5 channels, each billed at full duration
  [S22].
- `entity_detection`, `entity_redaction`: PII, PHI, PCI and more [S22].
- `webhook`: asynchronous result; the call returns 202 [S22].
- `enable_logging=false`: zero retention, enterprise only [S22].
- Price USD 0.20 an hour batch, per second with no minimum [S11].

Scribe v3 does diarisation up to 32 speakers and takes up to 1,000
keyterms; the page lists 90+ languages [S1].

## Forced alignment

`POST /v1/forced-alignment` takes `file` (under 1 GB) and `text` and
returns `characters` and `words` with timings, and a `loss` score for
the whole alignment [S23]. Diarisation is not supported. Use it to time
captions from a known script; a high `loss` means the text and audio
differ, so listen before trusting the timings [S23][judgment].

## Speech with timing

`POST /v1/text-to-speech/{voice_id}/with-timestamps` returns
`audio_base64`, character `alignment` of the original text and
`normalized_alignment` of the text as spoken [S24]. It takes the same
body as plain speech; wav is allowed here [S24]. The stream endpoint
lists no wav formats [S25]. For a spoken number, the normalised
alignment is the one that matches the audio.

## Checking a generated line (procedure)

1. Transcribe the file with `scribe_v3` and the right `language_code`.
2. Compare the words with the script; list each substitution, drop and
   insertion.
3. A name or number difference is a failed take; a filler or tag word
   that was spoken is a failed take.
4. For Arabic, transcribe both with and without `language_code` and
   compare: a changed result means the model is unsure of the speech
   [judgment].
5. Record the word error count next to the file. Zero on names and
   numbers is the bar; the rest is for the reader panel [judgment].

Transcription proves the words, not the delivery; the reader panel judges tone
(see [judging-output.md](judging-output.md)).

## Captions

Align the final script to the final mix, not to the raw voice track.
Break lines at 32 to 42 characters for English and 28 to 36 for Arabic
[judgment]; the shared packs hold the format rules.

## Traps

- Sending `keyterms` on every call: each use adds a 20 per cent
  surcharge, and above 100 terms a 20-second minimum bill; add terms
  only for brand and place names that the first pass got wrong.
- `transcript_edit` and `detect_speaker_roles` on a plain caption job:
  30 and 10 per cent surcharges for work the caption does not need.
- `use_multi_channel` on a stereo file that is really one mic twice:
  billed for each channel at full duration.
- Trusting `loss` as a pass: a low score says the text matches the
  audio, not that the words are right for the client.
- Captions timed from the raw voice track: music and effects shift
  the cut; align to the final mix.

## Choosing

- Check a line made here: scribe_v3 with the right `language_code`,
  names and numbers as the bar; no diarisation, no surcharges.
- Captions for a spot made here: speech with timing, since the
  alignment arrives with the audio (see [speech request](speech-request.md)).
- Captions for client footage with a known script: forced alignment;
  without a script: Scribe with `timestamps_granularity: word`.
- An interview with several speakers: Scribe with `diarize` and the
  number of speakers if known; roles only if the client wants them.
- Gulf Arabic captions: transcribe with and without the language code,
  and have the Arabic editor read the lines; no page promises Gulf
  accuracy, so do not quote a rate to a client.
- Medical or regulated speech: `scribe_v2_medical` only after
  [terms and rights](terms-and-rights.md) and the compliance pack
  allow the audio to leave; entity redaction does not replace consent.
