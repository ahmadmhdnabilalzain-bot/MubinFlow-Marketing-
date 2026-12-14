# Dubbing, voice changer, isolator and lip-sync from the makers

ElevenLabs read from its docs and API pricing page, Sync from sync.so/
docs, both 2026-12-11. "Not found" means the pages do not state it.
Dollar rates marked "unconfirmed" were not re-seen on the maker's page
and are being re-read; quote them as estimates. Back to
[makers-finish.md](makers-finish.md).

## ElevenLabs dubbing

- Use it for: translating a finished film's speech, 90 or more languages
  (BCP-47 tags), background sound kept. Avoid it for live dubbing (not
  available), 5.1 audio (not kept; stereo at most on v2) and Gulf
  dialect.
- Arabic: v1 lists `ar` only; v2 lists `ar` and one dialect, `ar-EG`
  (a non-Gulf locale) (finish-eleven.md, 2026-12-11). No Gulf or Emirati tag.
  Treat a Gulf dub as untested: plan the speech-to-text read-back and
  the reader panel before delivery. Hindi, Urdu, Persian, Tagalog and
  English variants are listed, useful for UAE audiences; each language
  needs its own listener. The page lists 90 or more languages: read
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
- Higgsfield alternative: the connector lists video `dubbing`, by
  ElevenLabs or Seed Audio 1.5, 30 languages including Arabic (`ara`)
  (`higgsfield/audio-models.md`, read 2026-12-11). Seed Audio 1.5
  `video_translation` also takes glossaries and a custom SRT. Credit
  cost: not found. Arabic is listed, never heard on a Gulf voice:
  prove one clip by read-back first. Brand voice still goes direct
  to ElevenLabs [judgment].
- Cloning strength 0 to 10 (app default 7); higher can carry the source
  accent into the new language.
- Price: USD 2.20 a minute of source per target language (v2, API page,
  2026-12-11); failed v2 jobs are not charged. v1 is USD 0.50 a
  minute, or 0.33 watermarked (pricing page, 2026-12-11). Transcript
  editing through the API is Enterprise only; free plans are
  watermarked.

## ElevenLabs voice changer

- Use it for: speech or singing in another voice (`voice_id`, cloned or
  designed), with `remove_background_noise` for field recordings. Avoid
  it for an Arabic or Gulf accent: the accent list holds no Arabic or
  Gulf accent.
- `eleven_voice_changer_v2` is the default (48 kHz out; ask for
  `wav_48000`). v2 controls: `voice_changer_mode`, `pitch_shift_
  semitones` (singing), `accent_strength`, `melody_strength`,
  `cadence_strength` (cadence changes length). A control for the wrong
  mode is an error.
- Segment at most 5 minutes; copyrighted music in the file is
  rejected (400): strip the track or clear it first.
- Credits: 1,000 characters a minute. Dollar rate for the API: not read;
  USD 0.12 a minute (pricing page, 2026-12-11).
- Languages: Arabic (with a UAE variant) is on the v1 list of 29; the v2
  list is not found.

## ElevenLabs voice isolator

- Removes ambient sound, reverb and interference; files to 500 MB or one
  hour. Price USD 0.12 a minute on the API page (2026-12-11).

## Sync lip-sync

- Use it for: moving the mouth to new audio. Takes a video (sync-3 also
  one still face) plus audio or text. Avoid it for animals and
  non-human faces, tiny faces, hidden mouths, and several faces with no
  speaker choice.
- Route: `POST https://api.sync.so/v2/generate`, header `x-api-key`. Use
  an `Idempotency-Key` (1 to 128 characters) for safe retries; kept 7
  days.
- Models: `sync-3` (default for organisations made from 6 April 2026;
  whole shot, handles hands and microphones, profiles, 95 or more
  languages), `lipsync-2` (plain talking heads), `lipsync-2-pro`
  (beards, teeth; both work in independent 2-second chunks),
  `lipsync-1.9.0-beta`, `react-1`.
- Prices per second at 25 fps, range by plan (Sync docs): lipsync-1.9
  0.02 to 0.025; lipsync-2 0.04 to 0.05; lipsync-2-pro 0.067 to 0.083;
  sync-3 0.107 to 0.133. Use the Estimate Cost endpoint before a call.
  Prices hold at 25 fps only: they are per output frame, so a 20 s
  clip at 25 fps is about USD 2.14 to 2.66 on sync-3 and USD 0.80 to
  1.00 on lipsync-2 (derived from the rates above). Failed jobs are
  not charged; with `cut_off` the shorter of video and audio is billed.
- Speaker choice: never let it guess. Use `auto_detect`, or
  `coordinates` with a `frame_number` to point at the face (a still
  with several faces needs `coordinates` at frame 0), or `segments`
  with `lipsync` false for the span where the wrong face is on show.
  Fall-back: crop to one face or cut away (finish-sync.md, 2026-12-11).
- Options: `temperature`, occlusion and `reasoning_enabled` apply to the
  lipsync-2 family only; `reasoning_enabled` true on sync-3 returns 400.
  `sync_mode` `cut_off` trims audio; `bounce` loops the video.
- Final states: COMPLETED, NO_OP (nothing synced; output equals input),
  FAILED, REJECTED. Treat NO_OP as a fault to inspect, not a delivery.
  Lip sync on a NO_OP is not charged; speech made from text and
  dubbing are. Before 17 December 2026 API jobs end COMPLETED with the
  video unchanged: whether those are billed is not found, so read
  Get Generation Costs on one (finish-sync.md).
- Limits: video 1 minute (Hobbyist) up to 30 minutes (Scale); free
  account 3 video jobs a month at 15 seconds. Hobbyist output is
  watermarked. Long video on lipsync-2 splits into 30 to 40 second
  parts; cut at scene changes first.
- lipsync-2 and -pro need real speaking motion in the source; still
  frames get nothing; animals, non-human faces and a face too small
  are limits, and profile views suit sync-3 only.
  Dubbing inside Sync (`dubParams`) takes one video
  only; whether `ar` is in its list: not found. For Arabic, make the
  audio elsewhere and send it as plain audio.

## Refuse before the call

- No moving mouth for lipsync-2 or -pro; several faces and no speaker
  choice; video longer than the plan; a dub language outside the list;
  more than three dubbing jobs in flight; a source over 3 GB.
- Arabic and Gulf speech through Sync: no sample was seen on any page.
  Judge mouth, teeth and timing on a real clip before promising it.

## Choosing

- ElevenLabs dubbing v2: translate a finished film's speech; the Gulf
  accent stays unproven; plan a read-back and the reader panel.
- Voice changer v2: make one voice sound like another; no Gulf accent
  offered.
- Sync `sync-3` for hard shots, `lipsync-2` for plain talking heads.
Near alternative: re-record in Gulf Arabic with a native speaker; the
only route that holds the accent when it matters.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
