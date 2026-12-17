// Licence and README text for every pack. Our own words: the sounds
// are original, made by code in this repository, and dedicated to the
// public domain in the CC0 style so a client may use them freely.
import { TARGETS } from "./targets.mjs";

export const LICENCE = `MubinFlow Sound Library: licence

Every sound in this pack was made by code written in the MubinFlow
marketing repository, from oscillators, noise and filters. No
recording, sample or third-party sound is used in any file.

To the extent the law allows, MubinFlow dedicates these sounds to the
public domain under the terms of CC0 1.0 Universal
(https://creativecommons.org/publicdomain/zero/1.0/): you may copy,
change, publish and use them for any purpose, commercial or not, with
no need to ask and no need to credit.

The sounds are given as they are, with no promise that they suit a
purpose. This licence makes no claim of certification or approval by
any body.
`;

export function readme(kind, rows) {
  const t = TARGETS[kind];
  const lines = rows.map((r) => `| ${r.slug} | ${r.seconds.toFixed(2)} `
    + `| ${r.lufs} | ${r.truePeakDb} | ${r.tags.join(", ")} |`);
  return `# ${kind}: ${rows.length} original sounds

${t.use}.

## What is in the pack
- \`<name>.wav\`: 16-bit mono, 44.1 kHz.
- \`<name>.mp3\`: 192 kbit/s, the same sound.
- \`<name>.png\`: cover picture, the sound's own waveform.
- \`index.html\`: a page that shows every cover and plays each sound.
- \`LICENSE.txt\`: CC0 style, ours.

## Loudness
Target ${t.lufs} LUFS integrated, true peak at most ${t.tp} dBTP,
within ${t.tol} LU unless the peak ceiling held a sound lower (the row
says \`limited\`). A clip under 0.4 s cannot take an integrated
loudness, so each clip is measured padded with silence to one second.

## Sounds
| name | seconds | LUFS | true peak dBTP | tags |
|---|---|---|---|---|
${lines.join("\n")}
`;
}
