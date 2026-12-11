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
- Arabic: `ar` and one dialect, `ar-EG` (Egyptian). No Gulf, Emirati or
  Saudi tag. Treat a Gulf dub as untested: plan a native listen before
  delivery. Hindi, Urdu, Persian, Tagalog and English variants are
  listed, useful for UAE audiences.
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
- Price: USD 2.20 a minute of source per target language (v2, API page,
  2026-12-11); failed v2 jobs are not charged. v1 is USD 0.50 a
  minute, or 0.33 watermarked (pricing page, 2026-12-11). Transcript
  editing through the API is Enterprise only; free plans are
  watermarked.

## ElevenLabs voice changer

- Use it for: speech or singing in another voice (`voice_id`, cloned or
  designed), with `remove_background_noise` for field recordings. Avoid
  it for an Arabic or Gulf accent: the accent list is American, British,
  Australian, Canadian, Indian, Nigerian, Scottish, South African.
- `eleven_voice_changer_v2` is the default (48 kHz out; ask for
  `wav_48000`). v2 controls: `voice_changer_mode`, `pitch_shift_
  semitones` (singing), `accent_strength`, `melody_strength`,
  `cadence_strength` (cadence changes length). A control for the wrong
  mode is an error.
- Segment at most 5 minutes; copyrighted music is rejected (400).
- Credits: 1,000 characters a minute. Dollar rate for the API: not read;
  USD 0.12 a minute (pricing page, 2026-12-11).
- Languages: Arabic (Saudi Arabia, UAE) is on the v1 list of 29; the v2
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
  (beards, teeth), `lipsync-1.9.0-beta`, `react-1`.
- Prices per second at 25 fps, range by plan (Sync docs): lipsync-1.9
  0.02 to 0.025; lipsync-2 0.04 to 0.05; lipsync-2-pro 0.067 to 0.083;
  sync-3 0.107 to 0.133. Use the Estimate Cost endpoint before a call.
  Failed jobs are not charged; with `cut_off` the shorter of video and
  audio is billed.
- Options: `temperature`, occlusion and `reasoning_enabled` apply to the
  lipsync-2 family only; `reasoning_enabled` true on sync-3 returns 400.
  `sync_mode` `cut_off` trims audio; `bounce` loops the video.
- Final states: COMPLETED, NO_OP (nothing synced; output equals input),
  FAILED, REJECTED. Treat NO_OP as a fault to inspect, not a delivery.
- Limits: video 1 minute (Hobbyist) up to 30 minutes (Scale); free
  account 3 video jobs a month at 15 seconds. Hobbyist output is
  watermarked. Long video on lipsync-2 splits into 30 to 40 second
  parts; cut at scene changes first.
- lipsync-2 and -pro need real speaking motion in the source; still
  frames get nothing. Dubbing inside Sync (`dubParams`) takes one video
  only; whether `ar` is in its list: not found. For Arabic, make the
  audio elsewhere and send it as plain audio.

## Refuse before the call

- No moving mouth for lipsync-2 or -pro; several faces and no speaker
  choice; video longer than the plan; a dub language outside the list;
  more than three dubbing jobs in flight; a source over 3 GB.
- Arabic and Gulf speech through Sync: no sample was seen on any page.
  Judge mouth, teeth and timing on a real clip before promising it.
