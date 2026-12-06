# Applied sample 2: Rimal Roastery 15-second reel (unit V1)

A vertical advert for Instagram Reels, TikTok and YouTube Shorts, drawn
entirely in code, in two files (English and Arabic). Not for release. Made
from the packs as the product's agents would, then measured.

## Where things are

- `docs/` the documents, in order 01 to 11, plus `licences.md`.
- `src/` Remotion source (`Reel.tsx`, `scenes/`, `draw/`), `src/audio/`.
- `public/fonts/` the two open-licence families and their licences.
- `tools/` render, measurement and sheet tools.
- `out/` the two masters, `contact-sheet.png`, `measurements.json`.

## Commands (from this folder, after `npm ci`)

```
node tools/type-ratio.cjs                  # Arabic to Latin ratio
node tools/master.mjs work/audio -14.2     # build the sound and set its level
node tools/render.mjs both                 # render, mux and encode both files
python3 tools/measure_pic.py en            # picture measures (also: ar)
python3 tools/measure_audio.py en          # sound measures (also: ar)
python3 tools/text-jobs.py && node tools/jobs.mjs work/jobs.json
python3 tools/measure_text.py              # text size, contrast, zone
python3 tools/assemble.py                  # joins them: work/measurements-pre.json
python3 tools/contact.py en                # contact sheet
```

Remotion renders with Chromium at `/opt/pw-browsers/chromium` in headless
mode. Python needs numpy and Pillow. FFmpeg 6 or later.

## Honest limits

- The pouch, stamp, cup, door and van are drawn stand-ins for the
  client's photographs and files. The logotype and wordmark are set in the
  brand fonts as stand-ins.
- Nobody has watched or heard this. Smoothness, feel and sound are
  `viewer-or-person`; Arabic lettering is `person to confirm`.
- Fixture client; no claim of compliance, certification or regulator
  acceptance is made anywhere.

## Notes on the record

`docs/10-check-report.md` was written from `out/measurements.json` by a
throwaway script that is not kept; its rows and numbers are in the file.
The decision log of the final run: before and after numbers for the three
weakest lines are in `docs/12-scorecard.md`. Documents in `docs/` are tables
and may exceed 80 columns; source files do not.

## What only a person or a viewer model can do (read before the scorecard)

The scorecard in `docs/12-scorecard.md` is the maker's and **is not a pass**.
Two things cannot be done by this code and are open:

1. **Hear the sound.** The sound was designed and measured in code (level,
   peaks, cue timing) but nobody or no model has listened to it. A viewer's
   report or a person must confirm it sounds right and that nothing grates,
   and a person must give the final listen before any paid use. Until then
   the audio area is `not scored`.
2. **Confirm the Arabic lettering.** A person who reads Arabic must confirm,
   on the rendered frames, that the letters join, the shadda and the full
   stop sit right, the digit order is right, and the lines read naturally to
   a Gulf reader, including the new action line. Until then every Arabic
   row is `person to confirm`.

Also open for a person: the client's packshot and files to replace the drawn
stand-ins, and the compliance sign-off on the claims log.
