// The scripted run of the rival rule (LEDGER 4yj): three invented clients
// of different sizes go through the intake scan and the concept sheet,
// then one changes its service. Search and pages are stand-ins (no
// network, no paid call); the scan, the file and the sheet are the real
// code. Run: node --import tsx tools/live/rival-every-client/run.mjs
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { conceptSheet } from '../../lib/concept-sheet.mjs';
import { scanAtIntake } from '../../lib/rival-scan.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rivals-run-'));
const strong = { text: `# Leading the field since 1970\n${'x '.repeat(900)}`,
  links: Array.from({ length: 40 }, (_, i) => `/p${i}`) };
const weak = { text: 'Welcome', links: ['/'] };
const ports = (hosts, asked) => ({
  search: { search: async (q) => { asked.push(q);
    return hosts.map((h) => ({ url: `https://${h}`, title: 'Home' })); } },
  sites: { read: async (url) => (url.includes('corner') ? weak : strong) },
});
const CLIENTS = [
  ['small-jeweller', 'jewellery shop', 'mygold.ae',
    ['bigjewels.com', 'mygold.ae', 'cornerjewels.com']],
  ['law-firm', 'law firm', 'mylaw.ae', ['biglaw.com', 'cornerlaw.ae']],
  ['bakery', 'home bakery', 'mycakes.ae', ['bigbread.com']],
];

async function show(name, words, own, hosts) {
  const dir = path.join(root, name);
  fs.mkdirSync(dir, { recursive: true });
  const intake = path.join(dir, 'signed-intake.json');
  fs.writeFileSync(intake, JSON.stringify({ floor: { site: {
    value: `https://${own}` } } }));
  const order = { client: name, sector: 'retail', sectorWords: words,
    intake: { file: intake }, records: [] };
  const asked = [];
  const line = await scanAtIntake(order, ports(hosts, asked),
    new Date('2026-12-23T09:00:00Z'));
  console.log(`\n== ${name}: ${words}`);
  asked.forEach((q) => console.log(`asked: ${q}`));
  console.log(line.replace(dir, '<order folder>'));
  const sheet = conceptSheet(order).text;
  const at = sheet.indexOf('## Rivals');
  console.log(at < 0 ? '(sheet names no rival)'
    : sheet.slice(at).split('\n## ')[0].split('\n')
      .filter((l) => /^(## Rivals|- )/.test(l)).join('\n'));
}

for (const c of CLIENTS) await show(...c);
console.log('\n== the small jeweller now sells watches (same folder)');
await show('small-jeweller', 'watch shop', 'mygold.ae', ['bigwatch.com']);
console.log(`\nfiles kept: ${fs.readdirSync(path.join(root,
  'small-jeweller')).map((f) => f.replace(/-\d{10,}/, '')).join(', ')}`);
