// A readable page of one motion note: node render-page.mjs <note.json> <out.md>
import fs from 'node:fs';
import {
  readNote, SECTIONS, sheetParts,
} from '../../tools/lib/motion-notes.mjs';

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
  `- voice: ${n.voiceLanguage ?? 'not read'}`,
  '', `## Archetype: ${n.archetypes.map((a) => `${a.kind} ${a.from}-${a.to} s`)
    .join(', ')}`, ''];
for (const p of sheetParts(n.archetypes).filter((x) => x.key)) {
  lines.push(`### Sheet ${p.sheet} ${p.n}. ${p.title}`, '', n.sheet[p.key], '');
}
lines.push('## Sections', '');
for (const k of SECTIONS) lines.push(`### ${k}`, '', n.sections[k], '');
if (n.arabicVoice) {
  lines.push('## Arabic voice-over (speech-to-text, not Gemini)', '',
    n.arabicVoice.map((w) => w.text).join(' '), '');
}
lines.push('## Timeline', '');
for (const e of n.timeline) {
  lines.push(`**${e.start}-${e.end} s** ${e.what} Direction: ${e.direction}. `
    + `Speed: ${e.speed}. Easing: ${e.easing}. ${e.smooth ? 'Smooth' : 'Not smooth'}.`, '');
}
fs.writeFileSync(out, lines.join('\n'));
