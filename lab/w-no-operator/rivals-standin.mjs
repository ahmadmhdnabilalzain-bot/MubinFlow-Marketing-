// The rival study for clients in Ras Al Khaimah and Fujairah: the real
// Places source on stand-in answers, stand-in pages and a stand-in
// strategist. Prints what is filed and the size of the one model call.
// Run: node --import tsx lab/w-no-operator/rivals-standin.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { placesSource } from '../../packages/connect-google/src/index.ts';
import { briefWithRivals } from '../../tools/lib/social-city-rivals.mjs';
import { estimateSeatTokens } from '../../tools/lib/seat-cost.mjs';

const list = JSON.parse(fs.readFileSync('org/category-rivals.json'));
for (const city of ['Ras Al Khaimah', 'Fujairah']) {
  let asked = 0;
  const http = async () => {
    asked += 1;
    return { status: 200, headers: {}, body: Buffer.from(JSON.stringify({
      places: [1, 2, 3, 4, 5, 6]
      .map((n) => ({ id: `stand-${n}`, displayName: { text: `S ${n}` },
        rating: 4.2, userRatingCount: 10,
        websiteUri: `https://stand-${n}.example` })) })) };
  };
  const maps = placesSource({ keys: { slots: {} }, relay: 'https://relay.example',
    http });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rivals-'));
  let call = '';
  await briefWithRivals({ business: 'Demo Cafe',
    sector: 'restaurants-and-cafes' }, {
    dir, list, texts: async () => [`Our cafe is in ${city}`],
    askCity: async () => console.log('the client is asked their city'),
    find: (words, c) => maps.gather({ en: words }, { id: c, en: c },
      '2026-12-24'),
    read: async (url) => {
      if (url.includes('stand-2.')) throw new Error('robots.txt disallows');
      return { title: `Stand-in cafe ${url[14]}`,
        markdown: `${city} menu, AED 20. `.repeat(200) };
    },
    ask: async (a) => {
      call = `${a.system.length + a.task.length} characters, about ${
        estimateSeatTokens(a.system, a.task, 0)} tokens`;
      return JSON.stringify(JSON.parse(a.task).rivals.map((r) => ({
        url: r.url, study: 'stand-in study line' })));
    } });
  console.log(city, '| local lookups:', asked, '| model call:', call);
  console.log(fs.readFileSync(path.join(dir, 'rivals.json'), 'utf8'));
}
