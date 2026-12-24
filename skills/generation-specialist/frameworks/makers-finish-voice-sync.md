# Dubbing, voice changer and isolator from the makers

ElevenLabs read from its docs on 2026-12-11. "Not found" means the pages
do not state it. Back to
[makers-finish.md](makers-finish.md).

## ElevenLabs dubbing

- Use it for: translating a finished film's speech, 90 or more languages
  (BCP-47 tags), background sound kept. Avoid it for live dubbing (not
  available), 5.1 audio (not kept; stereo at most on v2) and Gulf
  dialect.
- Arabic: v1 lists `ar` only; v2 lists `ar` and one dialect, `ar-EG`
  (a non-Gulf locale) (finish-eleven.md, 2026-12-11). No Gulf or Emirati tag.
  Treat a Gulf dub as untested: plan the speech-to-text read-back and
  the Arabic gate (4me) before delivery. Hindi, Urdu, Persian, Tagalog and
  English variants are listed, useful for UAE audiences; each language
  needs its own read-back. The page lists 90 or more languages: read
  the live list before promising a language beyond these (re-read
  before quoting).
- Flow (v2): create a project with one source, wait for the source to be
  `ready`, add one target per language, poll, download. One language is
  charged on creation; if a language fails, add it again to the same
  project. The older one-call `POST /v1/dubbing` is deprecated: avoid.
- Limits: source up to 3 GB by API (1 GB and 180 minutes in the app); 32
  speakers; three jobs at once on self-serve plans (`too_many_
  concurrent_requests`). The output link lasts about an hour.
- Output is a preview, usually 1080p: download the dubbed audio and lay
  it over the original film.
- Cloning strength 0 to 10 (app default 7); higher can carry the source
  accent into the new language.

## ElevenLabs voice changer

- Use it for: speech or singing in another voice (`voice_id`, designed or
  library; never a clone), with `remove_background_noise` for field
  recordings. Avoid
  it for an Arabic or Gulf accent: the accent list holds no Arabic or
  Gulf accent.
- `eleven_voice_changer_v2` is the default (48 kHz out; ask for
  `wav_48000`). v2 controls: `voice_changer_mode`, `pitch_shift_
  semitones` (singing), `accent_strength`, `melody_strength`,
  `cadence_strength` (cadence changes length). A control for the wrong
  mode is an error.
- Segment at most 5 minutes; copyrighted music in the file is
  rejected (400): strip the track or clear it first.
- Languages: Arabic (with a UAE variant) is on the v1 list of 29; the v2
  list is not found.

## ElevenLabs voice isolator

- Use it for: cleaning a field recording's speech before a dub or a voice
  change. Limits: not found on the pages read for this file.

## Choosing

- ElevenLabs dubbing v2: translate a finished film's speech; the Gulf
  accent stays unproven; plan a read-back and the Arabic gate (4me).
- Voice changer v2: make one voice sound like another; no Gulf accent
  offered.
Near alternative: re-record the line; the route that holds the accent
when it matters.
