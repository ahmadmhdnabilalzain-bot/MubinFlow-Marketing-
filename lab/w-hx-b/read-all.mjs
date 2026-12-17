// Reads every part-b /explore page once (public, no sign-in) and caches
// the raw HTML in a scratch folder. Usage:
//   NODE_USE_ENV_PROXY=1 node read-all.mjs <slugs.txt> <cacheDir> [n]
import fs from 'node:fs';
import path from 'node:path';

const [list, cache, par = '8'] = process.argv.slice(2);
fs.mkdirSync(cache, { recursive: true });
const slugs = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const todo = slugs.filter((s) => !fs.existsSync(path.join(cache, `${s}.html`)));
let done = 0;
const fail = [];

async function get(slug) {
  for (let t = 0; t < 4; t++) {
    try {
      const r = await fetch(`https://horizonx.so/explore/${slug}`,
        { headers: { 'user-agent': 'MubinFlow-study/1.0' } });
      if (r.status === 200) {
        fs.writeFileSync(path.join(cache, `${slug}.html`),
          await r.text());
        return;
      }
      if (r.status === 404 || r.status === 410) {
        fs.writeFileSync(path.join(cache, `${slug}.html`),
          `STATUS ${r.status}`);
        return;
      }
      await new Promise((ok) => setTimeout(ok, 1500 * (t + 1)));
    } catch (e) {
      await new Promise((ok) => setTimeout(ok, 1500 * (t + 1)));
    }
  }
  fail.push(slug);
}

async function worker() {
  while (todo.length) {
    await get(todo.shift());
    if (++done % 200 === 0) console.log(`read ${done}`);
  }
}
await Promise.all(Array.from({ length: Number(par) }, worker));
console.log(`done ${done}, failed ${fail.length}`, fail.slice(0, 10));
