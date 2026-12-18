// A readable page of one motion note: node render-page.mjs <note.json> <out.md>
import fs from 'node:fs';
import { readNote, SECTIONS } from '../../tools/lib/motion-notes.mjs';

const [file, out, title] = process.argv.slice(2);
const sha = file.split('/').pop().replace('.json', '');
const n = readNote(sha);
const m = n.measured;
const lines = [`# ${title}`, '', `Note ${sha}; ${n.words} words; ${n.model}; ${n.date}.`,
  '', '## Measured by code', '',
  `- ${m.durationS} s, ${m.width}x${m.height} (${m.aspectRatio})`,
  `- frame rate ${m.fpsStated} stated, ${m.fpsAverage} average; ${m.frames} frames`,
  `- ${m.duplicateFrames} repeating frames, ${m.droppedFrames} dropped`,
  `- ${m.cutCount} cuts at ${m.cutTimes.join(', ')} s`,
  `- sound: ${m.hasAudio ? `${m.sampleRateHz} Hz, ${m.loudnessLufs} LUFS` : 'none'}`,
  '', '## Sections', ''];
for (const k of SECTIONS) lines.push(`### ${k}`, '', n.sections[k], '');
lines.push('## Timeline', '');
for (const e of n.timeline) {
  lines.push(`**${e.start}-${e.end} s** ${e.what} Direction: ${e.direction}. `
    + `Speed: ${e.speed}. Easing: ${e.easing}. ${e.smooth ? 'Smooth' : 'Not smooth'}.`, '');
}
fs.writeFileSync(out, lines.join('\n'));
