# Live run: a Swiss type grid film, sound tied to clips (2026-12-23)

Invented business: Tarsh Advisory, Abu Dhabi (open days). Built from the
"Swiss type grid" entry in
`skills/motion-design/library/styles/type-and-screen.md`: one sans, one
accent, every block on the left column line, 12-frame rises with a
3-frame stagger, poster held to the end.

Run from the repository root (`cream.png` is a flat ground):

    pnpm install && (cd packages/studio && pnpm run assets)
    ffmpeg -f lavfi -i color=c=0xf3efe6:s=1080x1920 -frames:v 1 \
      packages/studio/assets/media/cream.png
    cd packages/studio
    npx tsx src/cli.ts render \
      ../../docs/proofs/three-video-sources/tarsh-open-days.json \
      <out>/v1.mp4
    # render tarsh-open-days-moved.json to <out>/v2.mp4, then, from the
    # root:
    npx tsx docs/proofs/three-video-sources/move-one-clip.mts <out>

The films are not kept in the repository.

## Measured (not heard: no person listened)

- v1: 270 frames, 9.0 s, -14.2 LUFS, true peak -1.4 dBTP.
  v2: -14.2 LUFS, -1.3 dBTP.
- The "date" clip moved 0.5 s. Its sound moved 0.5 s; the bed and the
  other three sounds kept their time and their bytes; the frozen bed
  check named nothing (`move-result.json`).
- Mix v1 minus v2, RMS per 0.5 s window: -33 to -18 dB only from 2.5 to
  4.5 s (where the moved sound sat and sits); -43 dB or lower elsewhere
  (the two loudness passes).
- Film-reading commands on v1: 0 cuts (one continuous poster), mean
  luma 211.5, mean saturation 5.8. The 0.1 s peak method found the
  accents at 0.4 s and 6.8 s and missed the two soft ones under the bed.
- Frames looked at (0.7 s, 4.0 s, 8.8 s): the column line holds, no
  overlap, accent only on the rule and the dates.
