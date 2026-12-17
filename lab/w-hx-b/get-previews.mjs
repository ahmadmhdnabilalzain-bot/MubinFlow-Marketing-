// Downloads the public preview audio and preview video each page links
// from cdn.horizonx.so, into lab/w-hx-b/shots/<slug>/. Public files
// only; a refused file is logged, never retried round the refusal.
//   NODE_USE_ENV_PROXY=1 node get-previews.mjs <raw.json> [par]
import fs from 'node:fs';
import path from 'node:path';

const rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const par = Number(process.argv[3] || 6);
const jobs = [];
for (const r of rows) {
  for (const u of [...(r.audio || []), ...(r.media || [])]
    .filter((x) => /\.(mp3|mp4|webm)$/.test(x))) {
    jobs.push({ slug: r.slug, url: u });
  }
}
let n = 0;
const log = [];
async function one({ slug, url }) {
  const dir = path.join('lab/w-hx-b/shots', slug);
  const file = path.join(dir, path.basename(url));
  if (fs.existsSync(file)) return;
  fs.mkdirSync(dir, { recursive: true });
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(url);
      if (r.status === 200) {
        fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
        return;
      }
      if (r.status === 403 || r.status === 404) {
        log.push(`${slug} ${path.basename(url)} ${r.status}`);
        return;
      }
    } catch { /* retry */ }
    await new Promise((ok) => setTimeout(ok, 1000 * (t + 1)));
  }
  log.push(`${slug} ${path.basename(url)} failed`);
}
async function worker() {
  while (jobs.length) {
    await one(jobs.shift());
    if (++n % 300 === 0) console.log(`got ${n}`);
  }
}
await Promise.all(Array.from({ length: par }, worker));
fs.writeFileSync('lab/w-hx-b/previews-missing.log', log.join('\n') + '\n');
console.log(`done ${n}, missing ${log.length}`);
