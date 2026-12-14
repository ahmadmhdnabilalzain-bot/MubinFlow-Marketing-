// Join the audit outputs into reports/REPORT.md. node tools/report.mjs
import fs from 'node:fs';

const a = JSON.parse(fs.readFileSync('reports/audit.json', 'utf8'));
const kb = (n) => (n / 1024).toFixed(1);
const L = ['# Audit report', '', '## axe-core (tags wcag2a to wcag22aa and',
  'best-practice), run on the built page after scrolling everything in',
  '',
  '| Scenario | Violations | Rules passed | Incomplete |', '|---|---|---|---|'];
for (const [k, v] of Object.entries(a.axe)) {
  L.push(`| ${k} | ${v.violations.join(', ') || '0'} | ${v.passes} | `
    + `${v.incomplete.join(', ') || '-'} |`);
}
L.push('', '## Weight and carbon per view (brotli text, images as served)',
  '', '| Scenario | HTML | CSS | JS | Images | Total KB | 3D live | '
  + 'mg CO2e |', '|---|---|---|---|---|---|---|---|');
for (const [k, w] of Object.entries(a.weights)) {
  L.push(`| ${k} | ${kb(w.html)} | ${kb(w.css)} | ${kb(w.js)} | `
    + `${kb(w.img)} | ${kb(w.total)} | ${w.live ? 'yes' : 'no'} | `
    + `${w.mgCO2e} |`);
}
L.push('', '## Keyboard walk (full, desktop)', '',
  '| Stop | Ring | Size |', '|---|---|---|');
for (const s of a.keys.full) {
  L.push(`| ${s.tag} ${String(s.id).replace(/\s+/g, ' ')} | `
    + `${s.ring ? 'yes' : 'NO'} | ${s.w}x${s.h} |`);
}
L.push('', '## DOM facts', '', '```', JSON.stringify(a.dom.desktop, null, 1), '```');
fs.writeFileSync('reports/REPORT.md', L.join('\n') + '\n');
console.log(L.join('\n'));
