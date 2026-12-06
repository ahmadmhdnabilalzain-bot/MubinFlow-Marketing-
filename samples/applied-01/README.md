# applied-01: the Rimal Roastery reel, made from the packs

One 15 second vertical advert (Instagram Reels, TikTok, YouTube
Shorts), motion graphics, English and Arabic on screen, with a
synthesised sound bed and spot effects. Everything is drawn and
synthesised in code. Documents are in `docs/` (01 to 11, then
`licences.md`), source in `src/`, tools in `tools/`, output in `out/`.
This is a sample made by a worker for the lead (unit V0); it is not
released and nothing in it is a claim of compliance.

## Outputs
- `out/rimal-reel-master.mp4`: the master and the file for all three
  destinations (3.3 MB).
- `out/contact-sheet.png`: twelve frames across the piece.
- `out/measurements.json`: every measurement of the export.

## Run it again (Node 22, FFmpeg 6, Python 3 with NumPy and Pillow)
```
cd samples/applied-01
npm install                       # not part of the pnpm workspace
node src/audio/build.mjs out/work # stems: music.wav, sfx.wav
node tools/mix.mjs                # mix, bus compressor, loudness gain
node tools/render.mjs video out/work/picture.mov   # ProRes 422
./tools/encode.sh                 # H.264 + AAC master
./tools/measure.sh                # probe, loudness, frames, text boxes
python3 tools/contact.py out/rimal-reel-master.mp4 out/contact-sheet.png
node tools/copycheck.mjs          # on-screen strings against the copy
node tools/contrast.mjs           # contrast ratios and derived tones
node tools/render.mjs stills out/work/st 0 60 150   # chosen frames
```
`tools/render.mjs` uses the headless Chromium at
`/opt/pw-browsers` (set `CHROMIUM` to change it). The render is
deterministic: the same inputs give the same picture; the noise
generators in `src/audio/` are seeded.

## Where things are
- `src/copy.json`: every on-screen string (checked against 02 and 05).
- `src/theme.ts`: colours, shot boundaries (frames), easing.
- `src/scenes/S1.tsx` to `S6.tsx`: the six shots. `src/Card.tsx`: the
  bilingual card. `src/shapes.tsx`, `src/props.tsx`: bean, stamp, mark,
  bag, box, door.
- `src/audio/`: `dsp.mjs`, `voices.mjs`, `music.mjs`, `sfx.mjs`.
- The stamp date (MON 07.12) is a data field in `src/copy.json`.
