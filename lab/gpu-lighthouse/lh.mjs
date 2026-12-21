import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [variant, root, out] = process.argv.slice(2);
const FLAGS = JSON.parse(fs.readFileSync('/srv/gpuflags.json', 'utf8'));
const MIME = { '.html':'text/html', '.js':'text/javascript', '.png':'image/png', '.webp':'image/webp', '.avif':'image/avif', '.woff2':'font/woff2', '.json':'application/json', '.webmanifest':'application/manifest+json', '.ico':'image/x-icon', '.glb':'model/gltf-binary', '.webm':'video/webm', '.txt':'text/plain', '.xml':'application/xml' };
function serve(dir) {
  let rules = [];
  try { const t = fs.readFileSync(path.join(dir, '_headers'), 'utf8'); let cur = null;
    for (const l of t.split('\n')) { if (/^\S/.test(l) && !l.startsWith('#')) { cur = { pat: l.trim(), h: [] }; rules.push(cur); } else if (cur && l.trim()) { const i = l.indexOf(':'); cur.h.push([l.slice(0,i).trim(), l.slice(i+1).trim()]); } } } catch {}
  const match = (pat, p) => new RegExp('^' + pat.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(p);
  return new Promise((ok) => { const s = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(dir, p); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('no'); }
    const h = { 'content-type': MIME[path.extname(f)] ?? 'application/octet-stream' };
    for (const rule of rules) if (match(rule.pat, p)) for (const [k,v] of rule.h) h[k.toLowerCase()] = v;
    r.writeHead(200, h); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok(s)); });
}
for (const n of fs.readdirSync(root).sort()) {
  const s = await serve(path.join(root, n)); const port = s.address().port;
  const chrome = await chromeLauncher.launch({ chromePath: process.env.CHROME_PATH, chromeFlags: FLAGS });
  const runs = [];
  try {
    for (let k = 0; k < 3; k += 1) {
      const r = await lighthouse(`http://127.0.0.1:${port}/`, { port: chrome.port, output: 'json', logLevel: 'error' });
      const c = r.lhr.categories, a = r.lhr.audits;
      const num = (x) => a[x]?.numericValue != null ? Math.round(a[x].numericValue) : null;
      runs.push({ perf: Math.round(c.performance.score*100), lcp: num('largest-contentful-paint'), fcp: num('first-contentful-paint'), tbt: num('total-blocking-time'), cls: +(a['cumulative-layout-shift'].numericValue||0).toFixed(3) });
    }
    const med = (x) => runs.map((y) => y[x]).sort((p, q) => p - q)[1];
    fs.appendFileSync(out, JSON.stringify({ variant, site: n, perf: med('perf'), fcp: med('fcp'), lcp: med('lcp'), lcpRuns: runs.map((y) => y.lcp), tbt: med('tbt'), cls: med('cls') }) + '\n');
  } catch (e) { fs.appendFileSync(out, JSON.stringify({ variant, site: n, error: String(e.message).slice(0, 200) }) + '\n'); }
  await chrome.kill(); s.close();
}
