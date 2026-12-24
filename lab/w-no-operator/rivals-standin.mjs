// The rival study for a client in Ras Al Khaimah with a stand-in
// strategist and page reader: prints the filed rivals.json. No paid call.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { briefWithRivals } from '../../tools/lib/social-city-rivals.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rak-'));
const names = ['one', 'two', 'three', 'four', 'five', 'six'];
const brief = await briefWithRivals({ business: 'Demo Cafe',
  sector: 'restaurants-and-cafes' }, {
  dir, list: JSON.parse(fs.readFileSync('org/category-rivals.json')),
  texts: async () => ['Our cafe is in Ras Al Khaimah'],
  askCity: async () => console.log('the client is asked their city'),
  ask: async (a) => JSON.stringify(a.system.startsWith('Name')
    ? names.map((n) => ({ name: `Stand-in ${n}`,
      url: `https://${n}.example` }))
    : names.map((n) => ({ url: `https://${n}.example`,
      study: 'stand-in study line' }))),
  read: async (url) => {
    if (url.includes('two')) throw new Error('robots.txt disallows');
    return { title: url, markdown: 'stand-in page, Ras Al Khaimah' };
  } });
console.log(fs.readFileSync(path.join(dir, 'rivals.json'), 'utf8'));
console.log(JSON.stringify(brief, null, 1));
